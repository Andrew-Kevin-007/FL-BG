import { createHash, createHmac, randomUUID } from "node:crypto";
import type { PoolClient } from "pg";
import { SecurityError, unavailable } from "@/lib/auth/security";
import { database, transaction } from "./db";
import { validSlug } from "./admin";
import {
  createLink,
  encryptDelivery,
  hostedUrl,
  lookupLink,
  paymentConfig,
  verifyLink,
  type ProviderLink,
} from "./payments";
import type { Delivery, Order, OrderLine } from "./types";
import { COLOURS, SIZES } from "@/lib/data/products";

const bad = (message: string): never => {
  throw new SecurityError(400, message);
};
export const hashAttempt = (key: string) => createHash("sha256").update(key).digest("hex");
export const validAttempt = (key: unknown): key is string =>
  typeof key === "string" && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(key);
function fields(value: unknown): Delivery {
  if (!value || typeof value !== "object") return bad("Enter your delivery details.");
  const p = value as Record<string, unknown>;
  function field(key: string, max: number) {
    const v = p[key];
    return typeof v === "string" && v.trim() && v.length <= max
      ? v.trim()
      : bad("Check your " + key + ".");
  }
  const name = field("name", 120),
    email = field("email", 254).toLowerCase(),
    phone = field("phone", 24).replace(/[\s()-]/g, "");
  const address = field("address", 500),
    city = field("city", 90),
    state = field("state", 90),
    pincode = field("pincode", 6);
  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !/^(?:\+91)?[6-9]\d{9}$/.test(phone) ||
    !/^[1-9]\d{5}$/.test(pincode)
  )
    return bad("Check your email, Indian mobile number and PIN code.");
  return {
    name,
    email,
    phone: phone.startsWith("+") ? phone : "+91" + phone,
    address,
    city,
    state,
    pincode,
  };
}
export function validateCheckout(body: Record<string, unknown>) {
  if (!validAttempt(body.attempt) || body.country !== "IN" || body.currency !== "INR")
    return bad("Checkout is available for delivery in India, in INR.");
  if (body.terms !== true || !Number.isSafeInteger(body.expectedTotal) || Number(body.expectedTotal) < 1)
    return bad("Review the order total and terms to continue.");
  if (!Array.isArray(body.lines) || !body.lines.length || body.lines.length > 20)
    return bad("Review your bag before checking out.");
  const seen = new Set<string>();
  const lines = body.lines
    .map((l) => {
      if (
        !l ||
        !validSlug(l.slug) ||
        !SIZES.includes(l.size) ||
        !COLOURS.includes(l.colour) ||
        !Number.isInteger(l.qty) ||
        l.qty < 1 ||
        l.qty > 10
      )
        return bad("Check your selected pieces.");
      const key = [l.slug, l.size, l.colour].join("/");
      if (seen.has(key)) return bad("A size appears twice in the bag.");
      seen.add(key);
      return {
        slug: l.slug as string,
        size: l.size as string,
        colour: l.colour as string,
        qty: l.qty as number,
      };
    })
    .sort((a, b) =>
      [a.slug, a.size, a.colour].join("/").localeCompare([b.slug, b.size, b.colour].join("/"), "en"),
    );
  return {
    lines,
    delivery: fields(body.delivery),
    expectedTotal: Number(body.expectedTotal),
    attempt: body.attempt,
  };
}

