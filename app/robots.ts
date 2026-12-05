import type { MetadataRoute } from "next";
import { publicOrigin } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  if (!publicOrigin) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/api/", "/shop/checkout"] },
    sitemap: new URL("/sitemap.xml", publicOrigin).href,
  };
}
