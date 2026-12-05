import Link from "next/link";
import { HOME, INSTITUTIONS } from "@/lib/content/site";
import { swatch } from "./swatch";
import s from "./sections.module.css";

/** Dark band pointing to the Partnerships page, with partner colours as proof. */
export default function PartnersTeaser() {
  const { eyebrow, headline, text, cta } = HOME.partners;

  return (
    <section className={s.band} aria-labelledby="partners-heading">
      <div className={`${s.wrap} ${s.bandInner}`}>
        <div>
          <p className={s.eyebrow}>{eyebrow}</p>
          <h2 id="partners-heading" className={s.h2}>
            {headline}
          </h2>
          <p className={s.lead}>{text}</p>
          <Link href="/partnerships" className={`${s.pill} ${s.pillLight}`}>
            {cta}
          </Link>
        </div>
        <div className={s.bandSwatches} aria-hidden="true">
          {INSTITUTIONS.map((inst) => (
            <span key={inst.name} style={{ background: swatch(inst.colours) }} />
          ))}
        </div>
      </div>
    </section>
  );
}
