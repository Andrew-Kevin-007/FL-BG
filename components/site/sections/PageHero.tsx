import type { ReactNode } from "react";
import s from "./sections.module.css";

type Props = {
  eyebrow: string;
  headline: string;
  lede: string;
  children?: ReactNode;
};

/** Opening block for inner pages: eyebrow, large headline, lede, optional actions. */
export default function PageHero({ eyebrow, headline, lede, children }: Props) {
  return (
    <section className={`${s.wrap} ${s.pageHero}`} aria-labelledby="page-heading">
      <p className={s.eyebrow}>{eyebrow}</p>
      <h1 id="page-heading" className={s.headline}>
        {headline}
      </h1>
      <p className={s.heroLede}>{lede}</p>
      {children && <div className={s.pills}>{children}</div>}
    </section>
  );
}
