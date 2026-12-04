import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductCard from "@/components/listing/ProductCard";
import ProductDetail from "@/components/product/ProductDetail";
import EmailSignup from "@/components/shop/EmailSignup";
import styles from "@/components/product/product.module.css";
import Placeholder from "@/components/ui/Placeholder";
import { getProduct, PRODUCTS } from "@/lib/data/products";

const RELATED_COUNT = 4;
const GALLERY = ["wide", "", "", "", ""] as const;

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const product = getProduct((await params).slug);
  if (!product) return { title: "Product" };
  return {
    title: product.name,
    description: `${product.name}: ${product.subtitle}. Available online from Blossom.`,
    alternates: { canonical: `/shop/product/${product.slug}` },
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const product = getProduct((await params).slug);
  if (!product) notFound();

  const related = PRODUCTS.filter((p) => p.slug !== product.slug && p.category === product.category).slice(0, RELATED_COUNT);

  return (
    <main tabIndex={-1} id="mainContent" className={styles.page}>
      <nav className={styles.crumbs} aria-label="Breadcrumb">
        <Link href="/shop">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href="/shop/all">Shop</Link>
        <span aria-hidden="true">/</span>
        <span>{product.name}</span>
      </nav>

      <div className={styles.layout}>
        <div className={styles.gallery}>
          {GALLERY.map((kind, i) => (
            <Placeholder key={i} className={`${styles.shot}${kind === "wide" ? ` ${styles.shotWide}` : ""}`} />
          ))}
        </div>
        <ProductDetail product={product}><EmailSignup product={product} /></ProductDetail>
      </div>

      {related.length > 0 && (
        <section className={styles.related} aria-label="You might also like">
          <h2>You might also like</h2>
          <div className={styles.relatedGrid}>
            {related.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
