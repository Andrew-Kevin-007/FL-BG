import { BRAND } from "@/lib/brand";
import { publicOrigin } from "@/lib/seo";

/** Structured data telling search engines who Blossom is (store + website).
 *  Built only from our own constants; "<" is escaped so the JSON can never close the script tag. */
export default function OrganizationJsonLd() {
  if (!publicOrigin) return null;
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${publicOrigin}/#organization`,
        name: BRAND.name,
        description: BRAND.description,
        url: publicOrigin,
        logo: `${publicOrigin}/blossom-logo.svg`,
        foundingDate: BRAND.founded,
        telephone: BRAND.phone || undefined,
        email: BRAND.email || undefined,
        sameAs: BRAND.socials.length ? BRAND.socials.map(s => s.href) : undefined,
        foundingLocation: { "@type": "Place", name: BRAND.city + ", " + BRAND.region },
      },
      {
        "@type": "WebSite",
        "@id": `${publicOrigin}/#website`,
        name: BRAND.name,
        url: publicOrigin,
        publisher: { "@id": `${publicOrigin}/#organization` },
      },
    ],
  };
  const json = JSON.stringify(data).replace(/</g, "\\u003c");

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
