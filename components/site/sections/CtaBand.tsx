import Link from "next/link";
import s from "./sections.module.css";

type Props = {
  headline: string;
  cta: string;
  href: string;
};

/** Closing call to action on inner pages. */
export default function CtaBand({ headline, cta, href }: Props) {
  return (
    <section className={s.cta} aria-label={headline}>
      <div className={s.wrap}>
        <h2>{headline}</h2>
        <Link href={href} className={`${s.pill} ${s.pillLight}`}>
          {cta}
        </Link>
      </div>
    </section>
  );
}
