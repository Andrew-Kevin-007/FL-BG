import { signupOptions, unavailableSizes } from "@/lib/email/subscriptions";
import type { Product } from "@/lib/data/products";
import EmailSignupForm from "./EmailSignupForm";
import s from "./emailSignup.module.css";

export default function EmailSignup({ product }: { product?: Product }) {
  if (product && unavailableSizes(product).length === 0) return null;
  const options = signupOptions(product);
  if (!product) {
    return (
      <section className={s.mailing} aria-label="Mailing list">
        <h2>Join our mailing list</h2>
        <p>{options.length
          ? "Receive news of new pieces and seasonal collections from Blossom."
          : "New pieces and seasonal notes from Blossom. Sign-ups are currently closed."}</p>
        <EmailSignupForm options={options} />
      </section>
    );
  }
  return (
    <section className={s.signup} aria-label="Stock alerts">
      <h3>Back-in-stock alerts</h3>
      {options.length ? (
        <EmailSignupForm options={options} productName={product.name} />
      ) : (
        <div className={s.form}>
          <label className={s.field}>Email address<input type="email" disabled /></label>
          <p>Email alerts for unavailable sizes are currently closed.</p>
        </div>
      )}
    </section>
  );
}
