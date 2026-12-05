import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import ProductCard from "@/components/listing/ProductCard";
import { BRAND } from "@/lib/brand";
import { getCatalogProducts } from "@/lib/commerce/catalog";
import { HOME } from "@/lib/content/site";
import styles from "./home.module.css";

export const metadata: Metadata = {
  title: { absolute: "Blossom | Shirts, Sportswear & Uniforms" },
  description: BRAND.description,
  alternates: { canonical: "/" },
};

async function Wardrobe() {
  const catalogue = await getCatalogProducts();
  const arrivals = catalogue.filter((product) => product.isNew);
  const selected = [...arrivals, ...catalogue.filter((product) => !product.isNew)].slice(0, 4);
  const categories = [...new Set(catalogue.map((product) => product.category))].slice(0, 5);
  if (!selected.length) return <p className={styles.note}>The collection is being prepared.</p>;
  return <>
    <nav className={styles.edits} aria-label="Shop by category">
      {categories.map((category) => <Link key={category} href={{ pathname: "/shop/all", query: { category } }}>{category}</Link>)}
    </nav>
    {selected.some((product) => product.preview) && <p className={styles.note}>Collection preview · Sample styles and prices</p>}
    <div className={styles.products}>{selected.map((product) => <ProductCard key={product.slug} product={product} />)}</div>
  </>;
}

export default function Home() {
  const { hero, featured, story, partners, journal } = HOME;
  return (
    <main id="mainContent" tabIndex={-1} className={styles.page}>
      <section className={styles.opening} aria-labelledby="opening-title">
        <div className={styles.spread}>
          <h1 id="opening-title">{hero.headline}</h1>
          <div className={styles.intro}>
            <p>{hero.lede}</p>
            <Link href="/shop/all" className={styles.button}>Shop the collection</Link>
          </div>
        </div>
      </section>
      <section id="collection" className={styles.collection} aria-labelledby="collection-heading">
        <div className={styles.heading}><h2 id="collection-heading">{featured.headline}</h2><Link href="/shop/all" className={styles.link}>{featured.cta}</Link></div>
        <Suspense fallback={<p className={styles.note}>Opening the collection…</p>}><Wardrobe /></Suspense>
      </section>
      <div className={styles.chapters}>
        <section id="story" aria-labelledby="story-heading">
          <h2 id="story-heading">{story.headline}</h2>
          <p>{story.text}</p>
          <Link href="/our-story" className={styles.link}>{story.cta}</Link>
        </section>
        <section id="partnerships" aria-labelledby="partnerships-heading">
          <h2 id="partnerships-heading">{partners.headline}</h2>
          <p>{partners.text}</p>
          <Link href="/partnerships" className={styles.link}>{partners.cta}</Link>
        </section>
      </div>
      <section id="journal" className={styles.journal} aria-labelledby="journal-heading">
        <div><h2 id="journal-heading">{journal.headline}</h2><p>{journal.text}</p><Link href="/journal" className={styles.link}>{journal.cta}</Link></div>
        <ul>{journal.reading.map(({ label, href }) => <li key={href}><Link href={href}>{label}<span aria-hidden="true">↗</span></Link></li>)}</ul>
      </section>
    </main>
  );
}
