"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { AdminProduct, AdminVariant, Delivery, OrderLine } from "@/lib/commerce/types";
import { CATEGORIES, COLOURS, SIZES } from "@/lib/data/products";
import { SignOut } from "@/components/account/AccountForm";
import styles from "./inventory.module.css";

type InventoryData = { products: AdminProduct[]; alerts: { slug: string; name: string; size: string; colour: string; remaining: number }[] };
type OrderSummary = { id: string; status: string; total: number; createdAt: string; items: OrderLine[]; delivery: Delivery | null; deliveryUnreadable: boolean };
const api = "/api/commerce/admin";
const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
const freshVariant = (): AdminVariant => ({ size: "M", colour: "White", onHand: 0, reserved: 0 });
const blank = (): AdminProduct => ({ slug: "", name: "", subtitle: "", category: CATEGORIES[0], price: 0, salePrice: null, saleStart: null,
  saleEnd: null, isNew: false, lowStockThreshold: 3, version: 0, variants: [freshVariant()] });

async function request<T>(url: string, method = "GET", body?: object): Promise<T> {
  const response = await fetch(url, { method, cache: "no-store", credentials: "same-origin",
    ...(body && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }) });
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.error || "This request could not be completed.");
  }
  return response.json();
}

function localDate(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

function Editor({ product, onSaved, onClose }: { product: AdminProduct; onSaved: () => void; onClose: () => void }) {
  const [variants, setVariants] = useState(product.variants);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmArchive, setConfirmArchive] = useState(false);
  const patchVariant = (index: number, patch: Partial<AdminVariant>) => setVariants(rows => rows.map((row, i) => i === index ? { ...row, ...patch } : row));

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const form = new FormData(event.currentTarget);
      const field = (key: string) => String(form.get(key) ?? "").trim();
      const date = (key: string) => field(key) ? new Date(field(key)).toISOString() : null;
      const item: AdminProduct = {
        slug: product.version ? product.slug : field("slug"), name: field("name"), subtitle: field("subtitle"), category: field("category"),
        price: Number(field("price")), isNew: form.has("isNew"), salePrice: field("salePrice") ? Number(field("salePrice")) : null,
        saleStart: date("saleStart"), saleEnd: date("saleEnd"), lowStockThreshold: Number(field("lowStockThreshold")), variants, version: product.version,
      };
      if (new Set(variants.map(v => v.colour + "/" + v.size)).size !== variants.length) throw new Error("Each size and colour needs its own row.");
      if (item.salePrice !== null && item.salePrice >= item.price) throw new Error("The sale price must be lower than the regular price.");
      if ((item.saleStart || item.saleEnd) && item.salePrice === null) throw new Error("Enter a sale price for these dates.");
      if (item.saleStart && item.saleEnd && item.saleStart >= item.saleEnd) throw new Error("Choose an end time after the start.");
      await request(api, "POST", { product: item });
      onSaved();
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to save the piece."); }
    finally { setBusy(false); }
  }

  async function archive() {
    if (!confirmArchive) { setConfirmArchive(true); return; }
    setBusy(true);
    try { await request(api, "DELETE", { slug: product.slug, version: product.version }); onSaved(); }
    catch (err) { setError(err instanceof Error ? err.message : "Unable to remove the piece."); }
    finally { setBusy(false); }
  }

  return <section className={styles.editor} aria-label="Product editor">
    <div className={styles.line}><h2>{product.version ? "Edit piece" : "New piece"}</h2><button type="button" onClick={onClose} disabled={busy}>Close editor</button></div>
    <form onSubmit={save}>
      <div className={styles.fields}>
        <label>Product name<input name="name" required maxLength={160} defaultValue={product.name} /></label>
        <label>Product URL slug<input name="slug" pattern="[a-z0-9]+(\x2d[a-z0-9]+)*" maxLength={100} readOnly={product.version > 0} required defaultValue={product.slug} /></label>
        <label className={styles.wide}>Description<textarea name="subtitle" required maxLength={1000} rows={3} defaultValue={product.subtitle} /></label>
        <label>Category<input name="category" list="blossom-categories" required maxLength={80} defaultValue={product.category} /><datalist id="blossom-categories">{CATEGORIES.map(v => <option key={v} value={v} />)}</datalist></label>
        <label>Regular price (INR)<input name="price" type="number" step=".01" min="1" max="1000000" required defaultValue={product.price || ""} /></label>
        <label className={styles.check}><input type="checkbox" name="isNew" defaultChecked={product.isNew} /> Show in new arrivals</label>
      </div>
      <fieldset><legend>Stock by variant</legend>
        <label>Low-stock alert at<input type="number" name="lowStockThreshold" min="0" max="100000" step="1" required defaultValue={product.lowStockThreshold} /></label>
        {variants.map((v, index) => <div className={styles.variant} key={index}>
          <label>Colour<select aria-label={`Colour for variant ${index + 1}`} value={v.colour} onChange={e => patchVariant(index, { colour: e.target.value as AdminVariant["colour"] })}>
            {COLOURS.map(x => <option key={x}>{x}</option>)}</select></label>
          <label>Size<select aria-label={`Size for variant ${index + 1}`} value={v.size} onChange={e => patchVariant(index, { size: e.target.value as AdminVariant["size"] })}>
            {SIZES.map(x => <option key={x}>{x}</option>)}</select></label>
          <label>On hand<input type="number" required min={v.reserved} max="100000" step="1" aria-label={`Quantity for variant ${index + 1}`} value={Number.isFinite(v.onHand) ? v.onHand : ""} onChange={e => patchVariant(index, { onHand: e.target.valueAsNumber })} /></label>
          <span>{v.reserved} reserved</span><button type="button" disabled={v.reserved > 0 || variants.length < 2} onClick={() => setVariants(rows => rows.filter((_, i) => i !== index))}>Remove variant</button>
        </div>)}
        <button type="button" onClick={() => setVariants(rows => [...rows, freshVariant()])}>Add variant</button>
      </fieldset>
      <fieldset><legend>Sale</legend><p>Dates use your local time. Clear the sale price and dates to end the offer.</p>
        <div className={styles.fields}>
          <label>Sale price (INR)<input name="salePrice" type="number" min="1" max="1000000" step=".01" defaultValue={product.salePrice ?? ""} /></label>
          <label>Starts<input name="saleStart" type="datetime-local" defaultValue={localDate(product.saleStart)} /></label>
          <label>Ends<input name="saleEnd" type="datetime-local" defaultValue={localDate(product.saleEnd)} /></label>
        </div>
      </fieldset>
      <p role="status">{error}</p>
      <div className={styles.line}><button className={styles.primary} type="submit" disabled={busy}>{busy ? "Please wait…" : "Save piece"}</button>
        {product.version > 0 && <button disabled={busy} type="button" onClick={archive}>{confirmArchive ? "Confirm removal from shop" : "Remove from shop"}</button>}
      </div>
    </form>
  </section>;
}

