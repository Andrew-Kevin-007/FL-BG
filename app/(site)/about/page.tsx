import type { Metadata } from "next";
import Link from "next/link";
import CtaBand from "@/components/site/sections/CtaBand";
import Founders from "@/components/site/sections/Founders";
import Process from "@/components/site/sections/Process";
import StatsRow from "@/components/site/sections/StatsRow";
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
      <section className={`${styles.wrap} ${styles.split} ${styles.hero}`}>
        <div>
          <p className={styles.eyebrow}>Dindigul, Tamil Nadu</p>
          <h1 className={styles.headline}>{ABOUT.hero.headline}</h1>
        </div>
        <p className={styles.lede}>{ABOUT.hero.lede}</p>
      </section>

      <Founders />

      <section className={`${styles.wrap} ${styles.split}`}>
        <h2 className={styles.h2}>Our work today</h2>
        <div className={styles.copy}>
          {ABOUT.story.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </section>

      <StatsRow stats={ABOUT.stats} />

      <Process id="craft" eyebrow="Our range" headline="What we make and supply." steps={ABOUT.craft} />

      <section className={`${styles.wrap} ${styles.split} ${styles.chapter}`}>
        <h2 className={styles.h2}>{ABOUT.people.title}</h2>
        <div className={styles.copy}>
          {ABOUT.people.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
      </section>

      <section className={`${styles.wrap} ${styles.split} ${styles.chapter}`}>
        <h2 className={styles.h2}>{ABOUT.label.title}</h2>
        <div className={styles.copy}>
          <p>{ABOUT.label.text}</p>
          <Link href="/shop" className={styles.shopLink}>Explore KEECAT</Link>
        </div>
      </section>

      <CtaBand headline="Work with Blossom" description={ABOUT.invitation} cta="Schedule a meeting" href="/contact#book" />
    </main>
  );
}
