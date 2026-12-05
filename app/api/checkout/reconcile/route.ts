import { createHash, timingSafeEqual } from "node:crypto";
import { database } from "@/lib/commerce/db";
import { applyProviderState } from "@/lib/commerce/checkout";
import { lookupLink } from "@/lib/commerce/payments";
import type { Order } from "@/lib/commerce/types";
import { privateHeaders, SecurityError, securityResponse } from "@/lib/auth/security";

export async function POST(request: Request) {
  try {
    const key = process.env.BLOSSOM_RECONCILE_SECRET;
    const auth = request.headers.get("authorization") ?? "";
    const digest = (v: string) => createHash("sha256").update(v).digest();
    if (!key || key.length < 32 || !timingSafeEqual(digest(auth), digest("Bearer " + key)))
      throw new SecurityError(401, "Authentication required.");
    // Move each claimed row to the back of the queue, even if a gateway call fails.
    const { rows } = await database().query<Order>(`WITH batch AS (SELECT id FROM blossom_store.orders
      WHERE state='pending' AND created_at < now()-interval '2 minutes'
      AND (last_check IS NULL OR last_check < now()-interval '2 minutes')
      ORDER BY last_check NULLS FIRST,created_at LIMIT 10 FOR UPDATE SKIP LOCKED)
      UPDATE blossom_store.orders o SET last_check=now() FROM batch WHERE o.id=batch.id RETURNING o.*`);
    const outcomes = await Promise.allSettled(
      rows.map(async (order) => {
        const link = await lookupLink(order);
        await applyProviderState(order.id, link ?? null);
      }),
    );
    const deferred = outcomes.filter((outcome) => outcome.status === "rejected").length;
    return Response.json(
      { checked: rows.length, deferred },
      { status: deferred ? 503 : 200, headers: privateHeaders },
    );
  } catch (error) {
    return securityResponse(error);
  }
}
