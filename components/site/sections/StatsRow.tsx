import { STATS } from "@/lib/content/site";
import s from "./sections.module.css";

export default function StatsRow() {
  return (
    <section className={`${s.wrap} ${s.stats}`} aria-label="By the numbers">
      {STATS.map((st) => (
        <div className={s.stat} key={st.label}>
          <strong>{st.value}</strong>
          <span>{st.label}</span>
        </div>
      ))}
    </section>
  );
}
