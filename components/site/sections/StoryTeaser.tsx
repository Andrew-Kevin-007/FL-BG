import Link from "next/link";
import Placeholder from "@/components/ui/Placeholder";
import { HOME } from "@/lib/content/site";
import s from "./sections.module.css";

/** Image and two lines of story, pointing to the About page. */
export default function StoryTeaser() {
  const { eyebrow, headline, text, cta } = HOME.story;

  return (
    <section className={`${s.wrap} ${s.section}`} aria-labelledby="story-heading">
      <div className={s.storySplit}>
        <Placeholder className={s.storyMedia} />
        <div>
          <p className={s.eyebrow}>{eyebrow}</p>
          <h2 id="story-heading" className={s.h2}>
            {headline}
          </h2>
          <p className={s.lead}>{text}</p>
          <Link href="/about" className={s.arrowLink}>
            {cta}
          </Link>
        </div>
      </div>
    </section>
  );
}
