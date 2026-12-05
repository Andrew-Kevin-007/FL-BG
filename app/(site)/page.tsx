import type { Metadata } from "next";
import Link from "next/link";
import MarketPrice from "@/components/shop/MarketPrice";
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
  const { hero, story, partners, journal } = HOME;

  return (
    <main tabIndex={-1} id="mainContent" className={styles.editorial}>
      <section className={styles.hero} aria-labelledby="hero-heading">
        <div className={styles.heroCopy}>
          <h1 id="hero-heading">{hero.headline}</h1>
          <p>{hero.lede}</p>
          <div className={styles.heroActions}>
            <Link href="/shop/all" className={styles.primary}>Shop the collection</Link>
            <Link href="/partnerships" className={styles.link}>Work with Blossom</Link>
          </div>
        </div>
        {/* Crops are reserved for photographs supplied by Blossom. */}
        <div className={styles.heroPhoto} aria-hidden="true" />
      </section>

      <nav aria-label="On this page" className={styles.pageLinks}>
        {products.length > 0 && <a href="#collection" className={styles.link}>The collection</a>}
        <a href="#story" className={styles.link}>Our Story</a>
        <a href="#partnerships" className={styles.link}>Partnerships</a>
        <a href="#journal" className={styles.link}>Journal</a>
      </nav>

      {products.length > 0 && (
        <section id="collection" className={styles.collection} aria-labelledby="collection-heading">
          <div className={styles.collectionHeader}>
            <h2 id="collection-heading">New in the collection</h2>
            <Link href="/shop/all" className={styles.link}>Shop all</Link>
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

      <section id="story" className={styles.feature} aria-labelledby="home-story-heading">
        <div className={styles.storyPhoto} aria-hidden="true" />
        <div className={styles.copy}>
          <h2 id="home-story-heading">{story.headline}</h2>
          <p>{story.text}</p>
          <Link href="/our-story" className={styles.link}>{story.cta}</Link>
        </div>
      </section>

      <section id="partnerships" className={`${styles.feature} ${styles.partnership}`} aria-labelledby="home-partners-heading">
        <div className={styles.partnerPhoto} aria-hidden="true" />
        <div className={styles.copy}>
          <h2 id="home-partners-heading">{partners.headline}</h2>
          <p>{partners.text}</p>
          <Link href="/partnerships" className={styles.link}>{partners.cta}</Link>
        </div>
      </section>

      <section id="journal" className={styles.journal} aria-labelledby="home-journal-heading">
        <div>
          <h2 id="home-journal-heading">{journal.headline}</h2>
          <p>{journal.text}</p>
          <Link href="/journal" className={styles.link}>{journal.cta}</Link>
        </div>
        <ul className={styles.readingList}>
          {journal.reading.map(({ label, href }) => (
            <li key={href}><Link href={href} className={styles.link}>{label}</Link></li>
          ))}
        </ul>
      </section>
    </main>
  );
}
