"use client";

import ProductPhoto from "@/components/product/ProductPhoto";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useMarket } from "@/components/shop/MarketProvider";
import { MAX_ORDER_UNITS, MAX_QTY, totalUnits } from "@/lib/cart/cart";
import { removeFromCart, setCartQuantity, toggleFavourite, useCart, useWishlist } from "@/lib/cart/selections";
import { isAvailable, type Product } from "@/lib/data/products";
import { matchingProducts } from "@/lib/listing/filtering";
import { localizedProduct } from "@/lib/market";
import styles from "./navShopPanel.module.css";

type Props = { section: "Search" | "Wishlist" | "Cart"; onClose: () => void };

export default function NavShopPanel({ section, onClose }: Props) {
  const { market, money } = useMarket();
  const [query, setQuery] = useState("");
  const [catalogue, setCatalogue] = useState<Product[] | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const saved = useWishlist();
  const cart = useCart();
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/commerce/catalog", { signal: controller.signal, cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw Error();
        const { products } = await r.json();
        if (!Array.isArray(products)) throw Error();
        if (!controller.signal.aborted) setCatalogue(products);
      }).catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, [attempt]);
  const products = (catalogue ?? []).map((product) => localizedProduct(product, market));
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const loading = error
    ? <p role="status">The collection could not be loaded. <button className={styles.textButton} onClick={() => { setError(false); setAttempt(attempt + 1); }}>Try again</button></p>
    : <p role="status">Loading the collection…</p>;
  const browse = <Link className={styles.browse} href="/shop/all" onClick={onClose}>Browse the collection</Link>;

  if (section === "Search") {
    const term = query.trim();
    const results = term ? matchingProducts(products, new URLSearchParams({ q: term })) : [];
    return <div className={styles.content}>
      <form action="/shop/all" method="get" className={styles.search}>
        <label className={styles.title} htmlFor="nav-search">Search the collection</label>
        <input id="nav-search" name="q" type="search" maxLength={100} placeholder="Try a shirt or a colour" value={query} onChange={(event) => setQuery(event.target.value)} />
        <button className={styles.textButton} type="submit">View results</button>
      </form>
      {term && (catalogue ? <>
        <p role="status">{results.length ? `${results.length} ${results.length === 1 ? "piece" : "pieces"}` : "No pieces match this search."}</p>
        {results.slice(0, 6).map((p) => <Link className={styles.row} href={`/shop/product/${p.slug}`} key={p.slug} onClick={onClose}><span>{p.name}</span><span>{money(p.price)}</span></Link>)}
      </> : loading)}
      {browse}
    </div>;
  }

  const entries = section === "Cart"
    ? cart.map((line) => ({ slug: line.slug, line }))
    : saved.map((slug) => ({ slug, line: null }));
  const available = cart.every((line) => {
    const p = bySlug.get(line.slug);
    return p && isAvailable(p, line.colour, line.size);
  });
  const subtotal = cart.reduce((total, line) => total + (bySlug.get(line.slug)?.price ?? 0) * line.qty, 0);
  return <div className={styles.content}>
    <h2 className={styles.title}>{section}</h2>
    {!entries.length && <><p>{section === "Cart" ? "Your cart is empty." : "Your saved pieces will appear here."}</p>{browse}</>}
    {!!entries.length && !catalogue && loading}
    {catalogue && entries.map(({ slug, line }) => {
      const p = bySlug.get(slug);
      const name = p?.name ?? "Archived piece";
      return <div className={styles.item} key={line ? JSON.stringify([slug, line.colour, line.size]) : slug}>
        <div className={styles.row}>
          {p && <span className="bag-photo"><ProductPhoto product={p} colour={line?.colour} sizes="60px" /></span>}
          {p ? <Link href={`/shop/product/${slug}`} onClick={onClose}>{name}</Link> : <span>{name}</span>}
          {p && <span>{money(p.price * (line?.qty ?? 1))}</span>}
        </div>
        {line && <div className={styles.details}><span>{line.colour} · {line.size}</span>
          <label>Qty <select aria-label={`Quantity for ${name}, ${line.colour}, ${line.size}`} value={line.qty} onChange={(e) => setCartQuantity(line, Number(e.target.value))}>
            {Array.from({ length: MAX_QTY }, (_, i) => <option key={i + 1}>{i + 1}</option>)}
          </select></label>
        </div>}
        {line && (!p || !isAvailable(p, line.colour, line.size)) && <p>This selection is unavailable.</p>}
        <button className={styles.textButton} type="button" aria-label={`Remove ${name} from ${section.toLowerCase()}`} onClick={() => line ? removeFromCart(line) : toggleFavourite(slug)}>Remove</button>
      </div>;
    })}
    {section === "Cart" && cart.length > 0 && catalogue && <>
      <div className={styles.row}><strong>Subtotal</strong><strong>{money(subtotal)}</strong></div>
      {totalUnits(cart) >= MAX_ORDER_UNITS && <p>Online orders are limited to {MAX_ORDER_UNITS} pieces. Contact Blossom for larger orders.</p>}
      {available ? <Link className={styles.checkout} href="/shop/checkout" onClick={onClose}>Review checkout</Link> : <p>Remove unavailable selections to continue.</p>}
    </>}
  </div>;
}
