export const dynamic = "force-static";

export default function robots() {
  // Allow crawlers to see the noindex response on every preview page.
  return { rules: { userAgent: "*", allow: "/" } };
}
