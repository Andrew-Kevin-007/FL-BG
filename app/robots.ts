import type { MetadataRoute } from "next";
import { publicOrigin } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  if (!publicOrigin) return { rules: { userAgent: "*", allow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/auth/", "/api/checkout/", "/api/operations/", "/api/commerce/admin", "/api/commerce/orders"] },
    sitemap: new URL("/sitemap.xml", publicOrigin).href,
  };
}
