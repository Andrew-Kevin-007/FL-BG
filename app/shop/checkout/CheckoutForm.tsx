"use client";

import ProductPhoto from "@/components/product/ProductPhoto";
import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { useCart, removeFromCart } from "@/lib/cart/selections";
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
  const active = useRef(false);
  const attempt = useRef({ key: "", fingerprint: "" });
  if (!cart.length)
    return (
      <div className={styles.empty}>
        <p>Your bag is empty.</p>
        <Link href="/shop/all">Explore the collection</Link>
      </div>
    );
  const pieces = cart.map((line) => {
    const p = products.find((product) => product.slug === line.slug);
    return { line, p: p ? localizedProduct(p, market) : undefined };
  });
  const subtotal = pieces.reduce(
    (total, { line, p }) => total + (p ? Math.round(p.price * 100) * line.qty : 0),
    0,
  );
  const available =
    market.country === "IN" &&
    shipping !== null &&
    pieces.every(({ line, p }) => p && !p.preview && isAvailable(p, line.colour, line.size));
  async function pay(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!available || active.current) return;
    active.current = true;
    setBusy(true);
    setError("");
    try {
      const delivery = Object.fromEntries(new FormData(event.currentTarget));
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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...order, attempt: attempt.current.key }),
      });
      const data = await response.json();
      if (response.status === 409 && data.expired === true) {
        attempt.current = { fingerprint: "", key: "" };
        try { sessionStorage.removeItem("blossom-payment-attempt"); } catch { /* Storage is optional. */ }
      }
      if (!response.ok) throw new Error(data.error ?? "Checkout is temporarily unavailable.");
      try {
        sessionStorage.setItem("blossom-paid-bag", JSON.stringify({ id: data.id, lines: cart }));
      } catch {
        /* The receipt remains available. */
      }
      window.location.assign(data.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Please try again.");
      setBusy(false);
      active.current = false;
    }
  }
  return (
    <div className={styles.grid}>
      <section aria-labelledby="order">
        <h2 id="order">Your order</h2>
        <ul className={styles.items}>
          {pieces.map(({ line, p }) => (
            <li key={[line.slug, line.size, line.colour].join("/")}>
              {p && <span className="bag-photo"><ProductPhoto product={p} colour={line.colour} sizes="60px" /></span>}
              <div>
                <strong>
                  {p ? <Link href={"/shop/product/" + p.slug}>{p.name}</Link> : "Unavailable piece"}
                </strong>
                <small>
                  {line.colour} · {line.size} · Qty {line.qty}
                </small>
                <button type="button" className={styles.remove} onClick={() => removeFromCart(line)}>
                  Remove
                </button>
              </div>
              <span>{p ? money(line.qty * p.price) : "—"}</span>
            </li>
          ))}
        </ul>
        <p className={styles.total}>
          <span>Subtotal</span>
          <span>{money(subtotal / 100)}</span>
        </p>
        {market.country === "IN" && shipping !== null && (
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
        <form onSubmit={pay} className={styles.form}>
          <h2>Delivery in India</h2>
          {fields.map(([name, label, complete, type, max]) => (
            <label key={name}>
              {label}
              <input
                required
                name={name}
                autoComplete={complete}
                type={type}
                maxLength={max}
                inputMode={name === "pincode" ? "numeric" : undefined}
                pattern={name === "pincode" ? "[1-9][0-9]{5}" : undefined}
              />
            </label>
          ))}
          <label className={styles.terms}>
            <input type="checkbox" required name="terms" />
            <span>
              I agree to the <Link href="/shop/help/terms">Terms of Use</Link> and have read the{" "}
              <Link href="/shop/help/privacy">Privacy Policy</Link>.
            </span>
          </label>
          <button className={styles.pay} disabled={busy}>
            {busy ? "Opening secure payment…" : "Continue to secure payment"}
          </button>
          <p>Payment is handled by Razorpay.</p>
          {error && (
            <div role="alert">
              <p>{error}</p>
              <Link href="/shop/checkout/return">Check payment status</Link>
            </div>
          )}
        </form>
      ) : (
        <section className={styles.notice}>
          <h2>Order availability</h2>
          <p>
            {market.country !== "IN"
              ? "Online checkout currently supports delivery in India."
              : shipping === null
                ? "Online orders are currently closed. Your selections are saved in this browser."
                : "One or more pieces are unavailable in the selected size or colour."}
          </p>
          <Link href="/contact">Contact Blossom</Link>
        </section>
      )}
    </div>
  );
}
