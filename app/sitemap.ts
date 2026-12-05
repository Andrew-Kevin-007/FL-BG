import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getCatalogProducts } from "@/lib/commerce/catalog";
import { policies } from "@/lib/customerCare";
import { publicOrigin } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = publicOrigin;
  if (!origin) return [];
  await connection();
  const paths = ["/", "/shop/all", "/partnerships", "/our-story", "/journal", "/contact", "/shop/help",
    ...policies.map(({ href }) => href)];
  const products = await getCatalogProducts();
  for (const p of products) if (!p.preview) paths.push(`/shop/product/${p.slug}`);
  return paths.map((path) => ({ url: new URL(path, origin).href }));
}
