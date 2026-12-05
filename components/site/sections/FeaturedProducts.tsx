import Link from "next/link";
import Placeholder from "@/components/ui/Placeholder";
import { HOME } from "@/lib/content/site";
import MarketPrice from "@/components/shop/MarketPrice";
import { getNewProducts } from "@/lib/data/products";
import s from "./sections.module.css";

const FEATURED_COUNT = 4;

/** A taste of the store, read from the same catalogue the shop uses; every card links into it. */
export default function FeaturedProducts() {
  const featured = getNewProducts(FEATURED_COUNT);

  return (
    <section className={`${s.wrap} ${s.section} ${s.sectionTight}`} aria-labelledby="featured-heading">
      <div className={s.rowHead}>
        <h2 id="featured-heading" className={s.h3}>
          {HOME.featured.headline}
        </h2>
        <Link href="/shop/all" className={s.arrowLink}>
          {HOME.featured.cta}
        </Link>
      </div>
      <div className={s.products}>
        {featured.map((p) => (
          <Link href={`/shop/product/${p.slug}`} className={s.product} key={p.slug}>
            <Placeholder />
            <h3>{p.name}</h3>
            <p>{p.subtitle}</p>
            <strong><MarketPrice product={p} /></strong>
          </Link>
        ))}
      </div>
    </section>
  );
}
