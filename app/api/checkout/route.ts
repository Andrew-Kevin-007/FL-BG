import { cookies } from "next/headers";
import { connection } from "next/server";
import {
  checkMutationOrigin,
  limitRequest,
  privateHeaders,
  readJson,
  securityResponse,
  unavailable,
} from "@/lib/auth/security";
import { getIdentity } from "@/lib/auth/session";
import { catalogConfigured } from "@/lib/commerce/db";
import { paymentConfig } from "@/lib/commerce/payments";
import { reserve, paymentUrl, validateCheckout } from "@/lib/commerce/checkout";

export async function GET() {
  await connection();
  let shipping: number | null = null;
  try {
    if (catalogConfigured()) shipping = paymentConfig().shipping;
  } catch {
    /* Shop can still show the bag. */
  }
  return Response.json({ available: shipping !== null, shipping }, { headers: privateHeaders });
}
export async function POST(request: Request) {
  try {
    checkMutationOrigin(request);
    if (!catalogConfigured()) throw unavailable();
    await limitRequest(request, "checkout", 8, 900);
    const input = validateCheckout(await readJson(request, 12288));
    const identity = await getIdentity();
    if (identity) await limitRequest(request, "checkout-customer", 8, 900, identity.id);
    const order = await reserve(input, identity?.id ?? null);
    (await cookies()).set("blossom-receipt", input.attempt, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/api/checkout",
      maxAge: 86400,
    });
    if (order.state === "expired")
      return Response.json({ expired: true, error: "The previous payment expired. Review your cart and try again." },
        { status: 409, headers: privateHeaders });
    if (order.state === "paid" || order.state === "review")
      return Response.json({ id: order.id, url: "/shop/checkout/return" }, { headers: privateHeaders });
    return Response.json({ id: order.id, url: await paymentUrl(order) }, { headers: privateHeaders });
  } catch (error) {
    return securityResponse(error);
  }
}
