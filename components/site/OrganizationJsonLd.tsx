import { BRAND } from "@/lib/brand";

/** Structured data telling search engines who Blossom is (store + website).
 *  Built only from our own constants; "<" is escaped so the JSON can never close the script tag. */
export default function OrganizationJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ClothingStore",
        "@id": `${BRAND.siteUrl}/#organization`,
        name: BRAND.name,
        description: BRAND.description,
        url: BRAND.siteUrl,
        telephone: BRAND.phone,
        email: BRAND.email,
        address: { "@type": "PostalAddress", streetAddress: BRAND.address, addressLocality: BRAND.city, addressRegion: BRAND.region, addressCountry: "IN" },
        sameAs: BRAND.socials.map((s) => s.href),
      },
      {
        "@type": "WebSite",
        "@id": `${BRAND.siteUrl}/#website`,
        name: BRAND.name,
        url: BRAND.siteUrl,
        publisher: { "@id": `${BRAND.siteUrl}/#organization` },
      },
    ],
  };
  const json = JSON.stringify(data).replace(/</g, "\\u003c");

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
