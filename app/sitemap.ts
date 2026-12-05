import type { MetadataRoute } from "next";
import { BRAND } from "@/lib/brand";
import { policies } from "@/lib/customerCare";
import { PRODUCTS } from "@/lib/data/products";

/** Every public page, so search engines find and index the whole site. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: { path: string; priority: number }[] = [
    { path: "/", priority: 1 },
    { path: "/shop", priority: 0.9 },
    { path: "/partnerships", priority: 0.8 },
    { path: "/our-story", priority: 0.8 },
    { path: "/journal", priority: 0.7 },
    { path: "/contact", priority: 0.7 },
    { path: "/shop/all", priority: 0.8 },
    { path: "/shop/help", priority: 0.4 },
    ...policies.map(({ href }) => ({ path: href, priority: 0.3 })),
  ];
  const products = PRODUCTS.map((p) => ({ path: `/shop/product/${p.slug}`, priority: 0.6 }));

  return [...pages, ...products].map(({ path, priority }) => ({
    url: new URL(path, BRAND.siteUrl).toString(),
    priority,
  }));
}
