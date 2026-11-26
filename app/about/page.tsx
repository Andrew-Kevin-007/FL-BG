import type { Metadata } from "next";
import Link from "next/link";
import Placeholder from "@/components/ui/Placeholder";
import styles from "./about.module.css";

export const metadata: Metadata = { title: "About" };

const VALUES = [
  { title: "Value one", text: "One or two sentences about what this value means in practice and how it shows up in the product." },
  { title: "Value two", text: "One or two sentences about what this value means in practice and how it shows up in the product." },
  { title: "Value three", text: "One or two sentences about what this value means in practice and how it shows up in the product." },
];
const STATS = [
  { value: "00", label: "Years in the making" },
  { value: "00K", label: "Customers served" },
  { value: "00", label: "Products designed" },
  { value: "00%", label: "A proof point worth stating" },
];
const STEPS = ["Design", "Source", "Make", "Deliver"];

export default function AboutPage() {
  return (
    <main tabIndex={-1} id="mainContent" className={styles.page}>
      <section className={`${styles.wrap} ${styles.hero}`}>
        <p className={styles.eyebrow}>About us</p>
        <h1 className={styles.headline}>A headline that says what you stand for.</h1>
        <p className={styles.lede}>A short paragraph that introduces the brand, who it is for and why it exists.</p>
        <Link href="/shop" className={styles.pill}>
          Shop now
        </Link>
      </section>

      <div className={styles.wrap}>
        <Placeholder className={styles.media} />
      </div>

      <section className={`${styles.wrap} ${styles.split}`}>
        <h2 className={styles.h2}>Our story</h2>
        <div className={styles.copy}>
          <p>Tell the origin story here: who started it, the problem they saw, and the first thing they made.</p>
          <p>Follow with what changed since then and where the brand is heading. Keep it human and specific.</p>
        </div>
      </section>

      <section className={`${styles.wrap} ${styles.values}`} aria-label="Our values">
        {VALUES.map((v, i) => (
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

      <section className={`${styles.wrap} ${styles.steps}`} aria-label="How it is made">
        {STEPS.map((s, i) => (
          <div className={styles.step} key={s}>
            <Placeholder />
            <h3>{s}</h3>
            <p>Step {i + 1}: a line about this part of the process.</p>
          </div>
        ))}
      </section>

      <section className={styles.cta}>
        <div className={styles.wrap}>
          <h2>Closing line that invites people in.</h2>
          <Link href="/shop" className={`${styles.pill} ${styles.pillLight}`}>
            Explore the collection
          </Link>
        </div>
      </section>
    </main>
  );
}
