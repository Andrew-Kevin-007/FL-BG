import Link from "next/link";
import Placeholder from "@/components/ui/Placeholder";
import { HOME } from "@/lib/content/site";
import s from "./sections.module.css";

/** Home opening: the brand image first, then one statement and the two main doors. */
export default function Hero() {
  const { eyebrow, headline, lede } = HOME.hero;

  return (
    <section className={s.homeHero} aria-labelledby="hero-heading">
      <div className={s.wrap}>
        <Placeholder className={s.heroMedia} />
      </div>
      <div className={`${s.wrap} ${s.heroText}`}>
        <div>
          <p className={s.eyebrow}>{eyebrow}</p>
          <h1 id="hero-heading" className={s.headline}>
            {headline}
          </h1>
        </div>
        <div className={s.heroSide}>
          <p className={s.heroLede}>{lede}</p>
          <div className={s.pills}>
            <Link href="/shop" className={s.pill}>
              Shop the collection
            </Link>
            <Link href="/partnerships" className={`${s.pill} ${s.pillGhost}`}>
              Partner with us
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
