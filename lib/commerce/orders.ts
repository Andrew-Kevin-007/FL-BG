import { SecurityError } from "@/lib/auth/security";
import { database, transaction } from "./db";
import { decryptDelivery } from "./payments";
import { nextStage, stages, type Shipment, type Stage } from "./fulfilment";
import type { Order } from "./types";

type OrderView = Pick<Order, "id" | "state" | "total" | "created_at" | "items"> & Shipment;
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const missing = () => new SecurityError(404, "Order unavailable.");

export async function readDelivery(actor: string, id: string) {
  if (!uuid.test(id)) throw missing();
  const result = await database().query(
    "SELECT delivery FROM blossom_store.orders WHERE id=$1 AND state='paid'", [id]);
  if (!result.rowCount) throw missing();
  const delivery = decryptDelivery(result.rows[0].delivery, id);
  await database().query("INSERT INTO blossom_store.audit(actor,action,subject) VALUES($1,'read-delivery',$2)", [actor, id]);
  return delivery;
}

export async function advanceOrder(actor: string, input: Record<string, unknown>) {
  const { id, from } = input;
  if (typeof id !== "string" || !uuid.test(id) || !stages.includes(from as Stage))
    throw new SecurityError(400, "Choose an order and its current stage.");
  const to = nextStage(from as Stage);
  if (!to) throw new SecurityError(409, "This order has already been delivered.");
  const courier = typeof input.courier === "string" ? input.courier.trim() : "";
  const tracking = typeof input.tracking === "string" ? input.tracking.trim() : "";
  if (to === "shipped" && (courier.length > 60 || !/^[\p{L}\d .&'-]+$/u.test(courier)
      || (tracking && !/^[a-zA-Z0-9 _-]{1,80}$/.test(tracking))))
    throw new SecurityError(400, "Enter a courier or delivery method and check the tracking number.");
  return transaction(async tx => {
    const result = await tx.query<Shipment>(
      `UPDATE blossom_store.orders SET fulfilment=$1,
         courier=CASE WHEN $1='shipped' THEN $2 ELSE courier END,
         tracking=CASE WHEN $1='shipped' THEN $3 ELSE tracking END
       WHERE id=$4 AND state='paid' AND fulfilment=$5
       RETURNING fulfilment,courier,tracking`, [to, courier, tracking || null, id, from]);
    if (!result.rowCount) throw new SecurityError(409, "Order unavailable or changed. Refresh orders to check.");
    await tx.query("INSERT INTO blossom_store.audit(actor,action,subject) VALUES($1,$2,$3)", [actor, to, id]);
    return result.rows[0];
  });
}

export async function listOrders(cursor: string | null, open: boolean) {
  if (cursor && !uuid.test(cursor)) throw missing();
  const result = await database().query<OrderView>(
    `SELECT id,state,total,created_at,items,fulfilment,courier,tracking FROM blossom_store.orders
     WHERE ($1::uuid IS NULL OR (created_at,id) < (SELECT created_at,id FROM blossom_store.orders WHERE id=$1))
       AND (NOT $2 OR state='review' OR (state='paid' AND fulfilment <> 'delivered'))
     ORDER BY created_at DESC,id DESC LIMIT 26`, [cursor || null, open]);
  const orders = result.rows.slice(0, 25).map(o => ({
    id: o.id, status: o.state, total: o.total / 100, createdAt: o.created_at, items: o.items,
    fulfilment: o.fulfilment, courier: o.courier, tracking: o.tracking,
  }));
  return { orders, next: result.rows.length > 25 ? orders[24].id : null };
}

export async function customerOrders(customer: string) {
  const { rows } = await database().query<OrderView>(
    `SELECT id,state,total,created_at,items,fulfilment,courier,tracking FROM blossom_store.orders
     WHERE customer_id=$1 AND state IN ('paid','review') ORDER BY created_at DESC,id DESC LIMIT 25`, [customer]);
  return rows;
}
