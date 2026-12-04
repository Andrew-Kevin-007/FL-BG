"use client";

import Link from "next/link";
import { useState } from "react";
import { useMarket } from "@/components/shop/MarketProvider";
import { summary } from "@/lib/cart/cart";
import { removeFromCart, toggleFavourite, useCart, useWishlist } from "@/lib/cart/selections";
import { getProduct, PRODUCTS, type Product } from "@/lib/data/products";
import { localizedProduct } from "@/lib/market";
import styles from "./navShopPanel.module.css";

type Props = {
  section: "Search" | "Wishlist" | "Cart";
  onClose: () => void;
};

export default function NavShopPanel({ section, onClose }: Props) {
  const { market, money } = useMarket();
  const [query, setQuery] = useState("");
  const saved = useWishlist();
  const cart = useCart();
  const term = query.trim().toLowerCase();
  const regionalProduct = (product: Product) => localizedProduct(product, market);
  const productFor = (slug: string) => {
    const product = getProduct(slug);
    return product && regionalProduct(product);
  };

  if (section === "Search") {
    const results = term ? PRODUCTS.filter((p) =>
      [p.name, p.category, p.subtitle, ...p.colours].join(" ").toLowerCase().includes(term)
    ) : [];
    return (
      <div className={styles.content}>
        <label className={styles.title} htmlFor="nav-search">Search</label>
        <input id="nav-search" type="search" placeholder="Search products" value={query} onChange={(event) => setQuery(event.target.value)} />
        {term && <p role="status">{results.length ? `${results.length} ${results.length === 1 ? "result" : "results"}` : "No matching products."}</p>}
        {results.map((p) => (
          <Link className={styles.row} key={p.slug} href={`/shop/product/${p.slug}`} onClick={onClose}>
            <span>{p.name}</span><span>{money(regionalProduct(p).price)}</span>
          </Link>
        ))}
        {!term && <Link className={styles.browse} href="/shop/all" onClick={onClose}>Browse all products</Link>}
      </div>
    );
  }

  const entries = section === "Cart"
    ? cart.map((line) => ({ product: productFor(line.slug)!, line }))
    : saved.map((slug) => ({ product: productFor(slug)!, line: null }));

  return (
    <div className={styles.content}>
      <h2 className={styles.title}>{section}</h2>
      {entries.length === 0 && (
        <>
          <p>{section === "Cart" ? "Your cart is empty." : "Your wishlist is empty."}</p>
          <Link className={styles.browse} href="/shop/all" onClick={onClose}>Browse all products</Link>
        </>
      )}
      {entries.map(({ product, line }) => (
        <div className={styles.item} key={line ? [line.slug, line.colour, line.size].join("/") : product.slug}>
          <div className={styles.row}>
            <Link href={`/shop/product/${product.slug}`} onClick={onClose}>{product.name}</Link>
            <span>{money(product.price * (line?.qty ?? 1))}</span>
          </div>
          <div className={styles.details}>
            {line && <span>{line.colour} · {line.size} · Qty {line.qty}</span>}
            <button type="button" aria-label={`Remove ${product.name} from ${section.toLowerCase()}`} onClick={() => line ? removeFromCart(line) : toggleFavourite(product.slug)}>Remove</button>
          </div>
        </div>
      ))}
      {section === "Cart" && cart.length > 0 && (
        <div className={styles.row}><strong>Subtotal</strong><strong>{money(summary(cart, productFor).subtotal)}</strong></div>
      )}
    </div>
  );
}
