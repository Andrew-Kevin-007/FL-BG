import type { Metadata } from "next";
import Link from "next/link";
import styles from "./journal.module.css";

export const metadata: Metadata = {
  title: "Journal",
  description: "Notes from Blossom on wearing and caring for shirts, and choosing a uniform sample.",
  alternates: { canonical: "/journal" },
};

export default function JournalPage() {
  return (
    <main id="mainContent" tabIndex={-1} className={styles.journal}>
      <h1>Journal</h1>
      <article id="material-care" className={styles.entry}>
        <h2>The shirt you reach for</h2>
        <div>
          <p>Take a shirt you wear often and lay it flat. Measure straight across the chest, just below the sleeves, then from the shoulder seam to the cuff. These are useful numbers to have when you ask about a KEECAT shirt. A favourite shirt can tell you more about the fit you enjoy than the letter sewn into its collar.</p>
          <p>Before its first wash, read the care label. Check the wash temperature, how the shirt should dry, and whether the collar can take an iron. Keep the label with the shirt so those details are still there the next time you need them.</p>
          <Link href="/shop">Explore the collection <span aria-hidden="true">↗</span></Link>
        </div>
      </article>
      <article id="uniform-sample" className={styles.entry}>
        <h2>Before a uniform goes into production</h2>
        <div>
          <p>At Blossom, a uniform order moves from measurements to a sample before the full run is cut. The sample is a chance to try a sleeve with an arm raised, sit down in the trousers and see the school colours in daylight.</p>
          <p>For a first conversation, bring an existing garment if you have one. Tell us who will wear it, what a typical day looks like and when the finished pieces are needed. Those details give us a starting point for the fabric, the fit and the delivery.</p>
          <Link href="/partnerships">Work with Blossom <span aria-hidden="true">↗</span></Link>
        </div>
      </article>
    </main>
  );
}
