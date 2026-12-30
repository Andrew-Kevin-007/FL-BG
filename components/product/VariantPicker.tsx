"use client";

import { useId, useRef, useState } from "react";
import { useMarket } from "@/components/shop/MarketProvider";
import { addToCart, useCart } from "@/lib/cart/selections";
import { SWATCHES, type Colour, isAvailable, SIZES, type Product, type Size } from "@/lib/data/products";
import s from "./product.module.css";

export default function VariantPicker({ product, colour, onColour, beforeOpenCart }: { product: Product; colour: Colour; onColour: (value: Colour) => void; beforeOpenCart?: () => void }) {
  const { colourLabel } = useMarket();
  const id = useId();
  const [size, setSize] = useState<Size | null>(null);
  const [status, setStatus] = useState<"idle" | "size" | "added" | "full">("idle");
  const cart = useCart();
  const added = status === "added" && cart.some(line =>
    line.slug === product.slug && line.colour === colour && line.size === size);
  const sizeGroup = useRef<HTMLFieldSetElement>(null);
  const offeredSizes = product.preview ? SIZES : SIZES.filter((candidate) => product.sizes.includes(candidate));
  const anyAvailable = offeredSizes.some((candidate) => isAvailable(product, colour, candidate));
  function add() {
    if (!size || !isAvailable(product, colour, size)) {
      setStatus("size");
      sizeGroup.current?.querySelector<HTMLInputElement>("input:enabled")?.focus();
      return;
    }
    setStatus(addToCart({ slug: product.slug, size, colour, qty: 1 }) ? "added" : "full");
  }
  return (
    <div className={s.picker}>
      <fieldset>
        <legend>{colourLabel} <span>{colour}</span></legend>
        <div className={s.swatches}>{product.colours.map((candidate) => <label key={candidate}>
          <input type="radio" name={id + "-colour"} value={candidate} checked={candidate === colour} onChange={() => {
            onColour(candidate);
            if (size && !isAvailable(product, candidate, size)) setSize(null);
            setStatus("idle");
          }} /><span className={s.swatch} style={{ "--swatch": SWATCHES[candidate] } as React.CSSProperties} aria-hidden="true" />
          <span className="visually-hidden">{candidate}</span>
        </label>)}</div>
      </fieldset>
      <fieldset ref={sizeGroup}>
        <legend>Size{size && <span>{size}</span>}</legend>
        <div className={s.sizes}>{offeredSizes.map((candidate) => <label key={candidate}>
          <input type="radio" name={id + "-size"} checked={candidate === size} value={candidate}
            disabled={!isAvailable(product, colour, candidate)}
            onChange={() => { setSize(candidate); setStatus("idle"); }} />
          <span>{candidate}</span>
        </label>)}</div>
      </fieldset>
      <button className={s.add} type="button" disabled={!anyAvailable} onClick={() => {
        if (!added) return add();
        beforeOpenCart?.();
        window.dispatchEvent(new Event("blossom:open-cart"));
      }}>
        <span aria-live="polite">{!anyAvailable ? "Sold out in this colour" : added
          ? "Added · View cart" : "Add to cart"}</span>
      </button>
      {(status === "size" || status === "full") && <p className={s.feedback} role="status">
        {status === "size" ? "Choose a size to add this piece." : "Your cart has reached its limit for this selection."}
      </p>}
    </div>
  );
}
