import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { HOME } from "@/lib/content/site";
import s from "./sections.module.css";

/** Closing line of the home page: where to find us, and the way into Contact. */
export default function VisitStrip() {
  return (
    <section className={`${s.wrap} ${s.visit}`} aria-labelledby="visit-heading">
      <div>
        <h2 id="visit-heading" className={s.h2}>
          {HOME.visit.headline}
        </h2>
        <p className={s.lead}>{HOME.visit.text}</p>
      </div>
      <div className={s.visitSide}>
        <p className={s.visitAddress}>{BRAND.address}</p>
        <div className={s.pills}>
          <Link href="/contact" className={s.pill}>
            Book a meeting
          </Link>
          <a
            href={`https://maps.google.com/?q=${encodeURIComponent(BRAND.address)}`}
            className={`${s.pill} ${s.pillGhost}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Get directions
          </a>
        </div>
      </div>
    </section>
  );
}
