import styles from "@/components/product/product.module.css";

export default function LoadingProduct() {
  return (
    <main id="mainContent" tabIndex={-1} className={styles.page}>
      <p className={styles.crumbs} role="status">Loading product…</p>
      <div className={styles.layout} aria-hidden="true">
        <div className={styles.gallery}>
          <div className={`${styles.shot} ${styles.shotWide}`} />
        </div>
      </div>
    </main>
  );
}
