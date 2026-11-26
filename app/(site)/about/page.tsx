import type { Metadata } from "next";
import Link from "next/link";
import Placeholder from "@/components/ui/Placeholder";
import { BRAND } from "@/lib/brand";
import { ABOUT, STATS, STEPS } from "@/lib/content/site";
import styles from "./about.module.css";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <main tabIndex={-1} id="mainContent" className={styles.page}>
      <section className={`${styles.wrap} ${styles.hero}`}>
        <p className={styles.eyebrow}>About {BRAND.name}</p>
        <h1 className={styles.headline}>{ABOUT.headline}</h1>
        <p className={styles.lede}>{ABOUT.lede}</p>
        <Link href="/#book" className={styles.pill}>
          Book a meeting
        </Link>
      </section>

      <div className={styles.wrap}>
        <Placeholder className={styles.media} />
      </div>

      <section className={`${styles.wrap} ${styles.split}`}>
        <h2 className={styles.h2}>Our story</h2>
        <div className={styles.copy}>
          {ABOUT.story.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </section>

      <section className={`${styles.wrap} ${styles.values}`} aria-label="What we stand for">
        {ABOUT.values.map((v, i) => (
          <div className={styles.value} key={v.title}>
            <span className={styles.num}>0{i + 1}</span>
            <h3 className={styles.h3}>{v.title}</h3>
            <p>{v.text}</p>
          </div>
        ))}
      </section>

      <section className={`${styles.wrap} ${styles.stats}`} aria-label="By the numbers">
        {STATS.map((s) => (
          <div className={styles.stat} key={s.label}>
            <strong>{s.value}</strong>
            <span>{s.label}</span>
          </div>
        ))}
      </section>

      <section className={`${styles.wrap} ${styles.steps}`} aria-label="Inside our unit">
        {STEPS.map((s) => (
          <div className={styles.step} key={s.title}>
            <Placeholder />
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </div>
        ))}
      </section>

      <section className={styles.cta}>
        <div className={styles.wrap}>
          <h2>Your next uniform order starts with one conversation.</h2>
          <Link href="/#book" className={`${styles.pill} ${styles.pillLight}`}>
            Book a meeting
          </Link>
        </div>
      </section>
    </main>
  );
}
