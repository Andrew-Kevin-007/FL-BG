import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { preload } from "react-dom";
import ProductCard from "@/components/listing/ProductCard";
import HomeFilm from "@/components/site/HomeFilm";
import { getCatalogProducts } from "@/lib/commerce/catalog";
import { HOME, type HomeLink } from "@/lib/content/site";
import styles from "./home.module.css";

export const metadata: Metadata = {
  title: { absolute: "Blossom | Shirts, Sportswear & Workwear" },
  description: "Shirts, sportswear and workwear by Blossom. Made to be worn.",
  alternates: { canonical: "/" },
};

/** One full-bleed half: a photograph (or a plain stand-in until it exists) with a caption bottom-left. */
function Panel({ panel, first }: { panel: HomeLink; first: boolean }) {
  const photo = Boolean(panel.media.src);
  return (
    <Link href={panel.href} className={styles.panel} data-photo={photo || undefined}>
      <span className={styles.media}>
        {photo && <Image src={panel.media.src!} alt={panel.media.alt} fill priority={first}
          sizes="(max-width: 760px) 100vw, 50vw" className={styles.image} />}
      </span>
      <span className={styles.caption}>
        <em>{panel.caption}</em>
        <span className={styles.underline}>{panel.cta}</span>
      </span>
    </Link>
  );
}

async function Row({ title, text, cta, href, category }: { title: string; text: string; cta: string; href: string; category?: string }) {
  const catalogue = await getCatalogProducts();
  const pool = category ? catalogue.filter((p) => p.category === category) : catalogue;
  const products = [...pool.filter((p) => p.isNew), ...pool.filter((p) => !p.isNew)].slice(0, 4);
  if (!products.length) return null;
  return (
    <section className={styles.row} aria-label={title}>
      <header className={styles.rowHead}>
        <div><h2>{title}</h2><p>{text}</p></div>
        <Link href={href} className={styles.more}><span className={styles.underline}>{cta}</span><span aria-hidden="true">→</span></Link>
      </header>
      <div className={styles.products}>{products.map((p) => <ProductCard key={p.slug} product={p} />)}</div>
    </section>
  );
}

const hasFilm = Boolean(process.env.NEXT_PUBLIC_BLOSSOM_HOME_FILM?.trim() || process.env.NEXT_PUBLIC_BLOSSOM_HOME_POSTER?.trim());

const filmPoster = process.env.NEXT_PUBLIC_BLOSSOM_HOME_POSTER?.trim();

export default function Home() {
  // The poster is a CSS background (invisible to the preload scanner) and is the likely LCP element.
  if (filmPoster) preload(filmPoster, { as: "image", fetchPriority: "high" });
  const { title, notice, film, splits, rows, motion, story } = HOME;
  return (
    <main id="mainContent" tabIndex={-1} className={styles.page}>
      <h1 className={styles.hidden}>{title}</h1>
      <p className={styles.notice}>{notice}</p>

      {/* One full-width film. The whole frame opens the shop; the play/pause control sits above the link. */}
      <section className={styles.film} data-film={hasFilm || undefined} aria-label={film.caption}>
        <HomeFilm />
        <Link href={film.href} className={styles.filmLink}>
          <em>{film.caption}</em>
          <span className={styles.underline}>{film.cta}</span>
        </Link>
      </section>

      <Suspense fallback={<div className={styles.rowPlaceholder} />}><Row {...rows[0]} /></Suspense>
      <div className={styles.split}>
        {splits[0].map((panel) => <Panel key={panel.href} panel={panel} first={false} />)}
      </div>

      <section className={styles.motion} aria-label={motion.caption}>
        <Panel panel={motion} first={false} />
      </section>
      <Suspense fallback={<div className={styles.rowPlaceholder} />}><Row {...rows[1]} /></Suspense>

      <section className={styles.story} aria-labelledby="story-heading">
        <div className={styles.storyMedia}>
          {story.media.src
            ? <Image src={story.media.src} alt={story.media.alt} fill sizes="(max-width: 760px) 100vw, 45vw" className={styles.image} />
            : <span className={styles.media} />}
        </div>
        <div className={styles.storyText}>
          <em>{story.caption}</em>
          <h2 id="story-heading">{story.line}</h2>
          <Link href={story.href} className={styles.underline}>{story.cta}</Link>
        </div>
      </section>
    </main>
  );
}
