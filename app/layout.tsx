import type { Metadata, Viewport } from "next";
import { BRAND } from "@/lib/brand";
import "@/styles/fonts.css";
import "@/styles/scraped.css";
import "@/styles/reconstructed.css";
import "@/styles/interactions.css";
import "@/styles/listing.css";
import "@/styles/utilities.css";
import "@/styles/shop-responsive.css";

export const metadata: Metadata = {
  title: { default: BRAND.name, template: `%s | ${BRAND.name}` },
  description: BRAND.description,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#111111",
};

/** Root: document, fonts and global styles only. Each front door (site, shop) brings its own shell. */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
