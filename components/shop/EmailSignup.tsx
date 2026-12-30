import { signupOptions, unavailableSizes } from "@/lib/email/subscriptions";
import type { Product } from "@/lib/data/products";
import EmailSignupForm from "./EmailSignupForm";
import s from "./emailSignup.module.css";

export default function EmailSignup({ product }: { product?: Product }) {
  if (product && unavailableSizes(product).length === 0) return null;
  const options = signupOptions(product);
  if (!options.length) return null;
  if (!product) {
    return (
      <section className={s.mailing} aria-label="Mailing list">
        <h2>Join our mailing list</h2>
        <p>Receive news of new pieces and seasonal collections from Blossom.</p>
        <EmailSignupForm options={options} />
      </section>
    );
  }
  return (
    <section className={s.signup} aria-label="Stock alerts">
      <h3>Back-in-stock alerts</h3>
      <EmailSignupForm options={options} productName={product.name} />
    </section>
  );
}
