import Link from "next/link";
import Placeholder from "@/components/ui/Placeholder";
import { HERO, STATS } from "@/lib/content/site";
import s from "./sections.module.css";

/** Opening: promise, two calls to action, wide photo, proof numbers. */
export default function Hero() {
  return (
    <>
      <section className={`${s.wrap} ${s.hero}`} aria-labelledby="hero-heading">
        <p className={s.eyebrow}>{HERO.eyebrow}</p>
        <h1 id="hero-heading" className={s.headline}>
          {HERO.headline}
        </h1>
        <div className={s.heroFoot}>
          <p className={s.heroLede}>{HERO.lede}</p>
          <div className={s.pills}>
            <Link href="/#book" className={s.pill}>
              Book a meeting
            </Link>
            <Link href="/shop" className={`${s.pill} ${s.pillGhost}`}>
              Shop online
            </Link>
          </div>
        </div>
      </section>

      <div className={s.wrap}>
        <Placeholder className={s.heroMedia} />
      </div>

      <section className={`${s.wrap} ${s.stats}`} aria-label="By the numbers">
        {STATS.map((st) => (
          <div className={s.stat} key={st.label}>
            <strong>{st.value}</strong>
            <span>{st.label}</span>
          </div>
        ))}
      </section>
    </>
  );
}
