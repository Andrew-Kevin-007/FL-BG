import test from "node:test";
import assert from "node:assert/strict";
import { createCipheriv, createHmac, randomBytes, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { validateProduct, writeProduct, archiveProduct, inventory } from "../lib/commerce/admin";
import { validateCheckout, reserve, paymentUrl, applyProviderState } from "../lib/commerce/checkout";
import { database } from "../lib/commerce/db";
import { decryptDelivery, paymentConfig, validWebhook, type ProviderLink } from "../lib/commerce/payments";
import { addLine, parseCart, MAX_ORDER_UNITS } from "../lib/cart/cart";
import { clientNetwork } from "../lib/auth/security";
import { POST as webhook } from "../app/api/checkout/webhook/route";

test("catalogue, reservations and signed payment transitions", { timeout: 60000 }, async (t) => {
  const db = await PGlite.create();
  const server = new PGLiteSocketServer({ db, port: 0, host: "127.0.0.1" });
  await server.start();
  Object.assign(process.env, {
    DATABASE_URL: "postgres://postgres@" + server.getServerConn() + "/postgres",
    BLOSSOM_DELIVERY_KEY: "af".repeat(32),
    BLOSSOM_APP_ORIGIN: "https://store.example.test",
    BLOSSOM_DELIVERY_FEE_PAISE: "5000",
    BLOSSOM_DELIVERY_PINCODES: "624001",
    RAZORPAY_KEY_ID: "fixture",
    RAZORPAY_KEY_SECRET: "fixture",
    RAZORPAY_WEBHOOK_SECRET: "fixture-webhook-secret-of-32-chars",
  });
  const fetchOriginal = globalThis.fetch;
  t.after(async () => {
    globalThis.fetch = fetchOriginal;
    await database().end();
    await server.stop();
    await db.close();
  });
  await db.exec(await readFile("docs/commerce/schema.sql", "utf8"));
  const admin = validateProduct({
    slug: "linen",
    name: "Linen shirt",
    subtitle: "Long sleeve",
    category: "Shirts",
    price: 200,
    salePrice: 150,
    saleStart: null,
    saleEnd: null,
    isNew: false,
    version: 0,
    lowStockThreshold: 1,
    variants: [{ size: "M", colour: "White", onHand: 2 }],
  });
  await writeProduct("owner", admin);
  await assert.rejects(writeProduct("owner", admin), /Inventory has changed/);
  const orderBody = {
    country: "IN",
    currency: "INR",
    terms: true,
    expectedTotal: 20000,
    attempt: randomUUID(),
    lines: [{ slug: "linen", size: "M", colour: "White", qty: 1 }],
    delivery: {
      name: "Fixture",
      email: "fixture@example.test",
      phone: "9876543210",
      address: "Test address",
      pincode: "624001",
      state: "Tamil Nadu",
      city: "Dindigul",
    },
  };
  const input = validateCheckout(orderBody);
  assert.throws(
    () => validateCheckout({ ...orderBody, lines: [...orderBody.lines, ...orderBody.lines] }),
    /twice/,
  );
  // Anonymous orders cannot hoard stock: at most 5 per line and 10 pieces per order.
  assert.throws(() => validateCheckout({ ...orderBody, lines: [{ ...orderBody.lines[0], qty: 6 }] }), /selected pieces/);
  assert.throws(
    () =>
      validateCheckout({
        ...orderBody,
        lines: ["S", "M", "L"].map((size) => ({ ...orderBody.lines[0], size, qty: 4 })),
      }),
    /limited to 10 pieces/,
  );
  await assert.rejects(reserve({ ...input, expectedTotal: 1 }, null), /price has changed/);
  const order = await reserve(input, null);
  assert.equal(order.total, 20000);
  assert.ok(order.expires_at.getTime() - Date.now() <= 20 * 60_000);
  assert.equal(decryptDelivery(order.delivery, order.id).address, input.delivery.address);
  assert.match(order.delivery, /^v1\./);
  // The ciphertext is bound to its order, so it cannot be moved to another row.
  assert.throws(() => decryptDelivery(order.delivery, randomUUID()));
  assert.ok(!order.delivery.includes(input.delivery.email));
  // Legacy fixture: before 2026-12-05 the raw key encrypted "base64(iv|tag|ciphertext)" with no prefix and no AAD.
  const iv = randomBytes(12),
    legacyCipher = createCipheriv("aes-256-gcm", Buffer.from(process.env.BLOSSOM_DELIVERY_KEY!, "hex"), iv),
    legacyBody = Buffer.concat([legacyCipher.update(JSON.stringify(input.delivery), "utf8"), legacyCipher.final()]);
  const legacy = Buffer.concat([iv, legacyCipher.getAuthTag(), legacyBody]).toString("base64");
  assert.deepEqual(decryptDelivery(legacy, randomUUID()), input.delivery);
  assert.equal((await reserve(input, null)).id, order.id);
  assert.equal((await inventory()).alerts[0].remaining, 1);
  await assert.rejects(reserve({ ...input, expectedTotal: 99999 }, null), /checkout changed/);
  // A second open checkout for the same email or phone is refused while the first awaits payment.
  await assert.rejects(reserve({ ...input, attempt: randomUUID() }, null), /awaiting payment/);
  await assert.rejects(
    reserve({ ...input, attempt: randomUUID(), delivery: { ...input.delivery, email: "other@example.test" } }, null),
    /awaiting payment/,
  );
  await assert.rejects(
    reserve(
      {
        ...input,
        attempt: randomUUID(),
        delivery: { ...input.delivery, email: "other@example.test", phone: "+919876500000" },
        lines: [{ ...input.lines[0], qty: 2 }],
      },
      null,
    ),
    /no longer available/,
  );
  let link: ProviderLink | undefined;
  // Simulate a timeout after the provider has durably created a link.
  globalThis.fetch = async (_url, options) => {
    if (options?.method === "POST") {
      link = {
        id: "plink_fixture01",
        reference_id: order.id,
        currency: "INR",
        amount: order.total,
        amount_paid: 0,
        status: "created",
        short_url: "https://rzp.io/i/example",
      };
      throw new Error("simulated lost response");
    }
    return Response.json({ payment_links: link ? [link] : [] });
  };
  assert.equal(await paymentUrl(order), "https://rzp.io/i/example");
  const paid = { ...link!, status: "paid", amount_paid: order.total };
  const raw = JSON.stringify({
    event: "payment_link.paid",
    payload: { payment_link: { entity: paid } },
  });
  const sign = (body: string) =>
    createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET!).update(body).digest("hex");
  assert.equal(validWebhook(Buffer.from(raw + " "), sign(raw)), false);
  function notify(signature: string, eventId = "evt-fixture") {
    return webhook(
      new Request("https://store.example.test/api/checkout/webhook", {
        method: "POST",
        headers: { "x-razorpay-event-id": eventId, "x-razorpay-signature": signature },
        body: raw,
      }),
    );
  }
  assert.equal((await notify("0".repeat(64))).status, 401);
  assert.equal((await notify(sign(raw))).status, 200);
  assert.equal((await notify(sign(raw), "evt-replayed-with-new-id")).status, 200);
  // Replays with a fresh, unsigned event-id header add no rows once the order is settled.
  assert.equal((await database().query("SELECT count(*)::int AS n FROM blossom_store.payment_events")).rows[0].n, 1);
  const shortSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  process.env.RAZORPAY_WEBHOOK_SECRET = "too-short";
  assert.throws(() => validWebhook(Buffer.from(raw), sign(raw)), /temporarily unavailable/);
  process.env.RAZORPAY_WEBHOOK_SECRET = shortSecret;
  await applyProviderState(order.id, { ...paid, status: "expired", amount_paid: 0 });
  assert.deepEqual((await inventory()).products[0].variants[0], {
    size: "M",
    colour: "White",
    onHand: 1,
    reserved: 0,
  });
  // A failed link creation must not strand stock or block the retry behind the one-open-checkout rule.
  const retry = { ...input, attempt: randomUUID() };
  globalThis.fetch = async (_url, options) => {
    if (options?.method === "POST") throw new Error("simulated provider outage");
    return Response.json({ payment_links: [] });
  };
  const stranded = await reserve(retry, null);
  await assert.rejects(paymentUrl(stranded), /temporarily unavailable/);
  const after = (await database().query("SELECT state FROM blossom_store.orders WHERE id=$1", [stranded.id])).rows[0];
  assert.equal(after.state, "expired");
  assert.equal((await inventory()).products[0].variants[0].reserved, 0);
  const second = await reserve(retry, null); // same attempt, same contact: starts a fresh order at once
  assert.notEqual(second.id, stranded.id);
  await assert.rejects(paymentUrl(second), /temporarily unavailable/);
  assert.equal((await inventory()).products[0].variants[0].reserved, 0);
  // A short webhook secret fails the webhook closed without taking checkout down.
  process.env.RAZORPAY_WEBHOOK_SECRET = "too-short";
  assert.doesNotThrow(() => paymentConfig());
  process.env.RAZORPAY_WEBHOOK_SECRET = shortSecret;
  const next = await reserve({ ...input, attempt: randomUUID() }, null);
  const nextLink = {
    ...paid,
    id: "plink_fixture02",
    reference_id: next.id,
    status: "expired",
    amount_paid: 0,
  };
  await applyProviderState(next.id, nextLink);
  await applyProviderState(next.id, { ...nextLink, status: "paid", amount_paid: next.total });
  assert.equal(
    (await database().query("SELECT state FROM blossom_store.orders WHERE id=$1", [next.id])).rows[0]
      .state,
    "review",
  );
  const last = await reserve({ ...input, attempt: randomUUID() }, null);
  await applyProviderState(last.id, {
    ...paid,
    id: "plink_fixture03",
    reference_id: last.id,
    currency: "USD",
  });
  assert.equal(
    (await database().query("SELECT state FROM blossom_store.orders WHERE id=$1", [last.id])).rows[0]
      .state,
    "review",
  );
  const current = (await inventory()).products[0];
  await assert.rejects(
    writeProduct("owner", { ...current, variants: [{ ...current.variants[0], onHand: 0 }] }),
    /reserved stock/,
  );
  await archiveProduct("owner", current.slug, current.version);
  assert.equal((await inventory()).products.length, 0);
  await assert.rejects(reserve({ ...input, attempt: randomUUID() }, null), /no longer available/);
});

