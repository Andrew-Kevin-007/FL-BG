import { TESTIMONIALS } from "@/lib/content/site";
import s from "./sections.module.css";

export default function Testimonials() {
  return (
    <section className={`${s.wrap} ${s.section}`} aria-labelledby="voices-heading" style={{ paddingTop: 0 }}>
      <p id="voices-heading" className={s.eyebrow}>
        In their words
      </p>
      <div className={s.quotes}>
        {TESTIMONIALS.map((t) => (
          <figure className={s.quote} key={t.quote}>
            <blockquote>“{t.quote}”</blockquote>
            <figcaption>
              <strong>{t.name}</strong>
              {t.role}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
