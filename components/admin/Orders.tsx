import { useEffect, useState, type FormEvent } from "react";
import { deliveryStatus, nextStage, type Shipment } from "@/lib/commerce/fulfilment";
import type { Delivery, OrderLine, Order } from "@/lib/commerce/types";
import { request } from "./request";
import styles from "./inventory.module.css";

type Summary = Shipment & {
  id: string; status: Order["state"]; total: number; createdAt: string; items: OrderLine[];
};
type Results = { orders: Summary[]; next: string | null };
const api = "/api/commerce/orders";
const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
const sample: Summary = {
  id: "practice-001", status: "paid", total: 2495, createdAt: "2026-12-30T08:00:00Z",
  fulfilment: "processing", courier: null, tracking: null,
  items: [{ slug: "product-01", name: "The Day Shirt", size: "M", colour: "Ivory", qty: 1, unit: 249500 }],
};
const actions = { packed: "Mark packed", shipped: "Mark dispatched", delivered: "Confirm delivery" };

function OrderRow({ order, demo, update }: {
  order: Summary; demo: boolean; update: (shipment: Shipment) => void;
}) {
  const [delivery, setDelivery] = useState<Delivery | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const next = nextStage(order.fulfilment);
  async function reveal() {
    if (delivery) return setDelivery(null);
    setBusy(true);
    setError("");
    try {
      const response = await request<{ delivery: Delivery }>(api + "?delivery=" + order.id);
      setDelivery(response.delivery);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delivery details unavailable.");
    } finally { setBusy(false); }
  }
  async function advance(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!next || busy) return;
    const form = new FormData(event.currentTarget);
    const courier = String(form.get("courier") ?? "").trim();
    const tracking = String(form.get("tracking") ?? "").trim();
    if (next === "shipped" && !courier) return setError("Enter a courier or delivery method.");
    if (!window.confirm(actions[next] + " for " + order.id + "? This updates the customer's order.")) return;
    setBusy(true);
    setError("");
    try {
      const change = demo ? {
        fulfilment: next, courier: courier || order.courier, tracking: tracking || order.tracking,
      } : await request<Shipment>(api, "POST", { id: order.id, from: order.fulfilment, courier, tracking });
      setDelivery(null);
      update(change);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to update order.");
    } finally { setBusy(false); }
  }
  return <details className={styles.order} onToggle={event => { if (!event.currentTarget.open) setDelivery(null); }}>
    <summary>{currency.format(order.total)} · {order.status === "paid" ? deliveryStatus(order) : order.status}
      <small>{new Date(order.createdAt).toLocaleDateString("en-IN")} · {order.id}</small>
    </summary>
    <ul>{order.items.map(item => <li key={[item.slug,item.colour,item.size].join("/")}>
      {item.name} · {item.colour} · {item.size} × {item.qty}
    </li>)}</ul>
    {order.status === "review" && <p>Check this payment with the provider before fulfilment.</p>}
    {order.status === "paid" && <>
      {demo ? <p>Practice order · No customer address</p> :
        <button disabled={busy} onClick={reveal}>{delivery ? "Hide delivery details" : "Show delivery details"}</button>}
      {delivery && <address>{delivery.name}<br />{delivery.address}, {delivery.city}, {delivery.state} {delivery.pincode}
        <br />{delivery.email} · {delivery.phone}</address>}
      {next && <form onSubmit={advance} key={next}>
        {next === "shipped" && <>
          <label>Courier or delivery method<input name="courier" maxLength={60} required /></label>
          <label>Tracking number (optional)<input name="tracking" maxLength={80} /></label>
        </>}
        <button className={styles.primary} disabled={busy}>{actions[next]}</button>
      </form>}
    </>}
    <p role="status">{error}</p>
  </details>;
}

export default function Orders({ demo }: { demo: boolean }) {
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState<Results>({ orders: demo ? [sample] : [], next: null });
  const [busy, setBusy] = useState(!demo);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const [before, setBefore] = useState("");
  useEffect(() => {
    if (demo) return;
    let active = true;
    async function load() {
      setBusy(true);
      setError("");
      try {
        const data = await request<Results>(api + "?open=" + Number(open) + "&before=" + before);
        if (active) setResults(prev => ({ ...data, orders: before ? [...prev.orders, ...data.orders] : data.orders }));
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : "Orders are temporarily unavailable.");
      } finally { if (active) setBusy(false); }
    }
    void load();
    return () => { active = false; };
  }, [demo, open, before, reload]);

  function refresh() {
    setBefore("");
    setReload(n => n + 1);
    setResults({ orders: demo ? [sample] : [], next: null });
  }
  const visible = results.orders.filter(o => !open || o.status === "review" ||
    (o.status === "paid" && o.fulfilment !== "delivered"));
  return <section>
    <div className={styles.line}><h2>Orders</h2>
      <button disabled={busy} onClick={refresh}>{demo ? "Reset practice order" : "Refresh orders"}</button>
    </div>
    <label className={styles.check}><input type="checkbox" disabled={busy} checked={open} onChange={e => {
      if (!demo) refresh();
      setOpen(e.target.checked);
    }} />Needs attention</label>
    <p role="status">{error || (busy ? "Loading orders…" : !visible.length ? "No orders here." : "")}</p>
    {visible.map(order => <OrderRow key={order.id} order={order} demo={demo}
      update={shipment => setResults(prev => ({
        ...prev, orders: prev.orders.map(o => o.id === order.id ? { ...o, ...shipment } : o),
      }))} />)}
    {results.next && <button disabled={busy} onClick={() => {
      setBefore(results.next!);
      if (error) setReload(n => n + 1);
    }}>Show older orders</button>}
  </section>;
}