function Orders() {
  const [orders, setOrders] = useState<OrderSummary[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function load() {
    setBusy(true);
    try { setOrders((await request<{ orders: OrderSummary[] }>("/api/commerce/orders")).orders); setError(""); }
    catch (err) { setOrders(null); setError(err instanceof Error ? err.message : "Orders could not be loaded."); }
    finally { setBusy(false); }
  }
  return <section><div className={styles.line}><h2>Recent orders</h2><button onClick={load} disabled={busy}>{busy ? "Loading…" : orders ? "Refresh orders" : "View orders"}</button></div>
    <p role="status">{error}</p>{orders?.length === 0 && <p>No orders yet.</p>}
    {orders?.map(order => <details key={order.id} className={styles.order}><summary>{order.id} · {order.status} · {currency.format(order.total)}</summary>
      <p>{new Date(order.createdAt).toLocaleString()}</p>
      <ul>{order.items.map(item => <li key={[item.slug,item.colour,item.size].join("/")}>{item.name} · {item.colour} · {item.size} × {item.qty}</li>)}</ul>
      {order.delivery && <address>{order.delivery.name}<br />{order.delivery.address}, {order.delivery.city}, {order.delivery.state} {order.delivery.pincode}<br />{order.delivery.email} · {order.delivery.phone}</address>}
      {order.deliveryUnreadable && <p role="alert">The delivery details for this order could not be read. Check the server log before fulfilling it.</p>}
    </details>)}</section>;
}

export default function Inventory() {
  const [data, setData] = useState<InventoryData | null>(null);
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [draft, setDraft] = useState<AdminProduct | null>(null);
  const [reload, setReload] = useState(0);
  const refresh = useCallback(() => setReload(n => n + 1), []);
  useEffect(() => {
    let active = true;
    async function load() {
      try { const response = await request<InventoryData>(api); if (active) { setData(response); setNotice(""); } }
      catch (err) { if (active) { setData(null); setDraft(null); setNotice(err instanceof Error ? err.message : "Inventory could not be loaded."); } }
    }
    void load();
    const poll = window.setInterval(() => { if (!document.hidden) void load(); }, 60_000);
    return () => { active = false; window.clearInterval(poll); };
  }, [reload]);
  return <main className={styles.page}>
    <header className={styles.line}><h1>Collection desk</h1><SignOut /></header>
    <p role="status">{notice || (!data ? "Loading inventory…" : "")}</p>
    {data ? <>
      <section><h2>Stock to review</h2>{data.alerts.length ?
        <ul className={styles.list}>{data.alerts.map(a => <li key={[a.slug,a.size,a.colour].join("/")}><span>{a.name} · {a.colour} · {a.size}</span><strong>{a.remaining} available</strong></li>)}</ul> :
        <p>All variants are above their alert levels.</p>}</section>
      <section>
        <div className={styles.line}><h2>Pieces</h2><button className={styles.primary} onClick={() => setDraft(blank())}>Add a piece</button></div>
        <label>Find a piece<input type="search" value={search} onChange={e => setSearch(e.target.value)} /></label>
        {draft && <Editor key={draft.slug || "new-product"} product={draft} onSaved={() => { setDraft(null); refresh(); }} onClose={() => setDraft(null)} />}
        <ul className={styles.list}>{data.products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.slug.includes(search.toLowerCase())).map(p =>
          <li key={p.slug}><span>{p.name}<small>{currency.format(p.price)} · {p.variants.reduce((total, v) => total + v.onHand - v.reserved, 0)} available</small></span>
            <button aria-label={`Edit ${p.name}`} onClick={() => setDraft(p)}>Edit</button></li>)}</ul>
        {!data.products.length && <p>Your collection is ready for its first piece.</p>}
      </section><Orders />
    </> : <button type="button" onClick={refresh}>Refresh inventory</button>}
  </main>;
}
