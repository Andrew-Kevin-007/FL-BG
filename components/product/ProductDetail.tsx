"use client";

import { useState } from "react";
import { discountPercent, formatPrice, SIZES, type Colour, type Product } from "@/lib/data/products";
import styles from "./product.module.css";

const SWATCH: Record<Colour, string> = { White: "#FFFFFF", Black: "#000000", Grey: "#808080" };
const DETAILS = ["Description", "Delivery & returns", "Reviews"];

/** Colour, size, add-to-bag and favourite controls. Front-end state only. */
export default function ProductDetail({ product }: { product: Product }) {
  const [colour, setColour] = useState<Colour>(product.colours[0]);
  const [size, setSize] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [added, setAdded] = useState(false);
  const [saved, setSaved] = useState(false);

  const addToBag = () => {
    if (!size) {
      setError(true);
      setAdded(false);
      return;
    }
    setError(false);
    setAdded(true);
  };

  return (
    <div className={styles.info}>
      {product.isNew && <p className={styles.tag}>New</p>}
      <h1 className={styles.title}>{product.name}</h1>
      <p className={styles.sub}>{product.subtitle}</p>
      <p className={styles.price}>
        <span>₹{formatPrice(product.price)}</span>
        {product.mrp && (
          <>
            <span className={styles.mrp}>₹{formatPrice(product.mrp)}</span>
            <span className={styles.off}>{discountPercent(product)}% off</span>
          </>
        )}
      </p>

      <div className={styles.label}>
        <span>Colour: {colour}</span>
      </div>
      <div className={styles.swatches} role="radiogroup" aria-label="Colour">
        {product.colours.map((c) => (
          <button
            key={c}
            type="button"
            role="radio"
            aria-checked={colour === c}
            aria-label={c}
            title={c}
            className={`${styles.swatch}${colour === c ? ` ${styles.swatchOn}` : ""}`}
            style={{ background: SWATCH[c] }}
            onClick={() => setColour(c)}
          />
        ))}
      </div>

      <div className={error ? styles.sizeError : undefined}>
        <div className={styles.label}>
          <span>Select size</span>
          <button type="button">Size guide</button>
        </div>
        <div className={styles.sizes} role="radiogroup" aria-label="Size">
          {SIZES.map((s) => {
            const available = product.sizes.includes(s);
            return (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={size === s}
                disabled={!available}
                className={`${styles.size}${size === s ? ` ${styles.sizeOn}` : ""}`}
                onClick={() => (setSize(s), setError(false), setAdded(false))}
              >
                {s}
              </button>
            );
          })}
        </div>
        {error && <span className={styles.error}>Please select a size.</span>}
      </div>

      <div className={styles.actions}>
        <button type="button" className={styles.primary} onClick={addToBag}>
          {added ? "Added to bag" : "Add to bag"}
        </button>
        <button type="button" className={styles.secondary} aria-pressed={saved} onClick={() => setSaved((v) => !v)}>
          {saved ? "Saved to favourites" : "Favourite"}
        </button>
        {added && (
          <p className={styles.confirm} role="status">
            Size {size} added to your bag.
          </p>
        )}
      </div>

      <div className={styles.details}>
        {DETAILS.map((d, i) => (
          <details key={d} open={i === 0}>
            <summary>{d}</summary>
            <p>Replace with {d.toLowerCase()} copy: concise, scannable and specific to this product.</p>
          </details>
        ))}
      </div>
    </div>
  );
}
