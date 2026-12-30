import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import ProductCard from "@/components/listing/ProductCard";
import HomeFilm from "@/components/site/HomeFilm";
import { catalogConfigured, getCatalogProducts } from "@/lib/commerce/catalog";
import { HOME } from "@/lib/content/site";
import styles from "./home.module.css";

export const metadata: Metadata = {
  title: { absolute: "Blossom | Shirts, Sportswear & Workwear" },
  description: "Shirts, sportswear and workwear by Blossom. Made to be worn.",
  alternates: { canonical: "/" },
};

const collections = [
  { name: "Shirts", image: "shirts" },
  { name: "Workwear", image: "workwear" },
  { name: "Sportswear", image: "sportswear" },
];

async function Arrivals() {
  const products = (await getCatalogProducts())
    .filter(p => !p.availableVariants || p.availableVariants.length)
    .sort((a, b) => Number(b.isNew) - Number(a.isNew))
    .slice(0, 4);
  if (!products.length) return null;
  return (
    <section className={styles.arrivals} aria-labelledby="arrivals">
      <div className={styles.heading}>
        <h2 id="arrivals">{products.every(p => p.isNew) ? "Just arrived" : "The collection"}</h2>
        <Link href="/shop/all">Shop all <span aria-hidden="true">↗</span></Link>
      </div>
      {!catalogConfigured() && <p className={styles.preview}>Collection preview · Sample pieces and prices</p>}
      <div className={styles.products}>
        {products.map(product => <ProductCard key={product.slug} product={product} />)}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <main id="mainContent" tabIndex={-1} className={styles.page}>
      <section className={styles.hero}>
        <Image className={styles.cover} src="/campaign/opening.webp" alt="" quality={90} fill sizes="(max-width: 700px) 1250px, 100vw" preload />
        <HomeFilm />
        <div className={styles.intro}>
          <h1>{HOME.film.caption}</h1>
          <Link href={HOME.film.href}>{HOME.film.cta} <span aria-hidden="true">→</span></Link>
        </div>
      </section>

      <Suspense fallback={<div className={styles.loading} />}><Arrivals /></Suspense>

      <section className={styles.story}>
        <div className={styles.detail}>
          <Image src="/campaign/collar.webp" alt="A close look at the collar and stitching of an ivory shirt" fill sizes="(max-width: 700px) 100vw, 54vw" />
        </div>
        <div className={styles.words}>
          <h2>{HOME.story.line}</h2>
          <p>A sleeve has to follow an arm as it reaches. A collar has to sit comfortably through a long day.</p>
          <Link href={HOME.story.href}>{HOME.story.cta} <span aria-hidden="true">→</span></Link>
        </div>
      </section>

      <section className={styles.categories} aria-label="Shop by category">
        {collections.map(({ name, image }) => (
          <Link href={"/shop/all?category=" + name} key={name}>
            <div><Image src={"/campaign/" + image + ".webp"} alt="" fill sizes={image === "sportswear" ? "(max-width: 700px) 100vw, 33vw" : "(max-width: 700px) 50vw, 33vw"} /></div>
            <h2>{name} <span aria-hidden="true">↗</span></h2>
          </Link>
        ))}
      </section>

      <section className={styles.partners}>
        <Image src="/campaign/uniforms.webp" alt="" fill sizes="(max-width: 700px) 100vw, 44vw" />
        <div className={styles.words}>
          <h2>Made for the people who wear your name.</h2>
          <p>Uniforms, sports kits and workwear for schools, teams and businesses.</p>
          <Link href="/partnerships">Explore partnerships <span aria-hidden="true">→</span></Link>
        </div>
      </section>
    </main>
  );
}
