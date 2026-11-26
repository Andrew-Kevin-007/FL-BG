import { INSTITUTIONS, type Institution } from "@/lib/content/site";
import s from "./sections.module.css";

/** A fabric-like swatch in the institution's two uniform colours. Crests are never shown. */
function swatch([a, b]: Institution["colours"]): string {
  return `repeating-linear-gradient(135deg, ${a} 0 14px, ${b} 14px 18px, ${a} 18px 32px)`;
}

export default function Institutions() {
  return (
    <section id="institutions" className={`${s.wrap} ${s.section}`} aria-labelledby="institutions-heading">
      <div className={s.head}>
        <div>
          <p className={s.eyebrow}>Institutions we serve</p>
          <h2 id="institutions-heading" className={s.h2}>
            Trusted by schools and colleges across the region.
          </h2>
        </div>
      </div>
      <div className={s.wall}>
        {INSTITUTIONS.map((inst) => (
          <figure className={s.inst} key={inst.name}>
            <span className={s.swatch} style={{ background: swatch(inst.colours) }} aria-hidden="true" />
            <figcaption>{inst.name}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
