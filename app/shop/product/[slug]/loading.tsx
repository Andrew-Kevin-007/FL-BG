import s from "@/components/product/product.module.css";

export default function LoadingProduct() {
  return <main id="mainContent" tabIndex={-1} className={s.page}>
    <p className={s.crumbs} role="status">Opening the piece…</p>
    <div className={s.layout} aria-hidden="true"><div className={s.shot} /></div>
  </main>;
}
