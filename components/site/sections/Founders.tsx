import Placeholder from "@/components/ui/Placeholder";
import { ABOUT } from "@/lib/content/site";
import s from "./sections.module.css";

/** About page: the people who run Blossom. */
export default function Founders() {
  return (
    <section className={`${s.wrap} ${s.section}`} aria-labelledby="founders-heading">
      <div className={s.head}>
        <div>
          <p className={s.eyebrow}>Founders</p>
          <h2 id="founders-heading" className={s.h2}>
            Built by a family that loves the trade.
          </h2>
        </div>
      </div>
      <div className={s.founders}>
        {ABOUT.founders.map((f) => (
          <article className={s.founder} key={f.name + f.role}>
            <Placeholder />
            <h3>{f.name}</h3>
            <p className={s.founderRole}>{f.role}</p>
            <p>{f.bio}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
