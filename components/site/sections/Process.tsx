import { STEPS } from "@/lib/content/site";
import s from "./sections.module.css";

/** How we work: four numbered steps, from measurement to delivery. */
export default function Process() {
  return (
    <section id="process" className={`${s.wrap} ${s.section}`} aria-labelledby="process-heading">
      <div className={s.head}>
        <div>
          <p className={s.eyebrow}>How we work</p>
          <h2 id="process-heading" className={s.h2}>
            Four steps. One date you can plan around.
          </h2>
        </div>
      </div>
      <ol className={s.steps}>
        {STEPS.map((st, i) => (
          <li className={s.step} key={st.title}>
            <span className={s.num}>0{i + 1}</span>
            <h3>{st.title}</h3>
            <p>{st.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
