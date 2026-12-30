"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import ProductPhoto from "@/components/product/ProductPhoto";
import { useMarket } from "@/components/shop/MarketProvider";
import Arrow from "@/components/ui/Arrow";
import { MAX_ORDER_UNITS, maxLineQuantity, sameVariant, totalUnits, type CartLine } from "@/lib/cart/cart";
import { addToCart, removeFromCart, setCartQuantity, toggleFavourite, useCart, useWishlist } from "@/lib/cart/selections";
import { isAvailable, type Product } from "@/lib/data/products";
import { matchingProducts, preferredColour } from "@/lib/listing/filtering";
import { localizedProduct } from "@/lib/market";
import styles from "./navShopPanel.module.css";

const catalogueOnly = process.env.NEXT_PUBLIC_BLOSSOM_CATALOGUE_ONLY === "1";
type Props = { section: "Search" | "Wishlist" | "Cart"; onClose: () => void };
type Entry = { slug: string; line: CartLine | null };

export default function NavShopPanel({ section, onClose }: Props) {
  const { market, money } = useMarket();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [catalogue, setCatalogue] = useState<Product[] | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [removed, setRemoved] = useState<Entry | null>(null);
  const undo = useRef<HTMLButtonElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const saved = useWishlist();
  const cart = useCart();
  const needsProducts = section === "Search" || (section === "Cart" ? !!cart.length : !!saved.length);
  useEffect(() => {
    if (!needsProducts) return;
    const controller = new AbortController();
    const source = catalogueOnly ? "/collection.json" : "/api/commerce/catalog";
    fetch(source, { signal: controller.signal, cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw Error();
        const { products } = await r.json();
        if (!Array.isArray(products)) throw Error();
        if (!controller.signal.aborted) setCatalogue(products);
      }).catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, [attempt, needsProducts]);

  useEffect(() => {
    if (removed) undo.current?.focus();
  }, [removed]);

  const products = useMemo(() => (catalogue ?? []).map((product) => localizedProduct(product, market)), [catalogue, market]);
  const bySlug = useMemo(() => new Map(products.map((p) => [p.slug, p])), [products]);
  const loading = error
    ? <p role="status">The collection could not be loaded. <button className={styles.textButton} onClick={() => { setError(false); setAttempt(attempt + 1); }}>Try again</button></p>
    : <p role="status">Loading the collection…</p>;
  const browse = <Link className={styles.browse} href="/shop/all" onClick={onClose}>Explore the collection</Link>;

  if (section === "Search") {
    const term = query.trim();
    const words = term.toLowerCase().split(/\s+/);
    const results = term ? matchingProducts(products, new URLSearchParams({ q: term })) : [];
    const categories = [...new Set(products.map(product => product.category))];
    return <div className={styles.content}>
      <form action="/shop/all" role="search" className={styles.search} onSubmit={event => {
        event.preventDefault();
        router.push(term ? "/shop/all?" + new URLSearchParams({ q: term }) : "/shop/all");
        onClose();
      }}>
        <label className={styles.title} htmlFor="nav-search">Search the collection</label>
        <div className={styles.query}>
          <input id="nav-search" name="q" type="search" enterKeyHint="search" autoComplete="off" maxLength={100}
            placeholder="Name, colour or fabric" value={query} onChange={event => setQuery(event.target.value)} />
          <button type="submit" aria-label="View results"><Arrow /></button>
        </div>
      </form>
      {!catalogue ? loading : term ? <>
        <p role="status">{results.length ? `${results.length} ${results.length === 1 ? "piece" : "pieces"}` : "No matches. Try a shorter search or choose a category below."}</p>
        <div className={styles.results}>
          {results.slice(0, 5).map(p => {
            const match = p.colours.filter(c => words.includes(c.toLowerCase()));
            const colour = preferredColour(p, match);
            const href = `/shop/product/${p.slug}` + (match.length ? "?colour=" + encodeURIComponent(colour) : "");
            return <Link className={styles.product} href={href} key={p.slug} onClick={onClose}>
              <span className={styles.thumb} aria-hidden="true"><ProductPhoto product={p} colour={colour} sizes="44px" /></span>
              <span>{p.name}<small>{colour}</small></span>
              <span className={styles.price}>{money(p.price)}</span>
            </Link>;
          })}
        </div>
        {results.length > 5 && <Link className={styles.browse} href={{ pathname: "/shop/all", query: { q: term } }} onClick={onClose}>
          View all {results.length} results
        </Link>}
      </> : null}
      {(!term || !results.length) && <div className={styles.results}>
        {categories.map(category => <Link key={category} className={styles.row} href={{ pathname: "/shop/all", query: { category } }} onClick={onClose}>
          <span>{category}</span><Arrow diagonal />
        </Link>)}
      </div>}
      {results.length <= 5 && browse}
    </div>;
  }

  const entries: Entry[] = section === "Cart"
    ? cart.map(line => ({ slug: line.slug, line }))
    : saved.map(slug => ({ slug, line: null }));
  const available = cart.every(line => {
    const p = bySlug.get(line.slug);
    return p && isAvailable(p, line.colour, line.size);
  });
  const subtotal = cart.reduce((total, line) => total + (bySlug.get(line.slug)?.price ?? 0) * line.qty, 0);
  const units = totalUnits(cart);
  const removedLine = removed?.line;
  const canUndo = removed && (removedLine
    ? units + removedLine.qty <= MAX_ORDER_UNITS && !cart.some(line => sameVariant(line, removedLine))
    : !saved.includes(removed.slug));

  return <div className={styles.content}>
    <h2 ref={title} tabIndex={-1} className={styles.title}>
      {section}
      {entries.length > 0 && <span className={styles.count}>{section === "Cart" ? units : saved.length}</span>}
    </h2>
    {removed && canUndo && <div className={styles.row}>
      <p role="status">{bySlug.get(removed.slug)?.name ?? "Piece"} removed.</p>
      <button ref={undo} type="button" className={styles.textButton} onClick={() => {
        if (removedLine) addToCart(removedLine);
        else toggleFavourite(removed.slug);
        setRemoved(null);
        title.current?.focus();
      }}>Undo</button>
    </div>}
    {!entries.length && <><p>{section === "Cart" ? "Your cart is empty." : "Tap the heart on a piece to save it here on this device."}</p>{browse}</>}
    {!!entries.length && !catalogue && loading}
    {catalogue && entries.map(({ slug, line }) => {
      const p = bySlug.get(slug);
      const name = p?.name ?? "Archived piece";
      const href = `/shop/product/${slug}` + (line ? "?colour=" + encodeURIComponent(line.colour) : "");
      const unavailable = line && (!p || !isAvailable(p, line.colour, line.size));
      return <div className={styles.item} key={line ? JSON.stringify([slug, line.colour, line.size]) : slug}>
        {p ? <Link className={styles.product} href={href} onClick={onClose}>
          <span className={styles.thumb} aria-hidden="true"><ProductPhoto product={p} colour={line?.colour} sizes="64px" /></span>
          <span>{name}<small>{line ? `${line.colour} · ${line.size}` : p.category}</small></span>
          <span className={styles.price}>{money(p.price * (line?.qty ?? 1))}</span>
        </Link> : <span>{name}{line && ` · ${line.colour} · ${line.size}`}</span>}
        {unavailable && <p>This selection is unavailable.</p>}
        <div className={styles.details}>
          {line && <label>Qty <select aria-label={`Quantity for ${name}, ${line.colour}, ${line.size}`} value={line.qty}
              disabled={!!unavailable} onChange={event => setCartQuantity(line, Number(event.target.value))}>
              {Array.from({ length: maxLineQuantity(cart, line) }, (_, i) => <option key={i + 1}>{i + 1}</option>)}
            </select>
          </label>}
          <button className={styles.textButton} type="button" aria-label={`Remove ${name} from ${section.toLowerCase()}`} onClick={() => {
            setRemoved({ slug, line });
            if (line) removeFromCart(line);
            else toggleFavourite(slug);
          }}>Remove</button>
        </div>
      </div>;
    })}
    {section === "Cart" && cart.length > 0 && catalogue && <>
      {available && <div className={styles.row} aria-live="polite" aria-atomic="true"><strong>Subtotal</strong><strong>{money(subtotal)}</strong></div>}
      {catalogueOnly && <p>Sample prices. Checkout is closed during this preview.</p>}
      {units >= MAX_ORDER_UNITS && <p>Online orders are limited to {MAX_ORDER_UNITS} pieces. <Link className={styles.browse} href="/partnerships" onClick={onClose}>Larger orders</Link></p>}
      {available ? <Link className={styles.checkout} href="/shop/checkout" onClick={onClose}>{catalogueOnly ? "Review cart" : "Go to checkout"}</Link> : <p>Remove unavailable selections to continue.</p>}
    </>}
  </div>;
}
