import { applyProviderState, validAttempt } from "@/lib/commerce/checkout";
import { validWebhook } from "@/lib/commerce/payments";
import { privateHeaders, SecurityError, securityResponse } from "@/lib/auth/security";

async function rawBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw new SecurityError(400, "Missing body.");
  const parts: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 131072) {
        await reader.cancel();
        throw new SecurityError(413, "Body too large.");
      }
      parts.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  return Buffer.concat(parts);
}
export async function POST(request: Request) {
  try {
    const raw = await rawBody(request);
    if (!validWebhook(raw, request.headers.get("x-razorpay-signature")))
      throw new SecurityError(401, "Signature could not be verified.");
    let event;
    try {
      event = JSON.parse(raw.toString("utf8"));
    } catch {
      throw new SecurityError(400, "Invalid event.");
    }
    if (
      [
        "payment_link.paid",
        "payment_link.expired",
        "payment_link.cancelled",
        "payment_link.partially_paid",
      ].includes(event?.event)
    ) {
      const link = event.payload?.payment_link?.entity;
      if (!link || !/^plink_[A-Za-z0-9]+$/.test(link.id) || !Number.isSafeInteger(link.amount_paid))
        throw new SecurityError(400, "Incomplete event.");
      // The event-id header is unsigned, so dedupe on signed fields: a replayed body maps to the same key.
      const eventId = [event.event, link.id, link.status, link.amount_paid].join(":");
      if (validAttempt(link.reference_id)) await applyProviderState(link.reference_id, link, eventId);
    }
    return Response.json({ received: true }, { headers: privateHeaders });
  } catch (error) {
    return securityResponse(error);
  }
}
