import Link from "next/link";
import Placeholder from "@/components/ui/Placeholder";
import { HOME } from "@/lib/content/site";
import s from "./sections.module.css";

/** Three doors into the site: the store, partnerships, the story. */
export default function Explore() {
  return (
    <section className={`${s.wrap} ${s.section}`} aria-label="Explore Blossom">
      <div className={s.explore}>
        {HOME.explore.map((t) => (
          <Link href={t.href} className={s.door} key={t.href}>
            <Placeholder />
            <div className={s.doorText}>
              <h2>{t.title}</h2>
              <p>{t.text}</p>
              <span className={s.arrowLink}>{t.cta}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
