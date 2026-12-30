import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { getCatalogProducts, catalogConfigured } from "@/lib/commerce/catalog";
import { paymentConfig } from "@/lib/commerce/payments";
import CheckoutForm from "./CheckoutForm";
import styles from "./checkout.module.css";

export const metadata: Metadata = { title: "Checkout", robots: { index: false, follow: false } };
async function Bag() {
  await connection();
  const products = await getCatalogProducts();
  let shipping: number | null = null;
  try {
    if (catalogConfigured()) shipping = paymentConfig().shipping;
  } catch {
    /* Configuration awaits the merchant. */
  }
  return <CheckoutForm products={products} shipping={shipping} />;
}
export default function CheckoutPage() {
  return (
    <main id="mainContent" tabIndex={-1} className={styles.page}>
      <h1>Checkout</h1>
      <Suspense fallback={<p>Opening your cart…</p>}>
        <Bag />
      </Suspense>
    </main>
  );
}
