import type { Metadata } from "next";
import Link from "next/link";
import { ABOUT } from "@/lib/content/site";
import styles from "./about.module.css";

export const metadata: Metadata = {
  title: "About",
  description: "Meet Blossom, the Tamil Nadu garment manufacturer behind institutional clothing, workwear and KEECAT shirts. Discover our founder, workrooms and tailoring school.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <main tabIndex={-1} id="mainContent" className={styles.page}>
      <section className={styles.opening} aria-labelledby="about-title">
        <h1 id="about-title" className="visually-hidden">About Blossom</h1>
        {/* Reserve the opening crop until the client supplies photography. */}
        <div className={styles.photo} aria-hidden="true" />
        <p className={styles.intro}>{ABOUT.intro}</p>
      </section>

      <section className={styles.work} id="craft" aria-label="What Blossom makes">
        <p className={styles.statement}>{ABOUT.work.lead}</p>
        <div className={styles.prose}>
          <p>{ABOUT.work.text}</p>
          <Link href="/partnerships" className={styles.link}>Explore partnerships</Link>
        </div>
      </section>

      <section className={styles.people} aria-label="Blossom’s tailoring school">
        <div className={styles.prose}>
          <p>{ABOUT.people.text}</p>
        </div>
        <div className={`${styles.photo} ${styles.workroom}`} aria-hidden="true" />
      </section>

      <section className={styles.close} aria-label="Shop or get in touch">
        <p>{ABOUT.label.text}</p>
        <nav aria-label="Continue exploring Blossom" className={styles.links}>
          <Link href="/shop" className={styles.link}>Explore KEECAT</Link>
          <Link href="/contact#book" className={styles.link}>Book a meeting</Link>
        </nav>
      </section>
    </main>
  );
}
