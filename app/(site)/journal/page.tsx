import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { TESTIMONIALS } from "@/lib/content/site";
import styles from "./journal.module.css";

export const metadata = pageMetadata("/journal", "Workroom journal",
  "Learn how to measure a favourite shirt, read its care label and check the fit of a uniform sample with notes from Blossom’s Dindigul workroom.", "/campaign/collar.webp");

export default function JournalPage() {
  const reviews = TESTIMONIALS.filter(({ name, quote }) => !name.startsWith("[") && !quote.startsWith("["));

  return (
    <main id="mainContent" tabIndex={-1} className={styles.journal}>
      <header className={styles.opening}>
        <h1>Journal</h1>
        <p>Notes on making clothes and living in them.</p>
        <nav className={styles.index} aria-label="In this journal">
          <Link href="#owner-notes">Workroom notes</Link>
          <Link href="#material-care">Fit and care</Link>
          <Link href="#uniform-sample">Uniform fittings</Link>
        </nav>
      </header>

      <section id="owner-notes" className={styles.entry} aria-labelledby="owner-notes-title">
        <h2 id="owner-notes-title">From a school shirt to a sports kit</h2>
        <div className={styles.copy}>
          <p>A student might change out of a school shirt and into a house T-shirt in the space of a lunch break. For the workroom, that change of clothes meant learning a different way to make cloth.</p>
          <p>The interlocking loops in a knit give a T-shirt room to stretch. Making house T-shirts and track pants for schools brought knitting into Blossom’s workrooms and opened the way to sportswear.</p>
          <p className={styles.source}>Adapted from Blossom’s company profile.</p>
          <Link href="/shop/all?category=Sportswear">Explore sportswear</Link>
        </div>
      </section>

      <section className={styles.entry} aria-labelledby="recommendations-title">
        <h2 id="recommendations-title">A guide to fit and care</h2>
        <div className={styles.recommendations}>
          <article id="material-care" className={styles.copy}>
            <h3>Start with the shirt you reach for</h3>
            <p>Button it up, lay it flat and smooth the fabric without stretching it. Use one unit of measurement throughout.</p>
            <dl className={styles.measures}>
              <div><dt>Chest</dt><dd>Measure straight across from one underarm seam to the other. Double this width for the garment’s chest circumference.</dd></div>
              <div><dt>Length</dt><dd>Start at the shoulder beside the collar and follow the front down to the hem.</dd></div>
              <div><dt>Sleeve</dt><dd>Measure from the shoulder seam along the outside of the sleeve to the cuff.</dd></div>
            </dl>
            <p>Compare like with like. A garment measurement includes room to move, while a body measurement is taken against the skin.</p>
            <Link href="/shop/all?category=Shirts">Explore shirts</Link>
          </article>
          <article id="washing" className={styles.copy}>
            <h3>Before the first wash</h3>
            <p>Read the label inside the garment. Check the recommended temperature, whether the piece can go in a dryer and how much heat the fabric can take when pressed.</p>
            <p>Empty pockets, close zips and separate light and dark colours. If the label calls for flat drying, gently ease the garment back into shape while damp.</p>
          </article>
          <article id="uniform-sample" className={styles.copy}>
            <h3>Judge a sample in motion</h3>
            <p>Ask someone who will wear the uniform to reach overhead and sit down. Does the shirt pull across the shoulders? Does the hem stay tucked? Take the colours into daylight. Mark any adjustments on the sample before approving the order.</p>
            <Link href="/partnerships#process">See how we work</Link>
          </article>
        </div>
      </section>

      {reviews.length > 0 && <section id="reviews" className={styles.entry} aria-labelledby="reviews-title">
        <h2 id="reviews-title">In their own words</h2>
        <div className={styles.reviews}>
            {reviews.map(({ quote, name, role }) => (
              <figure key={`${name}-${quote}`}>
                <blockquote><p>{quote}</p></blockquote>
                <figcaption>{name}{role && ` · ${role}`}</figcaption>
              </figure>
            ))}
          </div>
        </section>}
    </main>
  );
}
