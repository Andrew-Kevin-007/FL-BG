"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { AdminProduct, Delivery, OrderLine } from "@/lib/commerce/types";
import Stock from "./Stock";
import Photos from "./Photos";
import { CATEGORIES, PRODUCTS } from "@/lib/data/products";
import { SignOut } from "@/components/account/AccountForm";
import styles from "./inventory.module.css";

type InventoryData = { products: AdminProduct[]; alerts: { slug: string; name: string; size: string; colour: string; remaining: number }[] };
type OrderSummary = { id: string; status: string; total: number; createdAt: string; items: OrderLine[]; delivery: Delivery | null; deliveryUnreadable: boolean };
const api = "/api/commerce/admin";
const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
const blank = (): AdminProduct => ({ slug: "", name: "", subtitle: "", category: CATEGORIES[0], price: 0, salePrice: null, saleStart: null,
  saleEnd: null, isNew: false, lowStockThreshold: 3, version: 0, variants: [] });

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

function Editor({ product, onSaved, onClose, demo, stockOnly, initialColour }: {
  product: AdminProduct; onSaved: (item?: AdminProduct) => void; onClose: () => void; demo: boolean; stockOnly: boolean; initialColour?: AdminProduct["variants"][number]["colour"];
}) {
  const [photos, setPhotos] = useState(product.photos ?? []);
  const [processing, setProcessing] = useState(false);
  const [variants, setVariants] = useState(product.variants);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmArchive, setConfirmArchive] = useState(false);
  const colours = [...new Set(variants.map(v => v.colour))];
  const [showDetails, setShowDetails] = useState(!stockOnly);
  const [dirty, setDirty] = useState(false);
  function close() {
    if (!dirty || window.confirm("Discard your unsaved changes?")) onClose();
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || processing) return;
    setBusy(true);
    setError("");
    try {
      const form = new FormData(event.currentTarget);
      const field = (key: string) => String(form.get(key) ?? "").trim();
      const date = (key: string) => field(key) ? new Date(field(key)).toISOString() : null;
      const draft = (event.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "draft";
      if (!field("name")) throw new Error("Give this product a name.");
      if (!draft && (!product.version || product.draft) && !photos.length)
        throw new Error("Add a cover photo before publishing or save a draft.");
      if (!draft && !variants.length) throw new Error("Enter at least one size and its quantity.");
      if (variants.some(v => !Number.isInteger(v.onHand) || v.onHand < v.reserved || v.onHand > 100000))
        throw new Error("Check stock across all colours. Quantities must cover reserved pieces.");
      if (photos.some(p => p.colour && !colours.includes(p.colour)))
        throw new Error("Choose a stocked colour for each photo or select All colours.");
      const slug = field("name").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").slice(0, 80).replace(/^-|-$/g, "");
      const item: AdminProduct = {
        draft, photos, fabric: field("fabric"), fit: field("fit"),
        slug: product.slug || (slug || "piece") + "-" + crypto.randomUUID().slice(0, 8), name: field("name"), subtitle: field("subtitle"), category: field("category"),
        price: Number(field("price")), isNew: form.has("isNew"), salePrice: field("salePrice") ? Number(field("salePrice")) : null,
        saleStart: date("saleStart"), saleEnd: date("saleEnd"), lowStockThreshold: Number(field("lowStockThreshold")), variants, version: product.version,
      };
      if (!draft && photos.length && colours.some(colour => !photos.some(p => !p.colour || p.colour === colour)))
        throw new Error("Use one photo for all colours or add a photo for every colour.");
      if (item.salePrice !== null && item.salePrice >= item.price) throw new Error("The sale price must be lower than the regular price.");
      if ((item.saleStart || item.saleEnd) && item.salePrice === null) throw new Error("Enter a sale price for these dates.");
      if (item.saleStart && item.saleEnd && item.saleStart >= item.saleEnd) throw new Error("Choose an end time after the start.");
      if (!demo) await request(api, "POST", { product: item });
      onSaved(item);
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to save the piece."); }
    finally { setBusy(false); }
  }

  async function archive() {
    if (!confirmArchive) { setConfirmArchive(true); return; }
    setBusy(true);
    try { if (!demo) await request(api, "DELETE", { slug: product.slug, version: product.version }); onSaved(); }
    catch (err) { setError(err instanceof Error ? err.message : "Unable to remove the piece."); }
    finally { setBusy(false); }
  }

  return <section className={styles.editor} aria-label="Product editor">
    <div className={styles.line}>
      <h2>{product.version ? product.name : "New product"}</h2>
      <button type="button" onClick={close} disabled={busy || processing}>Close</button>
    </div>
    {(!product.version || product.draft) && <p>Save a draft with just a name. Only published pieces appear in the shop.</p>}
    <form onSubmit={save} onChange={() => setDirty(true)}>
      <fieldset className={styles.group} disabled={busy || processing}>
      <div hidden={!showDetails}>
      <div className={styles.fields}>
        <label>Product name<input name="name" required maxLength={160} defaultValue={product.name} /></label>
        <label className={styles.wide}>Description<textarea name="subtitle" required maxLength={1000} rows={3} defaultValue={product.subtitle} /></label>
        <label>Category<select name="category" defaultValue={product.category}>
          {[...new Set([...CATEGORIES, product.category])].map(c => <option key={c}>{c}</option>)}
        </select></label>
        <label>Regular price (INR)<input name="price" type="number" step=".01" min="1" max="1000000" required defaultValue={product.price || ""} /></label>
        <label>Material<input name="fabric" maxLength={160} defaultValue={product.fabric} /></label>
        <label className={styles.wide}>Fit and measurements<textarea name="fit" maxLength={500} defaultValue={product.fit} /></label>
        <label className={styles.check}><input type="checkbox" name="isNew" defaultChecked={product.isNew} /> Show in new arrivals</label>
      </div>
      <Photos photos={photos} colours={colours} onProcessing={setProcessing} onChange={value => { setPhotos(value); setDirty(true); }} />
      </div>
      <Stock initialColour={initialColour} variants={variants} onChange={setVariants} />
      {!showDetails && <button type="button" onClick={() => setShowDetails(true)}>Edit product details and photos</button>}
      <details hidden={!showDetails} className={styles.options}>
        <summary>Sale and stock alerts</summary>
        <label>Low-stock alert at<input type="number" name="lowStockThreshold" min="0" max="100000" step="1" required defaultValue={product.lowStockThreshold} /></label>
      <fieldset><legend>Sale</legend><p>Dates use your local time. Clear the sale price and dates to end the offer.</p>
        <div className={styles.fields}>
          <label>Sale price (INR)<input name="salePrice" type="number" min="1" max="1000000" step=".01" defaultValue={product.salePrice ?? ""} /></label>
          <label>Starts<input name="saleStart" type="datetime-local" defaultValue={localDate(product.saleStart)} /></label>
          <label>Ends<input name="saleEnd" type="datetime-local" defaultValue={localDate(product.saleEnd)} /></label>
        </div>
      </fieldset>
      </details>
      </fieldset>
      <p role="status">{error}</p>
      <div className={styles.line}><button className={styles.primary} type="submit" disabled={busy || processing}>{busy ? "Saving…" : !showDetails ? "Save stock" : product.version && !product.draft ? "Save product" : demo ? "Publish in preview" : "Publish product"}</button>
        {(!product.version || product.draft) && <button type="submit" value="draft" formNoValidate disabled={busy || processing}>Save draft</button>}
        {showDetails && product.version > 0 && <button disabled={busy || processing} type="button" onClick={archive}>{confirmArchive ? "Confirm removal" : product.draft ? "Discard draft" : "Remove from shop"}</button>}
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

function sampleInventory(): InventoryData {
  const products = PRODUCTS.slice(0, 4).map(p => ({
    ...blank(), ...p, version: 1, variants: p.sizes.map((size, index) => ({
      size, colour: p.colours[0], onHand: index + 4, reserved: 0,
    })),
  }));
  return { products, alerts: [] };
}

export default function Inventory({ demo = false }: { demo?: boolean }) {
  const [stockOnly, setStockOnly] = useState(false);
  const [initialColour, setInitialColour] = useState<AdminProduct["variants"][number]["colour"]>();
  const [confirmation, setConfirmation] = useState("");
  const [data, setData] = useState<InventoryData | null>(() => demo ? sampleInventory() : null);
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [draft, setDraft] = useState<AdminProduct | null>(null);
  const [reload, setReload] = useState(0);
  const refresh = useCallback(() => setReload(n => n + 1), []);
  useEffect(() => {
    if (demo || draft) return;
    let active = true;
    async function load() {
      try { const response = await request<InventoryData>(api); if (active) { setData(response); setNotice(""); } }
      catch (err) { if (active) { setData(null); setDraft(null); setNotice(err instanceof Error ? err.message : "Inventory could not be loaded."); } }
    }
    void load();
    const poll = window.setInterval(() => { if (!document.hidden) void load(); }, 60_000);
    return () => { active = false; window.clearInterval(poll); };
  }, [reload, demo, draft]);

  function start(product: AdminProduct, stock: boolean, colour?: string) {
    setInitialColour(product.variants.find(v => v.colour === colour)?.colour);
    setConfirmation("");
    setDraft(product);
    setStockOnly(stock);
    window.scrollTo(0, 0);
  }

  function finish(item?: AdminProduct) {
    if (demo && draft && data) {
      const products = data.products.filter(p => p.slug !== draft.slug);
      if (item) products.unshift({ ...item, version: item.version + 1 });
      const alerts = products.filter(p => !p.draft).flatMap(p => p.variants.flatMap(v => v.onHand - v.reserved > p.lowStockThreshold ? [] :
        [{ slug: p.slug, name: p.name, size: v.size, colour: v.colour, remaining: v.onHand - v.reserved }]));
      setData({ products, alerts });
    }
    setConfirmation(!item ? "Removed." : item.draft ? "Draft saved." : stockOnly ? "Stock saved." : "Product saved.");
    if (!draft?.version) setSearch("");
    setDraft(null);
    refresh();
    window.scrollTo(0, 0);
  }

  const query = search.trim().toLowerCase();
  const matches = data?.products.filter(p => p.name.toLowerCase().includes(query) || p.slug.includes(query)) ?? [];

  return <main id="mainContent" tabIndex={-1} className={styles.page}>
    <header className={styles.line}><h1>Collection desk</h1>{!demo && <SignOut />}</header>
    <p role="status">{notice || confirmation || (!data ? "Loading inventory…" : "")}</p>
    {demo && <p>Practice mode · Changes stay on this page and disappear when you reload.</p>}
    {draft ? <Editor key={draft.slug || "new-product"} product={draft} onSaved={finish} onClose={() => setDraft(null)} demo={demo} stockOnly={stockOnly} initialColour={initialColour} /> : data ? <>
      {data.alerts.length > 0 && <details className={styles.options}>
        <summary>Stock to review ({data.alerts.length})</summary>
        <ul className={styles.list}>{data.alerts.map(a => <li key={[a.slug,a.size,a.colour].join("/")}>
          <button onClick={() => {
            const product = data.products.find(p => p.slug === a.slug);
            if (product) start(product, true, a.colour);
          }}>{a.name} · {a.colour} · {a.size}</button>
          <strong>{a.remaining} available</strong>
        </li>)}</ul>
      </details>}
      <section>
        <div className={styles.line}><h2>Products</h2><button className={styles.primary} onClick={() => start(blank(), false)}>Add product</button></div>
        <label>Find a product<input type="search" value={search} onChange={e => setSearch(e.target.value)} /></label>
        <ul className={styles.list}>{matches.map(p =>
          <li key={p.slug}><span>{p.name}<small>{p.draft ? "Draft · Hidden from the shop" : <>{currency.format(p.price)} · {p.variants.reduce((total, v) => total + v.onHand - v.reserved, 0)} available</>}</small></span>
            <div className={styles.line}>
              <button aria-label={`Duplicate ${p.name}`} onClick={() => start({
                ...blank(), name: p.name + " copy", subtitle: p.subtitle, category: p.category, price: p.price,
                fabric: p.fabric, fit: p.fit, lowStockThreshold: p.lowStockThreshold,
                variants: p.variants.map(({ colour, size }) => ({ colour, size, onHand: 0, reserved: 0 })),
              }, false)}>Duplicate</button>
              <button aria-label={`Edit ${p.name}`} onClick={() => start(p, false)}>Edit</button>
              {!p.draft && <button aria-label={`Stock for ${p.name}`} onClick={() => start(p, true)}>Update stock</button>}
            </div></li>)}</ul>
        {!!data.products.length && !matches.length && <p>No matching product.</p>}
        {!data.products.length && <p>Your collection is ready for its first piece.</p>}
      </section>{!demo && <Orders />}
    </> : <button type="button" onClick={refresh}>Refresh inventory</button>}
  </main>;
}
