import CheckoutForm from "./CheckoutForm";
import styles from "./checkout.module.css";
import { PRODUCTS } from "@/lib/data/products";

export const metadata = { title: "Your cart", robots: { index: false, follow: false } };

export default function ReviewCart() {
  return <main id="mainContent" tabIndex={-1} className={styles.page}>
    <h1>Your cart</h1>
    <CheckoutForm products={PRODUCTS} shipping={null} />
  </main>;
}
