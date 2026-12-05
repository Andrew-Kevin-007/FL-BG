import type { Metadata } from "next";
import Link from "next/link";
import { TESTIMONIALS } from "@/lib/content/site";
import styles from "./journal.module.css";

export const metadata: Metadata = {
  title: "Journal",
  description: "Notes from Blossom’s proprietor, garment recommendations and reviews from customers and partners.",
  alternates: { canonical: "/journal" },
};

export default function JournalPage() {
  const reviews = TESTIMONIALS.filter(({ name, quote }) => !name.startsWith("[") && !quote.startsWith("["));

  return (
    <main id="mainContent" tabIndex={-1} className={styles.journal}>
      <header className={styles.opening}>
        <h1>Journal</h1>
        <p>What we learn in the making, and what people tell us once a garment is theirs.</p>
      </header>

      <section id="owner-notes" className={styles.entry} aria-labelledby="owner-notes-title">
        <h2 id="owner-notes-title">From the proprietor’s notes</h2>
        <div className={styles.copy}>
          <p>Uniform orders brought Blossom into sportswear. Making house T-shirts and track pants meant learning to knit, and opened a new line of work. The company profile traces that growth back to a simple habit of paying attention to what people needed next.</p>
          <p>Blossom’s free tailoring school carries that idea into the workroom. Women learn to sew a garment and look closely at the piece they’ve made. The hope is that as Blossom grows, more people here will have a way into the trade.</p>
          <p className={styles.source}>Adapted from Blossom’s company profile, which records the work of founder and proprietor V. X. Samuel Selva Rajan.</p>
        </div>
      </section>

      <section className={styles.entry} aria-labelledby="recommendations-title">
        <h2 id="recommendations-title">What we recommend</h2>
        <div className={styles.recommendations}>
          <article id="material-care" className={styles.copy}>
            <h3>Start with the shirt you reach for</h3>
            <p>Lay a favourite shirt flat and measure across the chest and from the shoulder seam to the cuff. Those measurements tell us more about the fit you like than the letter on the label. Before the first wash, check how the garment should be washed, dried and pressed.</p>
            <Link href="/shop">Explore the collection</Link>
          </article>
          <article id="uniform-sample" className={styles.copy}>
            <h3>Judge a sample in motion</h3>
            <p>Raise an arm in the sleeve. Sit down in the trousers. Take the colours into daylight. A sample is the chance to say what could fit or feel better while there’s still time to change it.</p>
            <Link href="/partnerships#process">See how we work</Link>
          </article>
        </div>
      </section>

      <section id="reviews" className={styles.entry} aria-labelledby="reviews-title">
        <h2 id="reviews-title">In their own words</h2>
        {reviews.length > 0 ? (
          <div className={styles.reviews}>
            {reviews.map(({ quote, name, role }) => (
              <figure key={`${name}-${quote}`}>
                <blockquote><p>{quote}</p></blockquote>
                <figcaption>{name}{role && ` · ${role}`}</figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <p className={styles.empty}>Customer and partner reviews will appear here once they’re ready to share.</p>
        )}
      </section>
    </main>
  );
}
