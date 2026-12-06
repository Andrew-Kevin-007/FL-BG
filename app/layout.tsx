import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import { BRAND } from "@/lib/brand";
import { publicOrigin } from "@/lib/seo";
import MarketProvider from "@/components/shop/MarketProvider";
import "@/styles/fonts.css";
import "@/styles/scraped.css";
import "@/styles/reconstructed.css";
import "@/styles/interactions.css";
import "@/styles/listing.css";
import "@/styles/utilities.css";
import "@/styles/shop-responsive.css";

export const metadata: Metadata = {
  metadataBase: new URL(publicOrigin ?? "http://localhost:3000"),
  title: { default: BRAND.name, template: `%s | ${BRAND.name}` },
  description: BRAND.description,
  applicationName: BRAND.name,
  // No og:image here on purpose: drop app/opengraph-image.(jpg|png) (and twitter-image) in and Next adds the tags; with no file, no broken URL is emitted.
  openGraph: { type: "website", siteName: BRAND.name, locale: "en_IN" },
  twitter: { card: "summary_large_image" },
  robots: { index: !!publicOrigin, follow: !!publicOrigin },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#111111",
};

/** Root: document, fonts and global styles only. Each front door (site, shop) brings its own shell. */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Fonts need crossOrigin even when same-origin, or the preload is discarded and the file fetched twice.
  preload("/fonts/inter-latin-opsz-normal.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  preload("/fonts/Marcellus-Regular.ttf", { as: "font", type: "font/ttf", crossOrigin: "anonymous" });
  return (
    <html lang="en">
      <body><MarketProvider>{children}</MarketProvider></body>
    </html>
  );
}
