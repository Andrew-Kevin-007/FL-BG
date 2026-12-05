"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { toggleFavourite, useWishlist } from "@/lib/cart/selections";
import type { Product } from "@/lib/data/products";
import { localizedProduct } from "@/lib/market";
import { useMarket } from "@/components/shop/MarketProvider";
import VariantPicker from "./VariantPicker";
import s from "./product.module.css";

export default function ProductDetail({ product, children }: { product: Product; children?: ReactNode }) {
  const { market, money } = useMarket();
  const { price, mrp } = localizedProduct(product, market);
  const saved = useWishlist().includes(product.slug);
  return (
    <div className={s.info}>
      <p className={s.category}>{product.category}{product.isNew && " · New arrival"}</p>
      <h1>{product.name}</h1>
      <p className={s.price}>{money(price)}{mrp && <del>{money(mrp)}</del>}</p>
      <p className={s.description}>{product.subtitle}</p>
      {product.preview && <p className={s.preview}>Collection preview · Sample price</p>}
      <VariantPicker product={product} />
      <button type="button" className={s.wish} aria-pressed={saved} onClick={() => toggleFavourite(product.slug)}>
        {saved ? "Saved to wishlist" : "Save to wishlist"}
      </button>
      <div className={s.details}>
        <details><summary>Fit &amp; care</summary>
          <p>Start with a piece you know. Lay it flat and take its measurements seam to seam. Keep those figures to hand when asking about a size.</p>
          <p>Follow the sewn-in label for washing and drying. <Link href="/journal#material-care">Read our care notes</Link></p>
        </details>
        <details><summary>Delivery &amp; returns</summary>
          <p><Link href="/shop/help/delivery-returns#shipping">Delivery information</Link><br />
            <Link href="/shop/help/delivery-returns#returns">Returns and exchanges</Link></p>
        </details>
        {children && <details><summary>Back-in-stock alerts</summary>{children}</details>}
      </div>
    </div>
  );
}
