import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { catalogConfigured, getCatalogProducts } from "@/lib/commerce/catalog";
import { policies } from "@/lib/customerCare";
import { publicOrigin } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = publicOrigin;
  if (!origin) return [];
  await connection();
  // /shop/all is noindex until a real catalogue exists; keep noindex URLs out of the sitemap.
  const paths = ["/", ...(catalogConfigured() ? ["/shop/all"] : []), "/partnerships", "/our-story", "/journal", "/contact", "/shop/help",
    ...policies.map(({ href }) => href)];
  const products = await getCatalogProducts();
  for (const p of products) if (!p.preview) paths.push(`/shop/product/${p.slug}`);
  return paths.map((path) => ({ url: new URL(path, origin).href }));
}
