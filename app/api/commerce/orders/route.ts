import { requireOwner } from "@/lib/auth/session";
import { privateHeaders, securityResponse, limitRequest } from "@/lib/auth/security";
import { database } from "@/lib/commerce/db";
import { decryptDelivery } from "@/lib/commerce/payments";
import type { Order } from "@/lib/commerce/types";

export async function GET(request: Request) {
  try {
    const owner = await requireOwner();
    await limitRequest(request, "fulfilment", 30, 60, owner.id);
    const { rows } = await database().query<Order>(
      "SELECT * FROM blossom_store.orders ORDER BY created_at DESC LIMIT 100",
    );
    const orders = rows.map((o) => ({
      id: o.id,
      status: o.state,
      total: o.total / 100,
      createdAt: o.created_at,
      items: o.items,
      delivery: o.state === "paid" ? decryptDelivery(o.delivery) : null,
    }));
    return Response.json({ orders }, { headers: privateHeaders });
  } catch (error) {
    return securityResponse(error);
  }
}
