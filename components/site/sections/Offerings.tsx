import Link from "next/link";
import Placeholder from "@/components/ui/Placeholder";
import { OFFERINGS } from "@/lib/content/site";
import s from "./sections.module.css";

/** What we make: the first offering as a feature tile, the rest in a 2x2 grid. */
export default function Offerings() {
  const [feature, ...rest] = OFFERINGS;

  return (
    <section id="make" className={`${s.wrap} ${s.section}`} aria-labelledby="make-heading">
      <div className={s.head}>
        <div>
          <p className={s.eyebrow}>What we make</p>
          <h2 id="make-heading" className={s.h2}>
            Everything a student wears, from one maker.
          </h2>
        </div>
        <p className={s.lead}>One supplier for the full uniform, matched in colour and fabric across every piece.</p>
      </div>

      <div className={s.make}>
        <Link href="/shop/all" className={`${s.tile} ${s.tileFeature}`}>
          <Placeholder />
          <h3>{feature.title}</h3>
          <p>{feature.text}</p>
        </Link>
        <div className={s.makeGrid}>
          {rest.map((o) => (
            <Link href="/shop/all" className={s.tile} key={o.slug}>
              <Placeholder />
              <h3>{o.title}</h3>
              <p>{o.text}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
