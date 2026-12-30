import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { ABOUT } from "@/lib/content/site";
import { getBookingUrl } from "@/lib/partnershipContact";
import styles from "./story.module.css";

export const metadata = pageMetadata("/our-story", "Our story",
  "Blossom began with five sewing machines in Dindigul. Meet the people making uniforms, shirts and sportswear and teaching the next generation of tailors.", "/campaign/stitch.webp");

export default function OurStoryPage() {
  return (
    <main tabIndex={-1} id="mainContent" className={styles.page}>
      <section className={styles.opening} aria-labelledby="story-title">
        <div className={styles.photo} aria-hidden="true" />
        <div className={styles.prose}>
          <h1 id="story-title" className={styles.statement}>Our story starts in Dindigul.</h1>
          <p className={styles.intro}>{ABOUT.intro}</p>
        </div>
      </section>

      <section className={styles.work} id="craft" aria-label="What Blossom makes">
        <h2 className={styles.statement}>{ABOUT.work.lead}</h2>
        <div className={styles.prose}>
          <p>{ABOUT.work.text}</p>
          <Link href="/partnerships" className={styles.link}>Explore partnerships</Link>
        </div>
      </section>

      <section className={styles.people} aria-label="Blossom’s tailoring school">
        <div className={styles.prose}>
          <h2 className={styles.statement}>Learning the trade.</h2>
          <p>{ABOUT.people.text}</p>
          <Link href="/journal#owner-notes" className={styles.link}>Read the workroom notes</Link>
        </div>
        <div className={`${styles.photo} ${styles.workroom}`} aria-hidden="true" />
      </section>

      <section className={styles.close} aria-label="Shop or get in touch">
        <p>{ABOUT.label.text}</p>
        <nav aria-label="Continue exploring Blossom" className={styles.links}>
          <Link href="/shop/all" className={styles.link}>Shop the collection</Link>
          {getBookingUrl()
            ? <Link href="/contact#book" className={styles.link}>Book a meeting</Link>
            : <Link href="/journal#material-care" className={styles.link}>Find your fit</Link>}
        </nav>
      </section>
    </main>
  );
}
