import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { INSTITUTIONS, PARTNERS } from "@/lib/content/site";
import styles from "./partnerships.module.css";

export const metadata: Metadata = {
  title: "Partnerships",
  description: "Work with Blossom on uniforms, workwear, sports kits and KEECAT retail partnerships. Made in Tamil Nadu, from the first fitting to delivery.",
  alternates: { canonical: "/partnerships" },
};

const enquiry = BRAND.calendlyUrl
  ? { href: "/contact#book", label: "Book a meeting" }
  : { href: "/contact", label: "Discuss your project" };

export default function PartnershipsPage() {
  const { hero, offerings, institutionalHistory, steps, enquiryText } = PARTNERS;
  const institutions = INSTITUTIONS.filter(({ name }) => !name.startsWith("["));

  return (
    <main tabIndex={-1} id="mainContent" className={styles.page}>
      <section className={styles.opening} aria-labelledby="partnerships-title">
        <h1 id="partnerships-title" className={styles.headline}>{hero.headline}</h1>
        <div className={styles.intro}>
          <p>{hero.lede}</p>
          <Link href={enquiry.href} className={styles.link}>{enquiry.label}</Link>
        </div>
      </section>

      <section id="partners" className={styles.section} aria-labelledby="partners-title">
        <h2 id="partners-title" className={styles.title}>{PARTNERS.offeringsTitle}</h2>
        <div className={styles.split}>
          <figure className={styles.figure}>
            {/* Replace the reserved surfaces with client photographs when supplied. */}
            <div className={`${styles.frame} ${styles.uniform}`} aria-hidden="true" />
            <figcaption>{PARTNERS.uniformCaption}</figcaption>
          </figure>
          <dl className={styles.offerings}>
            {offerings.map(({ slug, title, text }) => (
              <div key={slug} className={styles.offering}>
                <dt>{title}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="institutions" className={styles.institutions} aria-labelledby="institutions-title">
        <h2 id="institutions-title" className={styles.title}>{PARTNERS.institutionsTitle}</h2>
        <p>{institutionalHistory}</p>
        {institutions.length > 0 && (
          <ul>
            {institutions.map(({ name }) => <li key={name}>{name}</li>)}
          </ul>
        )}
      </section>

      <section id="process" className={styles.section} aria-labelledby="process-title">
        <h2 id="process-title" className={styles.title}>{PARTNERS.processTitle}</h2>
        <div className={styles.gallery}>
          {PARTNERS.processCaptions.map((caption) => (
            <figure key={caption} className={styles.figure}>
              <div className={styles.frame} aria-hidden="true" />
              <figcaption>{caption}</figcaption>
            </figure>
          ))}
        </div>
        <ol className={styles.steps} role="list">
          {steps.map(({ title, text }) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.enquiry} aria-labelledby="enquiry-title">
        <h2 id="enquiry-title" className={styles.title}>{PARTNERS.enquiryTitle}</h2>
        <p>{enquiryText}</p>
        <Link href={enquiry.href} className={styles.link}>{enquiry.label}</Link>
      </section>
    </main>
  );
}
