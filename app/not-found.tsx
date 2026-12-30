import Link from "next/link";
import styles from "./recovery.module.css";

export default function NotFound() {
  return <main id="mainContent" className={styles.page}>
    <Link className={styles.brand} href="/">Blossom</Link>
    <h1>We couldn’t find that page.</h1>
    <p>The link may have changed, or the piece may have left the collection.</p>
    <Link className={styles.action} href="/shop/all">Explore the collection</Link>
    <Link href="/shop/help">Visit customer care</Link>
  </main>;
}
