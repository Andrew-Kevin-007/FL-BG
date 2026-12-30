import type { Metadata } from "next";
import Receipt from "./Receipt";
import styles from "../checkout.module.css";
export const metadata: Metadata = {
  title: "Payment status",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export default function ReturnPage() {
  return (
    <main id="mainContent" tabIndex={-1} className={styles.page}>
      <h1>Payment status</h1>
      <Receipt />
    </main>
  );
}
