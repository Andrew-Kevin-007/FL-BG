"use client";

import ProductPhoto from "@/components/product/ProductPhoto";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { maxLineQuantity, totalUnits, MAX_ORDER_UNITS, sameVariant, type CartLine } from "@/lib/cart/cart";
import { useCart, addToCart, removeFromCart, setCartQuantity } from "@/lib/cart/selections";
import { useMarket } from "@/components/shop/MarketProvider";
import { isAvailable, type Product } from "@/lib/data/products";
import { localizedProduct } from "@/lib/market";
import styles from "./checkout.module.css";

const fields = [
  ["name", "Full name", "name", "text", 120],
  ["email", "Email", "email", "email", 254],
  ["phone", "Indian mobile number", "tel", "tel", 24],
  ["address", "Street address", "street-address", "text", 500],
  ["city", "City or town", "address-level2", "text", 90],
  ["state", "State or union territory", "address-level1", "text", 90],
  ["pincode", "PIN code", "postal-code", "text", 6],
] as const;

export default function CheckoutForm({
  products,
  shipping,
}: {
  products: Product[];
  shipping: number | null;
}) {
  const cart = useCart();
  const { market, money } = useMarket();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [removed, setRemoved] = useState<{ line: CartLine; name: string } | null>(null);
  const undoButton = useRef<HTMLButtonElement>(null);
  const active = useRef(false);
  const attempt = useRef({ key: "", fingerprint: "" });
  useEffect(() => {
    if (removed) undoButton.current?.focus();
  }, [removed]);
  // Browsers can restore the busy form from back/forward cache after hosted checkout.
  useEffect(() => {
    function restore(event: PageTransitionEvent) {
      if (!event.persisted) return;
      active.current = false;
      setBusy(false);
      setError("If you completed payment, check your order status before trying again.");
    }
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, []);
  const count = totalUnits(cart);
  const undo = removed && !cart.some(item => sameVariant(item, removed.line)) && (
    <div className={styles.undo} role="status">
      <span>Removed {removed.name} · {removed.line.colour} · {removed.line.size}{removed.line.qty > 1 && ` × ${removed.line.qty}`}</span>
      {count + removed.line.qty <= MAX_ORDER_UNITS ?
        <button type="button" ref={undoButton} className={styles.remove} disabled={busy} onClick={() => {
          if (addToCart(removed.line)) {
            setRemoved(null);
            setError("");
          }
        }}>Undo</button> : <span>Cart limit reached</span>}
    </div>
  );
  if (!cart.length)
    return (
      <div className={styles.empty}>
        <p>Your cart is empty.</p>
        {undo}
        <Link href="/shop/all">Explore the collection</Link>
      </div>
    );
  const pieces = cart.map((line) => {
    const p = products.find((product) => product.slug === line.slug);
    return {
      line,
      p: p ? localizedProduct(p, market) : undefined,
      inStock: !!p && isAvailable(p, line.colour, line.size),
    };
  });
  const subtotal = pieces.reduce(
    (total, { line, p }) => total + (p ? Math.round(p.price * 100) * line.qty : 0),
    0,
  );
  const preview = pieces.some(({ p }) => p?.preview);
  const available =
    market.country === "IN" &&
    shipping !== null &&
    !preview &&
    pieces.every(({ inStock }) => inStock);
  async function pay(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!available || active.current) return;
    const form = event.currentTarget;
    const phone = form.elements.namedItem("phone") as HTMLInputElement;
    if (!/^(?:\+91)?[6-9]\d{9}$/.test(phone.value.replace(/[\s()-]/g, ""))) {
      phone.setCustomValidity("Enter a 10-digit Indian mobile number, with or without +91.");
      phone.reportValidity();
      return;
    }
    active.current = true;
    setBusy(true);
    setError("");
    try {
      const delivery = Object.fromEntries(new FormData(form));
      delete delivery.terms;
      const order = {
        country: market.country,
        currency: market.currency,
        delivery,
        expectedTotal: subtotal + (shipping ?? 0),
        lines: cart,
        terms: true,
      };
      const bytes = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(JSON.stringify(order)),
      );
      const fingerprint = Array.from(new Uint8Array(bytes), (x) => x.toString(16).padStart(2, "0")).join(
        "",
      );
      try {
        const saved = JSON.parse(sessionStorage.getItem("blossom-payment-attempt") ?? "null");
        if (saved?.fingerprint === fingerprint && typeof saved.key === "string") attempt.current = saved;
      } catch {
        /* The in-tab ref also covers restricted storage. */
      }
      if (attempt.current.fingerprint !== fingerprint)
        attempt.current = { fingerprint, key: crypto.randomUUID() };
      try {
        sessionStorage.setItem("blossom-payment-attempt", JSON.stringify(attempt.current));
      } catch {
        /* Optional retry retention across reloads. */
      }
      const response = await fetch("/api/checkout", {
        method: "POST",
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(30_000),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...order, attempt: attempt.current.key }),
      });
      const data = await response.json().catch(() => null);
      if (!data) throw new Error("invalid-response");
      if (response.status === 409 && data.expired === true) {
        attempt.current = { fingerprint: "", key: "" };
        try { sessionStorage.removeItem("blossom-payment-attempt"); } catch { /* Storage is optional. */ }
      }
      if (!response.ok) {
        setError(typeof data.error === "string" ? data.error : "Checkout is temporarily unavailable.");
        if (response.status === 422) (form.elements.namedItem("pincode") as HTMLInputElement).focus();
        setBusy(false);
        active.current = false;
        return;
      }
      if (typeof data.id !== "string" || typeof data.url !== "string") throw new Error("invalid-response");
      const destination = new URL(data.url, window.location.origin);
      if (data.url !== "/shop/checkout/return" &&
          (destination.origin !== "https://rzp.io" || destination.username || destination.password))
        throw new Error("invalid-redirect");
      try {
        sessionStorage.setItem("blossom-paid-bag", JSON.stringify({ id: data.id, lines: cart }));
      } catch {
        /* The receipt remains available. */
      }
      window.location.assign(destination.href);
    } catch {
      setError("We couldn’t confirm your checkout. Check the payment status before you try again.");
      setBusy(false);
      active.current = false;
    }
  }
  return (
    <div className={styles.grid}>
      <section aria-labelledby="order">
        <h2 id="order">{preview ? "Your selection" : "Your order"} <span className={styles.count} aria-live="polite">{count} {count === 1 ? "piece" : "pieces"}</span></h2>
        <ul className={styles.items}>
          {pieces.map(({ line, p, inStock }) => (
            <li key={[line.slug, line.size, line.colour].join("/")}>
              {p && <span className="bag-photo"><ProductPhoto product={p} colour={line.colour} sizes="60px" /></span>}
              <div>
                <strong>
                  {p ? <Link href={"/shop/product/" + p.slug + (p.colours.length > 1 ? "?colour=" + encodeURIComponent(line.colour) : "")}>{p.name}</Link> : "Unavailable piece"}
                </strong>
                <small>
                  {line.colour} · {line.size}{!inStock && " · Unavailable"}
                </small>
                <div className={styles.controls}>
                  {inStock && <label>Qty <select value={line.qty} disabled={busy}
                    aria-label={`Quantity for ${p?.name}, ${line.colour}, ${line.size}`}
                    onChange={event => { setError(""); setCartQuantity(line, Number(event.target.value)); }}>
                    {Array.from({ length: maxLineQuantity(cart, line) }, (_, i) => <option key={i + 1}>{i + 1}</option>)}
                  </select></label>}
                  <button type="button" className={styles.remove} disabled={busy}
                    aria-label={`Remove ${p?.name ?? "unavailable piece"}, ${line.colour}, ${line.size}`}
                    onClick={() => {
                      setError("");
                      setRemoved(p && inStock ? { line, name: p.name } : null);
                      removeFromCart(line);
                    }}>Remove</button>
                </div>
              </div>
              <span>{p ? money(line.qty * p.price) : "—"}</span>
            </li>
          ))}
        </ul>
        {undo}
        {count >= MAX_ORDER_UNITS && <p>Online orders are limited to {MAX_ORDER_UNITS} pieces. <Link href="/partnerships">Enquire about larger orders</Link></p>}
        <p className={styles.total} aria-live="polite">
          <span>Subtotal</span>
          <span>{money(subtotal / 100)}</span>
        </p>
        {available && (
          <>
            <p className={styles.total}>
              <span>Delivery</span>
              <span>{money(shipping / 100)}</span>
            </p>
            <p className={styles.total}>
              <strong>Total</strong>
              <strong>{money((subtotal + shipping) / 100)}</strong>
            </p>
          </>
        )}
        <Link href="/shop/all">Continue shopping</Link>
      </section>
      {available ? (
        <form onSubmit={pay} className={styles.form} aria-busy={busy}>
          <h2>Delivery in India</h2>
          {fields.map(([name, label, complete, type, max]) => (
            <label key={name}>
              {label}
              <input
                required
                readOnly={busy}
                name={name}
                autoComplete={complete}
                type={type}
                maxLength={max}
                inputMode={name === "pincode" ? "numeric" : undefined}
                pattern={name === "pincode" ? "[1-9][0-9]{5}" : undefined}
                title={name === "pincode" ? "Enter the six-digit delivery PIN code." : undefined}
                onInput={event => event.currentTarget.setCustomValidity("")}
              />
            </label>
          ))}
          <label className={styles.terms}>
            <input type="checkbox" required name="terms" disabled={busy} />
            <span>
              I agree to the <Link href="/shop/help/terms">Terms of Use</Link> and have read the{" "}
              <Link href="/shop/help/privacy">Privacy Policy</Link>.
            </span>
          </label>
          <button className={styles.pay} disabled={busy}>
            {busy ? "Opening payment…" : `Continue to payment · ${money((subtotal + shipping) / 100)}`}
          </button>
          <p>Choose your payment method on Razorpay.</p>
          {error && (
            <div role="alert">
              <p>{error}</p>
              <Link href="/shop/checkout/return">Check payment status</Link>
            </div>
          )}
        </form>
      ) : (
        <section className={styles.notice}>
          <h2>{preview ? "Collection preview" : "Order availability"}</h2>
          <p>
            {market.country !== "IN"
              ? "Online checkout currently supports delivery in India."
              : preview
                ? "Orders are closed while we prepare the collection. The pieces and prices shown here are samples."
                : shipping === null
                  ? "Online orders are currently closed. You can keep browsing the collection."
                  : "Remove the unavailable pieces or choose a different size or colour to continue."}
          </p>
          {preview ? (pieces.some(({ p }) => p?.category === "Shirts")
            ? <Link href="/journal#material-care">How to measure a shirt</Link>
            : <Link href="/journal#washing">Read the care guide</Link>) :
            <Link href="/contact">Contact Blossom</Link>}
        </section>
      )}
    </div>
  );
}
