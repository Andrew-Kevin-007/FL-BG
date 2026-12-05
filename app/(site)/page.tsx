import type { Metadata } from "next";
import Link from "next/link";
import MarketPrice from "@/components/shop/MarketPrice";
import { BRAND } from "@/lib/brand";
import { HOME } from "@/lib/content/site";
import { getNewProducts, PRODUCTS } from "@/lib/data/products";
import styles from "./home.module.css";

export const metadata: Metadata = {
  title: { absolute: `${BRAND.name} | ${BRAND.tagline}` },
  description: BRAND.description,
  alternates: { canonical: "/" },
};

const shortcuts = [
  { label: "Shop all", href: "/shop/all" },
  { label: "Partnerships", href: "/partnerships" },
  { label: "Our Story", href: "/our-story" },
  { label: "Journal", href: "/journal" },
  { label: "Contact", href: "/contact" },
];

export default function Home() {
  const { story, explore } = HOME;
  const featured = getNewProducts(3);
  const openingProducts = featured.length ? featured : PRODUCTS.slice(0, 3);
  return (
    <main tabIndex={-1} id="mainContent" className={styles.page}>
      <section className={styles.opening} aria-labelledby="home-heading">
        <div className={styles.openingHeader}>
          <h1 id="home-heading">Featured pieces</h1>
          <Link href="/shop/all" className={styles.link}>Browse the collection</Link>
        </div>
        <div className={styles.showcase}>
          {openingProducts.map((product) => (
            <Link key={product.slug} href={`/shop/product/${product.slug}`} className={styles.banner}>
              {/* Reserve the crop until the client supplies this product's photography. */}
              <div className={styles.bannerMedia} aria-hidden="true" />
              <div className={styles.bannerCaption}>
                <h2>{product.name}</h2>
                <p><MarketPrice product={product} /></p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <nav aria-label="Explore Blossom" className={styles.shortcuts}>
        {shortcuts.map(({ label, href }) => (
          <Link key={href} href={href} className={styles.link}>{label}</Link>
        ))}
      </nav>

      <section className={styles.story} aria-labelledby="story-heading">
        <h2 id="story-heading">{story.headline}</h2>
        <div>
          <p>{story.text}</p>
          <Link href="/our-story" className={styles.link}>{story.cta}</Link>
        </div>
      </section>

      <section className={styles.explore} aria-label="The shop and partnerships">
        {explore.map(({ title, text, href, cta }) => (
          <article key={href} className={styles.feature}>
            <div className={styles.photo} aria-hidden="true" />
            <h2>{title}</h2>
            <p>{text}</p>
            <Link href={href} className={styles.link}>{cta}</Link>
          </article>
        ))}
      </section>
    </main>
  );
}
