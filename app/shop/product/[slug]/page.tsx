import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import ProductCard from "@/components/listing/ProductCard";
import ProductDetail from "@/components/product/ProductDetail";
import EmailSignup from "@/components/shop/EmailSignup";
import s from "@/components/product/product.module.css";
import { BRAND } from "@/lib/brand";
import { catalogConfigured, getCatalogProduct, getRelatedProducts } from "@/lib/commerce/catalog";
import { PRODUCTS } from "@/lib/data/products";
import { signupOptions } from "@/lib/email/subscriptions";
import { publicOrigin } from "@/lib/seo";

type Params = Promise<{ slug: string }>;
const readProduct = cache(getCatalogProduct);

export function generateStaticParams() {
  return catalogConfigured() ? [{ slug: "__catalogue__" }] : PRODUCTS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const product = await readProduct((await params).slug);
  if (!product) return { title: "Piece unavailable", robots: { index: false, follow: true } };
  const canonical = `/shop/product/${product.slug}`;
  return {
    title: product.name, description: product.subtitle,
    robots: { index: Boolean(publicOrigin && !product.preview), follow: true },
    alternates: publicOrigin ? { canonical } : undefined,
    // openGraph replaces the root object wholesale, so repeat the site-wide fields.
    openGraph: { type: "website", siteName: BRAND.name, locale: "en_IN", title: product.name, description: product.subtitle, url: publicOrigin ? canonical : undefined },
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const product = await readProduct((await params).slug);
  if (!product) notFound();
  const related = await getRelatedProducts(product);
  const path = `/shop/product/${product.slug}`;
  const categoryPath = `/shop/all?category=${encodeURIComponent(product.category)}`;
  const hasMissingSizes = signupOptions(product).length > 0;
  const structured = publicOrigin && !product.preview ? {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Product", "@id": publicOrigin + path + "#product", url: publicOrigin + path, name: product.name,
        image: product.photos?.map(photo => publicOrigin + photo.src),
        description: product.subtitle, category: product.category, brand: { "@type": "Brand", name: "Blossom" },
        color: product.colours, size: product.sizes,
        // Checkout prices in INR only (see README), so the offer is always INR.
        offers: { "@type": "Offer", url: publicOrigin + path, priceCurrency: "INR", price: product.price,
          availability: !product.availableVariants || product.availableVariants.length
            ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" } },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Collection", item: publicOrigin + "/shop/all" },
        { "@type": "ListItem", position: 2, name: product.name, item: publicOrigin + path },
      ] },
    ],
  } : null;
  return (
    <main tabIndex={-1} id="mainContent" className={s.page}>
      {structured && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, "\\u003c") }} />}
      <nav className={s.crumbs} aria-label="Breadcrumb">
        <Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/shop/all">Collection</Link><span aria-hidden="true">/</span><Link href={categoryPath}>{product.category}</Link>
      </nav>
      <div className={s.layout}>
        <ProductDetail key={product.slug} product={product}>
          {hasMissingSizes ? <EmailSignup product={product} /> : null}
        </ProductDetail>
      </div>
      {related.length > 0 && (
        <section className={s.related} aria-labelledby="related-heading">
          <div className={s.relatedHeader}><h2 id="related-heading">More from {product.category.toLowerCase()}</h2><Link href={categoryPath}>View the selection</Link></div>
          <div className={s.relatedGrid}>{related.map((other) => <ProductCard key={other.slug} product={other} />)}</div>
        </section>
      )}
    </main>
  );
}
