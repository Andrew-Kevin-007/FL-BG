import { createCipheriv, createDecipheriv, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { SecurityError, unavailable } from "@/lib/auth/security";
import type { Delivery, Order } from "./types";

export function paymentConfig() {
  const id = process.env.RAZORPAY_KEY_ID,
    secret = process.env.RAZORPAY_KEY_SECRET;
  const key = process.env.BLOSSOM_DELIVERY_KEY ?? "";
  const fee = process.env.BLOSSOM_DELIVERY_FEE_PAISE ?? "";
  const origin = process.env.BLOSSOM_APP_ORIGIN ?? "";
  const pincodes = process.env.BLOSSOM_DELIVERY_PINCODES?.trim();
  if (
    !id ||
    !secret ||
    !process.env.RAZORPAY_WEBHOOK_SECRET ||
    !/^[a-f0-9]{64}$/i.test(key) ||
    !/^\d{1,7}$/.test(fee) ||
    !pincodes ||
    !origin ||
    new URL(origin).protocol !== "https:"
  )
    throw unavailable();
  return {
    id,
    secret,
    key: Buffer.from(key, "hex"),
    shipping: Number(fee),
    pincodes,
    origin: new URL(origin).origin,
  };
}
export function encryptDelivery(details: Delivery) {
  const iv = randomBytes(12),
    cipher = createCipheriv("aes-256-gcm", paymentConfig().key, iv);
  const content = Buffer.concat([cipher.update(JSON.stringify(details), "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), content]).toString("base64");
}
export function decryptDelivery(value: string): Delivery {
  const buffer = Buffer.from(value, "base64"),
    decipher = createDecipheriv("aes-256-gcm", paymentConfig().key, buffer.subarray(0, 12));
  decipher.setAuthTag(buffer.subarray(12, 28));
  return JSON.parse(
    Buffer.concat([decipher.update(buffer.subarray(28)), decipher.final()]).toString("utf8"),
  );
}
export function validWebhook(raw: Buffer, signature: string | null) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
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
  const config = paymentConfig();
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
  const details = decryptDelivery(order.delivery);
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
export function hostedUrl(link: ProviderLink) {
  const url = new URL(link.short_url);
  if (url.protocol !== "https:" || url.hostname !== "rzp.io" || url.username || url.password || url.port)
    throw unavailable();
  return url.href;
}
