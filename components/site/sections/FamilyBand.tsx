import Link from "next/link";
import Placeholder from "@/components/ui/Placeholder";
import { PARTNERS } from "@/lib/content/site";
import s from "./sections.module.css";

/** Partnerships page: the store as a benefit to the partner's families. */
export default function FamilyBand() {
  return (
    <section className={s.band} aria-labelledby="family-heading">
      <div className={`${s.wrap} ${s.bandInner}`}>
        <div>
          <p className={s.eyebrow}>For families</p>
          <h2 id="family-heading" className={s.h2}>
            {PARTNERS.family.headline}
          </h2>
          <p className={s.lead}>{PARTNERS.family.text}</p>
          <Link href="/shop" className={`${s.pill} ${s.pillLight}`}>
            Visit the store
          </Link>
        </div>
        <Placeholder className={s.bandMedia} />
      </div>
    </section>
  );
}