export async function reserve(input: ReturnType<typeof validateCheckout>, customerId: string | null) {
  const cfg = paymentConfig();
  if (
    cfg.pincodes !== "*" &&
    !cfg.pincodes
      .split(",")
      .map((x) => x.trim())
      .includes(input.delivery.pincode)
  )
    throw new SecurityError(422, "Delivery is unavailable for this PIN code.");
  const digest = hashAttempt(input.attempt);
  const fingerprint = createHmac("sha256", cfg.key)
    .update(JSON.stringify([input, customerId]))
    .digest("hex");
  return transaction(async (tx) => {
    // Serialise retries of the same bearer attempt, including the first insert.
    await tx.query("SELECT pg_advisory_xact_lock(hashtextextended($1,0))", [digest]);
    const existing = await tx.query<Order>("SELECT * FROM blossom_store.orders WHERE attempt_hash=$1", [
      digest,
    ]);
    if (existing.rows[0]) {
      if (existing.rows[0].fingerprint !== fingerprint)
        throw new SecurityError(409, "This checkout changed. Review your bag and begin again.");
      return existing.rows[0];
    }
    const items: OrderLine[] = [];
    let total = cfg.shipping;
    for (const l of input.lines) {
      // Lock products before variants, the same ordering used by inventory edits and capture.
      const product = await tx.query(
        "SELECT name FROM blossom_store.products WHERE slug=$1 AND active FOR UPDATE",
        [l.slug],
      );
      const reserved = await tx.query(
        `UPDATE blossom_store.variants SET reserved=reserved+$4
        WHERE slug=$1 AND size=$2 AND colour=$3 AND on_hand-reserved >= $4`,
        [l.slug, l.size, l.colour, l.qty],
      );
      if (!product.rowCount || !reserved.rowCount)
        throw new SecurityError(409, "A selected size is no longer available. Please review your bag.");
      const { name } = product.rows[0];
      const {
        rows: [{ current_price: unit }],
      } = await tx.query("SELECT current_price FROM blossom_store.prices WHERE slug=$1", [l.slug]);
      items.push({ ...l, name, unit });
      total += unit * l.qty;
    }
    if (input.expectedTotal !== total)
      throw new SecurityError(
        409,
        "The price has changed. Refresh your bag to review the current total.",
      );
    if (total > 2_000_000_000) return bad("Please contact Blossom about an order of this size.");
    const inserted = await tx.query<Order>(
      `INSERT INTO blossom_store.orders(id,attempt_hash,fingerprint,customer_id,delivery,items,total,shipping,expires_at)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,now()+interval '40 minutes') RETURNING *`,
      [
        randomUUID(),
        digest,
        fingerprint,
        customerId,
        encryptDelivery(input.delivery),
        JSON.stringify(items),
        total,
        cfg.shipping,
      ],
    );
    return inserted.rows[0];
  });
}

export async function paymentUrl(order: Order) {
  if (order.state !== "pending" || order.expires_at.getTime() <= Date.now() + 60_000)
    throw new SecurityError(
      409,
      "This payment window has closed. Review your order before trying again.",
    );
  if (order.link_url) return order.link_url;
  // Razorpay enforces uniqueness on reference_id. A timeout after creation is recoverable by this lookup.
  let link = await lookupLink(order);
  if (!link) {
    try {
      link = await createLink(order);
    } catch {
      link = await lookupLink(order);
      if (!link) throw unavailable();
    }
  }
  verifyLink(order, link);
  if (link.status !== "created")
    throw new SecurityError(409, "This payment is being confirmed. Check your order status.");
  const url = hostedUrl(link);
  const updated = await database().query(
    "UPDATE blossom_store.orders SET link_id=$1,link_url=$2 WHERE id=$3 AND state='pending' AND (link_id IS NULL OR link_id=$1)",
    [link.id, url, order.id],
  );
  if (!updated.rowCount) throw new SecurityError(409, "This payment has already been updated.");
  return url;
}

async function settleStock(tx: PoolClient, order: Order, paid: boolean) {
  for (const l of order.items) {
    await tx.query("UPDATE blossom_store.products SET version=version+1 WHERE slug=$1", [l.slug]);
    const result = await tx.query(
      `UPDATE blossom_store.variants SET on_hand=on_hand-$4,reserved=reserved-$5
      WHERE slug=$1 AND size=$2 AND colour=$3 AND reserved >= $5`,
      [l.slug, l.size, l.colour, paid ? l.qty : 0, l.qty],
    );
    if (!result.rowCount) throw unavailable();
  }
}
export async function applyProviderState(orderId: string, link: ProviderLink | null, eventId?: string) {
  return transaction(async (tx) => {
    const { rows } = await tx.query<Order>("SELECT * FROM blossom_store.orders WHERE id=$1 FOR UPDATE", [
      orderId,
    ]);
    const order = rows[0];
    if (!order) return;
    if (eventId) {
      const recorded = await tx.query(
        "INSERT INTO blossom_store.payment_events(id,order_id) VALUES($1,$2) ON CONFLICT DO NOTHING",
        [eventId, order.id],
      );
      if (!recorded.rowCount) return;
    }
    if (order.state === "paid" || order.state === "review") return;
    let state: Order["state"] = "pending";
    if (link) {
      try {
        verifyLink(order, link);
        if (link.status === "paid" && link.amount_paid === order.total) state = "paid";
        else if (link.amount_paid !== 0 || link.status === "paid") state = "review";
        else if (["expired", "cancelled"].includes(link.status)) state = "expired";
      } catch {
        state = "review";
      }
    } else if (!order.link_id && order.expires_at.getTime() + 3_600_000 < Date.now()) state = "expired";
    if (order.state === "expired") {
      if (state !== "paid" && state !== "review") return;
      state = "review"; // A late collection must be reconciled without taking another customer's stock.
    }
    if (state === "pending") return;
    if (state === "paid" || state === "expired") await settleStock(tx, order, state === "paid");
    await tx.query("UPDATE blossom_store.orders SET state=$2,link_id=COALESCE(link_id,$3) WHERE id=$1", [
      order.id,
      state,
      link?.id ?? null,
    ]);
  });
}
