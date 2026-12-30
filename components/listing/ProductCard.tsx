"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { toggleFavourite, useWishlist } from "@/lib/cart/selections";
import type { Colour, Product } from "@/lib/data/products";
import { preferredColour } from "@/lib/listing/filtering";
import { localizedProduct } from "@/lib/market";
import { useMarket } from "@/components/shop/MarketProvider";
import ProductPhoto from "@/components/product/ProductPhoto";
import VariantPicker from "@/components/product/VariantPicker";
import s from "./listing.module.css";

const HEART = "M16.794 3.75c1.324 0 2.568.516 3.504 1.451a4.96 4.96 0 010 7.008L12 20.508l-8.299-8.299a4.96 4.96 0 010-7.007A4.923 4.923 0 017.205 3.75c1.324 0 2.568.516 3.504 1.451l.76.76.531.531.53-.531.76-.76a4.926 4.926 0 013.504-1.451";

export default function ProductCard({ product, editorial = false, roomy = false, initialColour }: {
  product: Product; editorial?: boolean; roomy?: boolean; initialColour?: Colour;
}) {
  const { market, money } = useMarket();
  const { price, mrp } = localizedProduct(product, market);
  const saved = useWishlist().includes(product.slug);
  const [colour, setColour] = useState(() => initialColour ?? preferredColour(product));
  const soldOut = product.availableVariants?.length === 0;
  const [quick, setQuick] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => { if (quick) dialog.current?.showModal(); }, [quick]);
  const path = `/shop/product/${product.slug}` + (product.colours.length > 1 ? "?colour=" + encodeURIComponent(colour) : "");
  return (
    <article className={editorial ? `${s.card} ${s.editorial}` : s.card}>
      <Link href={path} className={s.productLink}>
        {editorial ? <span className={s.category}>{product.category}</span> : <div aria-hidden="true" className={s.photo}>
          <ProductPhoto product={product} colour={colour} sizes={roomy ? "(max-width: 650px) 100vw, (max-width: 900px) 50vw, 33vw" : "(max-width: 650px) 50vw, (max-width: 900px) 33vw, 25vw"} />
        </div>}
        <div className={s.caption}><h3>{product.name}</h3><p>{money(price)}{mrp && <del>{money(mrp)}</del>}</p></div>
        {editorial && <p className={s.description}>{product.subtitle}</p>}
      </Link>
      <button type="button" className={s.save} aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`} aria-pressed={saved}
        onClick={() => toggleFavourite(product.slug)}>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill={saved ? "currentColor" : "none"}>
          <path d={HEART} stroke="currentColor" strokeWidth="1.3" />
        </svg>
      </button>
      <div className={s.cardFoot}><span>{colour}{product.colours.length > 1 && ` +${product.colours.length - 1}`}</span>
        {soldOut ? <span>Sold out</span> :
          <button type="button" onClick={() => setQuick(true)} aria-haspopup="dialog" aria-label={`Quick shop ${product.name}`}>Quick shop</button>}
      </div>
      {quick && <dialog ref={dialog} className={s.dialog} aria-labelledby={titleId} onClose={() => setQuick(false)}>
        <div className={s.dialogHeader}><h2 id={titleId}>{product.name}</h2>
          <button type="button" aria-label="Close quick shop" onClick={() => dialog.current?.close()}>Close</button></div>
        <div className={s.quickSummary}>
          <div className={s.quickPhoto}><ProductPhoto product={product} colour={colour} sizes="160px" /></div>
          <div>
            <p className={s.quickPrice}>{money(price)}{mrp && <del>{money(mrp)}</del>}</p>
            {product.fabric && <p>{product.fabric}</p>}
            {product.preview && <p>Sample price</p>}
          </div>
        </div>
        <VariantPicker product={product} colour={colour} onColour={setColour} beforeOpenCart={() => dialog.current?.close()} />
        <Link href={path} className={s.fullDetails} onClick={() => dialog.current?.close()}>View full details</Link>
      </dialog>}
    </article>
  );
}
