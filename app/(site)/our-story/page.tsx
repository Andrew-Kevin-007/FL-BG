import type { Metadata } from "next";
import Link from "next/link";
import { ABOUT } from "@/lib/content/site";
import styles from "./story.module.css";

export const metadata: Metadata = {
  title: "Our Story",
  description: "From Dindigul workrooms to an international ambition. Discover Blossom’s workwear, sportswear and KEECAT shirts, and the people who make them.",
  alternates: { canonical: "/our-story" },
};

export default function OurStoryPage() {
  return (
    <main tabIndex={-1} id="mainContent" className={styles.page}>
      <section className={styles.opening} aria-labelledby="story-title">
        <h1 id="story-title" className="visually-hidden">Our Story</h1>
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
