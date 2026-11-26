import type { Metadata } from "next";
import Link from "next/link";
import CtaBand from "@/components/site/sections/CtaBand";
import Founders from "@/components/site/sections/Founders";
import Process from "@/components/site/sections/Process";
import StatsRow from "@/components/site/sections/StatsRow";
import Placeholder from "@/components/ui/Placeholder";
import { BRAND } from "@/lib/brand";
import { ABOUT } from "@/lib/content/site";
import styles from "./about.module.css";

export const metadata: Metadata = {
  title: "About",
  description: `The story, founders and craft behind ${BRAND.name}, a clothing brand from ${BRAND.city}, ${BRAND.region}.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <main tabIndex={-1} id="mainContent" className={styles.page}>
      <section className={`${styles.wrap} ${styles.hero}`}>
        <p className={styles.eyebrow}>About {BRAND.name}</p>
        <h1 className={styles.headline}>{ABOUT.hero.headline}</h1>
        <p className={styles.lede}>{ABOUT.hero.lede}</p>
        <Link href="/shop" className={styles.pill}>
          Shop the collection
        </Link>
      </section>

      <div className={styles.wrap}>
        <Placeholder className={styles.media} />
      </div>

      <Founders />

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

      <StatsRow />

      <Process id="craft" eyebrow="Inside our unit" headline="Every piece passes through four hands." steps={ABOUT.craft} />

      <CtaBand headline="Dressing a school, team or organisation?" cta="Explore partnerships" href="/partnerships" />
    </main>
  );
}
