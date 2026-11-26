import Link from "next/link";
import Placeholder from "@/components/ui/Placeholder";
import { PARENTS } from "@/lib/content/site";
import s from "./sections.module.css";

/** The bridge to the store, pitched as a benefit to the institution. */
export default function ParentsBand() {
  return (
    <section className={s.band} aria-labelledby="parents-heading">
      <div className={`${s.wrap} ${s.bandInner}`}>
        <div>
          <p className={s.eyebrow}>For families</p>
          <h2 id="parents-heading" className={s.h2}>
            {PARENTS.headline}
          </h2>
          <p className={s.lead}>{PARENTS.text}</p>
          <Link href="/shop" className={`${s.pill} ${s.pillLight}`}>
            Visit the store
          </Link>
        </div>
        <Placeholder className={s.bandMedia} />
      </div>
    </section>
  );
}
