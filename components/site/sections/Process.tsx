import type { Step } from "@/lib/content/site";
import s from "./sections.module.css";

type Props = {
  id: string;
  eyebrow: string;
  headline: string;
  steps: Step[];
};

/** Numbered steps with a rule above each (used for the partnership process and the craft). */
export default function Process({ id, eyebrow, headline, steps }: Props) {
  return (
    <section id={id} className={`${s.wrap} ${s.section}`} aria-labelledby={`${id}-heading`}>
      <div className={s.head}>
        <div>
          <p className={s.eyebrow}>{eyebrow}</p>
          <h2 id={`${id}-heading`} className={s.h2}>
            {headline}
          </h2>
        </div>
      </div>
      <ol className={s.steps}>
        {steps.map((st, i) => (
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
