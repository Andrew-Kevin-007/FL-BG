import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { TESTIMONIALS } from "@/lib/content/site";
import ShirtGuide from "./ShirtGuide";
import styles from "./journal.module.css";

export const metadata = pageMetadata("/journal", "Workroom journal",
  "Learn how to measure a favourite shirt, read its care label and check the fit of a uniform sample with notes from Blossom’s Dindigul workroom.", "/campaign/collar.webp");

export default function JournalPage() {
  const reviews = TESTIMONIALS.filter(({ name, quote }) => !name.startsWith("[") && !quote.startsWith("["));

  return (
    <main id="mainContent" tabIndex={-1} className={styles.journal}>
      <header className={styles.opening}>
        <h1>Workroom journal</h1>
        <p>Notes from Dindigul on how clothes are made, how they fit and how to care for them.</p>
        <nav className={styles.index} aria-label="In this journal">
          <Link href="#owner-notes">Workroom notes</Link>
          <Link href="#material-care">Measure a shirt</Link>
          <Link href="#washing">Care</Link>
          <Link href="#uniform-sample">Uniform fittings</Link>
        </nav>
      </header>

      <section id="owner-notes" className={styles.entry} aria-labelledby="owner-notes-title">
        <h2 id="owner-notes-title">From a school shirt to a sports kit</h2>
        <div className={styles.copy}>
          <p>At school, the change from a uniform shirt to a house T-shirt takes a few minutes. For our workroom, it meant learning to knit.</p>
          <p>Pull gently on the sleeve of a T-shirt and you’ll feel the tiny loops of yarn open up. That stretch is what gives a player room to reach. Our first orders for house T-shirts and track pants led to the sportswear we make today.</p>
          <Link href="/shop/all?category=Sportswear">Explore sportswear</Link>
        </div>
      </section>

      <ShirtGuide />

      <section className={styles.entry} aria-labelledby="recommendations-title">
        <h2 id="recommendations-title">Care and fittings</h2>
        <div className={styles.recommendations}>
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
