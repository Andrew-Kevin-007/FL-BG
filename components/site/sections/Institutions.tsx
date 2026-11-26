import { INSTITUTIONS } from "@/lib/content/site";
import { swatch } from "./swatch";
import s from "./sections.module.css";

/** Partner wall: each partner as a swatch of its colours, with its name. */
export default function Institutions() {
  return (
    <section id="partners" className={`${s.wrap} ${s.section}`} aria-labelledby="partners-wall-heading">
      <div className={s.head}>
        <div>
          <p className={s.eyebrow}>Our partners</p>
          <h2 id="partners-wall-heading" className={s.h2}>
            Trusted across the region.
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
