"use client";

import { useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { toggleFavourite, useWishlist } from "@/lib/cart/selections";
import ProductPhoto from "./ProductPhoto";
import { photosFor, type Product } from "@/lib/data/products";
import { preferredColour } from "@/lib/listing/filtering";
import { localizedProduct } from "@/lib/market";
import { useMarket } from "@/components/shop/MarketProvider";
import Arrow from "@/components/ui/Arrow";
import VariantPicker from "./VariantPicker";
import s from "./product.module.css";

function subscribeToColour(change: () => void) {
  window.addEventListener("popstate", change);
  window.addEventListener("blossom:colour", change);
  return () => {
    window.removeEventListener("popstate", change);
    window.removeEventListener("blossom:colour", change);
  };
}

const readColour = () => new URLSearchParams(window.location.search).get("colour");
const serverColour = () => null;

export default function ProductDetail({ product, children }: { product: Product; children?: ReactNode }) {
  const { market, money } = useMarket();
  const { price, mrp } = localizedProduct(product, market);
  const saved = useWishlist().includes(product.slug);
  const choice = useSyncExternalStore(subscribeToColour, readColour, serverColour);
  const colour = product.colours.find(candidate => candidate === choice) ?? preferredColour(product);
  const [index, setIndex] = useState(0);
  const [enlarged, setEnlarged] = useState(false);
  const zoom = useRef<HTMLDialogElement>(null);
  const touch = useRef<React.Touch | null>(null);
  const swiped = useRef(false);
  const photos = photosFor(product, colour);
  const adjacent = (step: number) => (index + step + photos.length) % photos.length;

  return <>
    <div className={s.gallery}>
      <button type="button" className={s.shot} aria-label="Enlarge garment" disabled={!photos.length}
        onClick={event => {
          if (swiped.current && event.detail) return;
          setEnlarged(true);
          zoom.current?.showModal();
        }}
        onPointerDown={() => { swiped.current = false; }}
        onKeyDown={event => {
          if (photos.length > 1 && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
            event.preventDefault();
            setIndex(adjacent(event.key === "ArrowLeft" ? -1 : 1));
          }
        }}
        onTouchStart={event => { touch.current = event.touches.length === 1 ? event.touches[0] : null; }}
        onTouchCancel={() => { touch.current = null; }}
        onTouchEnd={event => {
          if (touch.current === null || photos.length < 2) return;
          const delta = touch.current.clientX - event.changedTouches[0].clientX;
          const vertical = touch.current.clientY - event.changedTouches[0].clientY;
          if (Math.abs(delta) > 50 && Math.abs(delta) > Math.abs(vertical)) {
            swiped.current = true;
            setIndex(adjacent(Math.sign(delta)));
          }
          touch.current = null;
        }}>
        <ProductPhoto key={colour + index} product={product} colour={colour} index={index} sizes="(max-width: 780px) 100vw, 50vw" eager />
        {photos.length > 0 && <span className={s.zoomIcon} aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="1.4"><path d="M2 10h16M10 2v16" /></svg>
        </span>}
      </button>
      {photos.length > 1 && <div className={s.thumbs} role="group" aria-label="Product photos">
        {photos.map((photo, i) => <button key={photo.src} type="button" aria-label={`Show photo ${i + 1}`}
          aria-pressed={index === i} onClick={() => setIndex(i)}>
          <ProductPhoto product={product} colour={colour} index={i} sizes="60px" />
        </button>)}
        <span className={s.position} role="status">Photo {index + 1} of {photos.length}</span>
      </div>}
      <dialog onClose={() => setEnlarged(false)} ref={zoom} className={s.zoom} aria-label={product.name}>
        <button type="button" className={s.dismiss} aria-label="Close enlarged photo" onClick={() => zoom.current?.close()}>
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="1.4"><path d="m3 3 14 14M3 17 17 3" /></svg>
        </button>
        {enlarged && <div className={s.inspect} key={index} tabIndex={0} role="region" aria-label="Scroll to inspect the fabric"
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
        {photos.length > 1 && <div className={s.zoomNav}>
          <button type="button" aria-label="Previous photo" onClick={() => setIndex(adjacent(-1))}><Arrow /></button>
          <span role="status">{index + 1} / {photos.length}</span>
          <button type="button" aria-label="Next photo" onClick={() => setIndex(adjacent(1))}><Arrow /></button>
        </div>}
      </dialog>
    </div>
    <div className={s.info}>
      <p className={s.category}>{product.category}{product.isNew && " · New arrival"}</p>
      <h1>{product.name}</h1>
      <p className={s.price}>{money(price)}{mrp && <del>{money(mrp)}</del>}</p>
      <p className={s.description}>{product.subtitle}</p>
      {product.preview && <p className={s.preview}>Sample piece · Price and sizes for preview only</p>}
      <VariantPicker product={product} colour={colour} onColour={value => {
        const url = new URL(window.location.href);
        url.searchParams.set("colour", value);
        window.history.replaceState(null, "", url);
        window.dispatchEvent(new Event("blossom:colour"));
        setIndex(0);
      }} />
      <button type="button" className={s.wish} aria-pressed={saved} onClick={() => toggleFavourite(product.slug)}>
        {saved ? "Saved to wishlist" : "Save to wishlist"}
      </button>
      <div className={s.details}>
        <details><summary>{product.fit ? "Material & care" : "Fit & care"}</summary>
          {product.fabric && <p>Material · {product.fabric}</p>}
          {!product.fit && <p>Lay a similar garment flat and measure it from seam to seam.
            {!product.preview && <> <Link href="/contact">Ask us about the fit</Link> with those measurements to hand.</>}
          </p>}
          <p>Check the label inside the garment before washing or drying. <Link href="/journal#washing">Read our care notes</Link></p>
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
