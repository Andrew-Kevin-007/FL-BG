"use client";

import { useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { toggleFavourite, useWishlist } from "@/lib/cart/selections";
import ProductPhoto from "./ProductPhoto";
import { photosFor, type Product } from "@/lib/data/products";
import { localizedProduct } from "@/lib/market";
import { useMarket } from "@/components/shop/MarketProvider";
import VariantPicker from "./VariantPicker";
import s from "./product.module.css";

export default function ProductDetail({ product, children }: { product: Product; children?: ReactNode }) {
  const { market, money } = useMarket();
  const { price, mrp } = localizedProduct(product, market);
  const saved = useWishlist().includes(product.slug);
  const [colour, setColour] = useState(product.photos?.[0]?.colour ?? product.colours[0]);
  const [index, setIndex] = useState(0);
  const [enlarged, setEnlarged] = useState(false);
  const zoom = useRef<HTMLDialogElement>(null);
  const touch = useRef<number | null>(null);
  const photos = photosFor(product, colour);

  return <>
    <div className={s.gallery}>
      <button type="button" className={s.shot} aria-label="Enlarge garment" disabled={!photos.length}
        onClick={() => { setEnlarged(true); zoom.current?.showModal(); }}
        onTouchStart={event => { touch.current = event.touches[0].clientX; }}
        onTouchEnd={event => {
          if (touch.current === null || photos.length < 2) return;
          const delta = touch.current - event.changedTouches[0].clientX;
          if (Math.abs(delta) > 50) setIndex((index + Math.sign(delta) + photos.length) % photos.length);
          touch.current = null;
        }}>
        <ProductPhoto key={colour + index} product={product} colour={colour} index={index} sizes="(max-width: 780px) 100vw, 50vw" eager />
        {photos.length > 0 && <span className={s.zoomIcon} aria-hidden="true">+</span>}
      </button>
      {photos.length > 1 && <div className={s.thumbs}>
        {photos.map((photo, i) => <button key={photo.src} type="button" aria-label={`Show photo ${i + 1}`}
          aria-pressed={index === i} onClick={() => setIndex(i)}>
          <ProductPhoto product={product} colour={colour} index={i} sizes="60px" />
        </button>)}
      </div>}
      <dialog onClose={() => setEnlarged(false)} ref={zoom} className={s.zoom} aria-label={product.name}>
        <button type="button" className={s.dismiss} aria-label="Close enlarged photo" onClick={() => zoom.current?.close()}>×</button>
        {enlarged && <div className={s.inspect} tabIndex={0} role="region" aria-label="Scroll to inspect the fabric"
          ref={node => {
            if (node) {
              node.scrollLeft = (node.scrollWidth - node.clientWidth) / 2;
              node.scrollTop = (node.scrollHeight - node.clientHeight) / 4;
            }
          }}>
          <button type="button" aria-label="Return to product" onClick={() => zoom.current?.close()}>
            <ProductPhoto product={product} colour={colour} index={index} sizes="(max-width: 650px) 180vw, 1200px" eager />
          </button>
        </div>}
      </dialog>
    </div>
    <div className={s.info}>
      <p className={s.category}>{product.category}{product.isNew && " · New arrival"}</p>
      <h1>{product.name}</h1>
      <p className={s.price}>{money(price)}{mrp && <del>{money(mrp)}</del>}</p>
      <p className={s.description}>{product.subtitle}</p>
      {product.preview && <p className={s.preview}>Collection preview · Sample price</p>}
      <VariantPicker product={product} colour={colour} onColour={value => { setColour(value); setIndex(0); }} />
      <button type="button" className={s.wish} aria-pressed={saved} onClick={() => toggleFavourite(product.slug)}>
        {saved ? "Saved to wishlist" : "Save to wishlist"}
      </button>
      <div className={s.details}>
        <details><summary>Fit &amp; care</summary>
          {product.fabric && <p>Material · {product.fabric}</p>}
          {product.fit && <p>{product.fit}</p>}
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
  </>;
}
