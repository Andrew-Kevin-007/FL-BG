import test from "node:test";
import assert from "node:assert/strict";
import { createHmac, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { validateProduct, writeProduct, archiveProduct, inventory } from "../lib/commerce/admin";
import { validateCheckout, reserve, paymentUrl, applyProviderState } from "../lib/commerce/checkout";
import { database } from "../lib/commerce/db";
import { decryptDelivery, validWebhook, type ProviderLink } from "../lib/commerce/payments";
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
    RAZORPAY_WEBHOOK_SECRET: "fixture-webhook",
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
  await assert.rejects(reserve({ ...input, expectedTotal: 1 }, null), /price has changed/);
  const order = await reserve(input, null);
  assert.equal(order.total, 20000);
  assert.equal(decryptDelivery(order.delivery).address, input.delivery.address);
  assert.ok(!order.delivery.includes(input.delivery.email));
  assert.equal((await reserve(input, null)).id, order.id);
  assert.equal((await inventory()).alerts[0].remaining, 1);
  await assert.rejects(reserve({ ...input, expectedTotal: 99999 }, null), /checkout changed/);
  await assert.rejects(
    reserve({ ...input, attempt: randomUUID(), lines: [{ ...input.lines[0], qty: 2 }] }, null),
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
  function notify(signature: string) {
    return webhook(
      new Request("https://store.example.test/api/checkout/webhook", {
        method: "POST",
        headers: { "x-razorpay-event-id": "evt-fixture", "x-razorpay-signature": signature },
        body: raw,
      }),
    );
  }
  assert.equal((await notify("0".repeat(64))).status, 401);
  assert.equal((await notify(sign(raw))).status, 200);
  assert.equal((await notify(sign(raw))).status, 200);
  await applyProviderState(order.id, { ...paid, status: "expired", amount_paid: 0 });
  assert.deepEqual((await inventory()).products[0].variants[0], {
    size: "M",
    colour: "White",
    onHand: 1,
    reserved: 0,
  });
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
