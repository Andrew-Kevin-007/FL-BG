import type { Metadata } from "next";
import { BRAND } from "./brand";

function httpsOrigin(value?: string) {
  try {
    const url = new URL(value ?? "");
    if (url.protocol !== "https:" || url.username || url.password || url.pathname !== "/" || url.search || url.hash) return null;
    return url.origin;
  } catch {
    return null;
  }
}

// A public preview can be shared without becoming the canonical storefront.
const preview = process.env.NEXT_PUBLIC_BLOSSOM_CATALOGUE_ONLY === "1" ||
  (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production");
export const publicOrigin = preview ? null : httpsOrigin(process.env.BLOSSOM_PUBLIC_URL);
export const shareOrigin = publicOrigin || httpsOrigin(process.env.BLOSSOM_SHARE_ORIGIN);

export function pageMetadata(path: string, title: string, description: string,
  cover = "/campaign/opening.webp", index = true): Metadata {
  const url = shareOrigin ? new URL(path, shareOrigin).href : undefined;
  const images = shareOrigin ? [new URL(cover, shareOrigin).href] : undefined;
  const headline = path === "/" ? title : `${title} | ${BRAND.name}`;
  return {
    title: { absolute: headline },
    description,
    alternates: index && publicOrigin ? { canonical: url } : undefined,
    openGraph: { type: "website", locale: "en_IN", siteName: BRAND.name, url, title: headline, description, images },
    twitter: { card: "summary_large_image", title: headline, description, images },
    robots: { index: index && !!publicOrigin, follow: !!publicOrigin },
  };
}
