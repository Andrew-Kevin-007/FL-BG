import { requireOwner } from "@/lib/auth/session";
import { privateHeaders, securityResponse, limitRequest } from "@/lib/auth/security";
import { database } from "@/lib/commerce/db";
import { decryptDelivery } from "@/lib/commerce/payments";
import type { Delivery, Order } from "@/lib/commerce/types";

export async function GET(request: Request) {
  try {
    const owner = await requireOwner();
    await limitRequest(request, "fulfilment", 30, 60, owner.id);
    const { rows } = await database().query<Order>(
      "SELECT * FROM blossom_store.orders ORDER BY created_at DESC LIMIT 100",
    );
    const orders = rows.map((o) => {
      let delivery: Delivery | null = null, deliveryUnreadable = false;
      if (o.state === "paid") {
        // One damaged record must not hide every other order from fulfilment.
        try {
          delivery = decryptDelivery(o.delivery, o.id);
        } catch {
          deliveryUnreadable = true;
          console.error(`Blossom order ${o.id}: delivery details could not be decrypted`);
        }
      }
      return { id: o.id, status: o.state, total: o.total / 100, createdAt: o.created_at, items: o.items, delivery, deliveryUnreadable };
    });
    const revealed = orders.filter((o) => o.delivery).map((o) => o.id);
    // Record who read customer addresses before releasing them; without the record, nothing is released.
    if (revealed.length)
      await database().query("INSERT INTO blossom_store.audit(actor,action,subject) VALUES($1,'read-delivery',$2)", [
        owner.id,
        revealed.join(","),
      ]);
    return Response.json({ orders }, { headers: privateHeaders });
  } catch (error) {
    return securityResponse(error);
  }
}
