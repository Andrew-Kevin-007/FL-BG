import { createCipheriv, createDecipheriv, createHmac, hkdfSync, randomBytes, timingSafeEqual } from "node:crypto";
import { SecurityError, unavailable } from "@/lib/auth/security";
import { launchIssues } from "./launch.mjs";
import type { Delivery, Order } from "./types";

function gatewayCredentials() {
  const id = process.env.RAZORPAY_KEY_ID?.trim();
  const secret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!id || !secret) throw unavailable();
  return { id, secret };
}

// Fulfilment must still be able to read paid orders while new payments are disabled.
function deliveryKeys() {
  const key = process.env.BLOSSOM_DELIVERY_KEY ?? "";
  if (!/^[a-f0-9]{64}$/i.test(key)) throw unavailable();
  const master = Buffer.from(key, "hex");
  // Separate subkeys per purpose, so fingerprints and contact hashes never reuse the encryption key.
  const subkey = (purpose: string) =>
    Buffer.from(hkdfSync("sha256", master, Buffer.alloc(0), `blossom/${purpose}/${DELIVERY_KEY_VERSION}`, 32));
  return {
    legacyKey: master,
    deliveryKey: subkey("delivery"),
    fingerprintKey: subkey("fingerprint"),
    contactKey: subkey("contact"),
  };
}

export function paymentConfig() {
  const credentials = gatewayCredentials();
  // Only test credentials may exercise checkout before the production launch checks pass.
  if (!/^rzp_test_[A-Za-z0-9]+$/.test(credentials.id) && launchIssues(process.env).length) throw unavailable();
  const fee = process.env.BLOSSOM_DELIVERY_FEE_PAISE ?? "";
  const origin = URL.parse(process.env.BLOSSOM_APP_ORIGIN ?? "");
  const pincodes = process.env.BLOSSOM_DELIVERY_PINCODES?.trim();
  if (
    !webhookSecret() || !/^\d{1,7}$/.test(fee) || !pincodes ||
    (pincodes !== "*" && !pincodes.split(",").every(pin => /^[1-9]\d{5}$/.test(pin.trim()))) ||
    !origin || origin.protocol !== "https:" || origin.username || origin.password ||
    origin.pathname !== "/" || origin.search || origin.hash
  ) throw unavailable();
  return { ...credentials, ...deliveryKeys(), shipping: Number(fee), pincodes, origin: origin.origin };
}
// Stored as "<key version>.<base64 iv|tag|ciphertext>". A rotation adds a version and keeps the old key for reads.
const DELIVERY_KEY_VERSION = "v1";
const deliveryAad = (orderId: string) => Buffer.from(`blossom-delivery:${DELIVERY_KEY_VERSION}:${orderId}`, "utf8");
export function encryptDelivery(details: Delivery, orderId: string) {
  const iv = randomBytes(12),
    cipher = createCipheriv("aes-256-gcm", deliveryKeys().deliveryKey, iv);
  cipher.setAAD(deliveryAad(orderId));
  const content = Buffer.concat([cipher.update(JSON.stringify(details), "utf8"), cipher.final()]);
  return DELIVERY_KEY_VERSION + "." + Buffer.concat([iv, cipher.getAuthTag(), content]).toString("base64");
}
export function decryptDelivery(value: string, orderId: string): Delivery {
  // Orders stored before 2026-12-05 have no version prefix: the raw key was used and no AAD was bound.
  const legacy = !value.includes(".");
  const [version, payload] = legacy ? [null, value] : value.split(".");
  if (!legacy && (version !== DELIVERY_KEY_VERSION || !payload)) throw unavailable();
  const config = deliveryKeys(),
    buffer = Buffer.from(payload, "base64"),
    decipher = createDecipheriv(
      "aes-256-gcm",
      legacy ? config.legacyKey : config.deliveryKey,
      buffer.subarray(0, 12),
    );
  if (!legacy) decipher.setAAD(deliveryAad(orderId));
  decipher.setAuthTag(buffer.subarray(12, 28));
  return JSON.parse(
    Buffer.concat([decipher.update(buffer.subarray(28)), decipher.final()]).toString("utf8"),
  );
}
function webhookSecret() {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET ?? "";
  return secret.trim().length >= 32 ? secret : null;
}
export function validWebhook(raw: Buffer, signature: string | null) {
  const secret = webhookSecret();
  if (!secret) throw unavailable();
  if (!signature || !/^[0-9a-f]{64}$/i.test(signature)) return false;
  return timingSafeEqual(
    createHmac("sha256", secret).update(raw).digest(),
    Buffer.from(signature, "hex"),
  );
}
export interface ProviderLink {
  id: string;
  reference_id: string;
  short_url: string;
  amount: number;
  amount_paid: number;
  currency: string;
  status: string;
}
async function gateway(path: string, body?: object) {
  const config = gatewayCredentials();
  const response = await fetch("https://api.razorpay.com/v1/payment_links" + path, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: "Basic " + Buffer.from(config.id + ":" + config.secret).toString("base64"),
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(6500),
  });
  if (!response.ok) throw unavailable();
  return response.json();
}
export async function lookupLink(order: Order): Promise<ProviderLink | undefined> {
  if (order.link_id) return gateway("/" + encodeURIComponent(order.link_id));
  const page = await gateway("?reference_id=" + encodeURIComponent(order.id));
  if (!Array.isArray(page.payment_links)) throw unavailable();
  return page.payment_links.find((link: ProviderLink) => link.reference_id === order.id);
}
export async function createLink(order: Order): Promise<ProviderLink> {
  const config = paymentConfig();
  const details = decryptDelivery(order.delivery, order.id);
  return gateway("", {
    amount: order.total,
    currency: "INR",
    accept_partial: false,
    reference_id: order.id,
    expire_by: Math.floor(order.expires_at.getTime() / 1000),
    description: "Blossom order " + order.id.slice(0, 8),
    customer: { name: details.name, email: details.email, contact: details.phone },
    notify: { email: false, sms: false },
    reminder_enable: false,
    callback_url: config.origin + "/shop/checkout/return",
    callback_method: "get",
  });
}
export function verifyLink(order: Order, link: ProviderLink) {
  if (
    link.reference_id !== order.id ||
    (order.link_id && link.id !== order.link_id) ||
    !/^plink_[A-Za-z0-9]+$/.test(link.id) ||
    link.amount !== order.total ||
    link.currency !== "INR"
  )
    throw new SecurityError(409, "The payment needs review.");
}
export function hostedUrl(link: Pick<ProviderLink, "short_url">) {
  const url = URL.parse(link.short_url);
  if (!url || url.protocol !== "https:" || url.hostname !== "rzp.io" || url.username || url.password || url.port || url.pathname === "/")
    throw unavailable();
  return url.href;
}
