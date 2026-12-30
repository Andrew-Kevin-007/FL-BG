import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import { connection } from "next/server";
import { BRAND } from "@/lib/brand";
import { publicOrigin, shareOrigin } from "@/lib/seo";
import MarketProvider from "@/components/shop/MarketProvider";
import "@/styles/fonts.css";
import "@/styles/utilities.css";

export const metadata: Metadata = {
  metadataBase: shareOrigin ? new URL(shareOrigin) : null,
  title: { default: BRAND.name, template: `%s | ${BRAND.name}` },
  description: BRAND.description,
  applicationName: BRAND.name,
  openGraph: { type: "website", siteName: BRAND.name, locale: "en_IN" },
  twitter: { card: "summary_large_image" },
  robots: { index: !!publicOrigin, follow: !!publicOrigin },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#292721",
};

/** Root: document, fonts and global styles only. Each front door (site, shop) brings its own shell. */
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // The merchant application uses fresh CSP nonces. The static catalogue hashes its own scripts.
  if (process.env.NEXT_PUBLIC_BLOSSOM_CATALOGUE_ONLY !== "1") await connection();
  // Fonts need crossOrigin even when same-origin, or the preload is discarded and the file fetched twice.
  preload("/fonts/inter-latin-opsz-normal.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  preload("/fonts/Marcellus-Regular.ttf", { as: "font", type: "font/ttf", crossOrigin: "anonymous" });
  return (
    <html lang="en-IN" data-scroll-behavior="smooth">
      <body><MarketProvider>{children}</MarketProvider></body>
    </html>
  );
}
