import type { Metadata } from "next";
import Link from "next/link";
import MarketPrice from "@/components/shop/MarketPrice";
import Hero from "@/components/site/sections/Hero";
import { BRAND } from "@/lib/brand";
import { HOME } from "@/lib/content/site";
import { getNewProducts } from "@/lib/data/products";
import styles from "./home.module.css";

export const metadata: Metadata = {
  title: { absolute: `${BRAND.name} | ${BRAND.tagline}` },
  description: BRAND.description,
  alternates: { canonical: "/" },
};

export default function Home() {
  const products = getNewProducts(4);
  const { story, partners, journal } = HOME;

  return (
    <main tabIndex={-1} id="mainContent" className="site-main">
      <Hero />
      <div className={styles.editorial}>
        {products.length > 0 && (
          <section className={styles.collection} aria-labelledby="collection-heading">
            <div className={styles.collectionHeader}>
              <h2 id="collection-heading">From the collection</h2>
              <Link href="/shop/all" className={styles.link}>Browse the collection</Link>
            </div>
            <div className={styles.products}>
              {products.map((product) => (
                <Link key={product.slug} href={`/shop/product/${product.slug}`} className={styles.product}>
                  <div className={styles.productPhoto} aria-hidden="true" />
                  <div className={styles.productCaption}>
                    <h3>{product.name}</h3>
                    <p><MarketPrice product={product} /></p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className={styles.feature} aria-labelledby="home-story-heading">
          {/* Reserve these crops for the client's photography. */}
          <div className={styles.storyPhoto} aria-hidden="true" />
          <div className={styles.copy}>
            <h2 id="home-story-heading">{story.headline}</h2>
            <p>{story.text}</p>
            <Link href="/our-story" className={styles.link}>{story.cta}</Link>
          </div>
        </section>

        <section className={`${styles.feature} ${styles.partnership}`} aria-labelledby="home-partners-heading">
          <div className={styles.partnerPhoto} aria-hidden="true" />
          <div className={styles.copy}>
            <h2 id="home-partners-heading">{partners.headline}</h2>
            <p>{partners.text}</p>
            <Link href="/partnerships" className={styles.link}>{partners.cta}</Link>
          </div>
        </section>

        <section className={styles.journal} aria-labelledby="home-journal-heading">
          <h2 id="home-journal-heading">{journal.headline}</h2>
          <p>{journal.text}</p>
          <Link href="/journal" className={styles.link}>{journal.cta}</Link>
        </section>
      </div>
    </main>
  );
}
