import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { HOME } from "@/lib/content/site";
import styles from "./home.module.css";

export const metadata: Metadata = {
  title: { absolute: `${BRAND.name} | ${BRAND.tagline}` },
  description: BRAND.description,
  alternates: { canonical: "/" },
};

export default function Home() {
  const { hero, story, explore } = HOME;
  return (
    <main tabIndex={-1} id="mainContent" className={styles.page}>
      <section className={styles.opening} aria-labelledby="home-heading">
        <div className={styles.intro}>
          <h1 id="home-heading">{hero.headline}</h1>
          <p>{hero.lede}</p>
          <div className={styles.actions}>
            <Link href="/shop" className={styles.link}>Explore the shop</Link>
            <Link href="/partnerships" className={styles.link}>Work with Blossom</Link>
          </div>
        </div>
        {/* Empty crops reserved for photography from the client. */}
        <div className={styles.cover} aria-hidden="true" />
      </section>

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
