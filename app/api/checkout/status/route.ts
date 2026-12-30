import { cookies } from "next/headers";
import { privateHeaders, SecurityError, securityResponse, limitRequest } from "@/lib/auth/security";
import { hashAttempt, validAttempt } from "@/lib/commerce/checkout";
import { database } from "@/lib/commerce/db";

export async function GET(request: Request) {
  try {
    const attempt = (await cookies()).get("blossom-receipt")?.value;
    if (!validAttempt(attempt))
      throw new SecurityError(404, "No recent checkout was found in this browser.");
    await limitRequest(request, "receipt", 40, 60, hashAttempt(attempt));
    const result = await database().query(
      "SELECT id,state,fulfilment,courier,tracking FROM blossom_store.orders WHERE attempt_hash=$1",
      [hashAttempt(attempt)],
    );
    if (!result.rowCount) throw new SecurityError(404, "No recent checkout was found.");
    const { id, state, fulfilment, courier, tracking } = result.rows[0];
    return Response.json(
      { id, status: state, shipment: state === "paid" ? { fulfilment, courier, tracking } : undefined },
      { headers: privateHeaders },
    );
  } catch (error) {
    return securityResponse(error);
  }
}