test("cart caps total pieces and clamps oversized saved lines", () => {
  const line = (slug: string, qty: number) => ({ slug, size: "M", colour: "White", qty });
  let cart = addLine([], line("a", 5));
  cart = addLine(cart, line("b", 5));
  assert.equal(addLine(cart, line("c", 1)), cart);
  assert.equal(addLine([line("a", 5), line("b", 3)], line("c", 4)).at(-1)?.qty, MAX_ORDER_UNITS - 8);
  const saved = parseCart(JSON.stringify([{ ...line("shirt", 9) }]));
  assert.deepEqual(saved.map((l) => l.qty), saved.length ? [5] : []);
});

test("client network accepts the first x-forwarded-for entry only for that header", () => {
  const env = { ...process.env };
  const req = (name: string, value: string) => ({ headers: new Headers({ [name]: value }) });
  process.env.BLOSSOM_TRUSTED_IP_HEADER = "x-forwarded-for";
  assert.equal(clientNetwork(req("x-forwarded-for", "203.0.113.9, 10.0.0.1")), "203.0.113.9");
  process.env.BLOSSOM_TRUSTED_IP_HEADER = "x-real-ip";
  assert.equal(clientNetwork(req("x-real-ip", "203.0.113.9, 10.0.0.1")), "shared");
  Object.assign(process.env, { NODE_ENV: "production" });
  assert.throws(() => clientNetwork(req("x-real-ip", "203.0.113.9, 10.0.0.1")), /unavailable/);
  Object.assign(process.env, { NODE_ENV: env.NODE_ENV, BLOSSOM_TRUSTED_IP_HEADER: env.BLOSSOM_TRUSTED_IP_HEADER });
});

test("migration upgrades the previous schema and is idempotent", async () => {
  const db = await PGlite.create();
  const schema = await readFile("docs/commerce/schema.sql", "utf8");
  await db.exec(
    schema
      .replace(", contact_email text NOT NULL, contact_phone text NOT NULL", "")
      .replace(/CREATE INDEX pending_(email|phone|customer).*\n/g, ""),
  );
  await db.exec(
    `INSERT INTO blossom_store.orders(id,attempt_hash,fingerprint,delivery,items,total,shipping,expires_at)
     VALUES ('${randomUUID()}','h','f','d','[]',100,0,now())`,
  );
  const migration = await readFile("docs/commerce/migration-2026-12-05.sql", "utf8");
  await db.exec(migration);
  await db.exec(migration);
  const indexes = await db.query("SELECT indexname FROM pg_indexes WHERE indexname LIKE 'pending_%' ORDER BY 1");
  assert.deepEqual((indexes.rows as { indexname: string }[]).map((r) => r.indexname), [
    "pending_customer", "pending_email", "pending_expiry", "pending_phone",
  ]);
  await db.close();
});
