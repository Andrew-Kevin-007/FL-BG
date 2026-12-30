"use client";

import Link from "next/link";
import styles from "./recovery.module.css";

export default function PageError({ reset }: { reset: () => void }) {
  return <main id="mainContent" className={styles.page}>
    <Link className={styles.brand} href="/">Blossom</Link>
    <h1>This page couldn’t load.</h1>
    <p>Try again in a moment.{process.env.NEXT_PUBLIC_BLOSSOM_CATALOGUE_ONLY !== "1" &&
      " If you’ve just paid, check your payment status before placing another order."}</p>
    <button type="button" className={styles.action} onClick={reset}>Try again</button>
    {process.env.NEXT_PUBLIC_BLOSSOM_CATALOGUE_ONLY !== "1" && <Link href="/shop/checkout/return">Check payment status</Link>}
    <Link href="/shop/help">Visit customer care</Link>
  </main>;
}
