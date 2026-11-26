import Placeholder from "@/components/ui/Placeholder";
import { PARTNERS } from "@/lib/content/site";
import s from "./sections.module.css";

/** Who we dress: one feature tile, then a 2x2 grid. */
export default function Offerings() {
  const [feature, ...rest] = PARTNERS.offerings;

  return (
    <section id="what-we-make" className={`${s.wrap} ${s.section}`} aria-labelledby="make-heading">
      <div className={s.head}>
        <div>
          <p className={s.eyebrow}>Who we dress</p>
          <h2 id="make-heading" className={s.h2}>
            One maker for everything your people wear.
          </h2>
        </div>
      </div>
      <div className={s.make}>
        <article className={`${s.tile} ${s.tileFeature}`}>
          <Placeholder />
          <h3>{feature.title}</h3>
          <p>{feature.text}</p>
        </article>
        <div className={s.makeGrid}>
          {rest.map((o) => (
            <article className={s.tile} key={o.slug}>
              <Placeholder />
              <h3>{o.title}</h3>
              <p>{o.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
