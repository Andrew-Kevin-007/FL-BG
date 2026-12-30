import { pageMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import ProductCard from "@/components/listing/ProductCard";
import HomeFilm from "@/components/site/HomeFilm";
import Arrow from "@/components/ui/Arrow";
import { catalogConfigured, getCatalogProducts } from "@/lib/commerce/catalog";
import { HOME, PARTNERS } from "@/lib/content/site";
import styles from "./home.module.css";

export const metadata = pageMetadata("/", "Blossom | Shirts, Sportswear & Workwear",
  "Discover everyday shirts, sportswear and uniforms made in Dindigul, Tamil Nadu. Meet Blossom’s makers and explore the collection.", "/campaign/opening.webp");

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
        <h2 id="arrivals">{!catalogConfigured() ? "A first look" : products.every(p => p.isNew) ? "Just arrived" : "The collection"}</h2>
        <Link href="/shop/all">Shop all <Arrow diagonal /></Link>
      </div>
      {!catalogConfigured() && <p className={styles.preview}>Sample pieces and prices from the collection.</p>}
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
          <Link href={HOME.film.href}>{HOME.film.cta} <Arrow /></Link>
        </div>
      </section>

      <Suspense fallback={<div className={styles.loading} />}><Arrivals /></Suspense>

      <section className={styles.story}>
        <div className={styles.detail}>
          <Image src="/campaign/collar.webp" alt="A close look at the collar and stitching of an ivory shirt" fill sizes="(max-width: 700px) 100vw, 54vw" />
        </div>
        <div className={styles.words}>
          <h2>{HOME.story.line}</h2>
          <p>{HOME.story.text}</p>
          <Link href={HOME.story.href}>{HOME.story.cta} <Arrow /></Link>
        </div>
      </section>

      <section className={styles.categories} aria-label="Shop by category">
        {collections.map(({ name, image }) => (
          <Link href={"/shop/all?category=" + name} key={name}>
            <div><Image src={"/campaign/" + image + ".webp"} alt="" fill sizes={image === "sportswear" ? "(max-width: 700px) 100vw, 33vw" : "(max-width: 700px) 50vw, 33vw"} /></div>
            <h2>{name} <Arrow diagonal /></h2>
          </Link>
        ))}
      </section>

      <section className={styles.partners}>
        <Image src="/campaign/uniforms.webp" alt="" fill sizes="(max-width: 700px) 100vw, 44vw" />
        <div className={styles.words}>
          <h2>{PARTNERS.hero.headline}</h2>
          <p>From a single fitting to a full set of uniforms for your school, team or workplace.</p>
          <Link href="/partnerships">How we make uniforms <Arrow /></Link>
        </div>
      </section>
    </main>
  );
}
