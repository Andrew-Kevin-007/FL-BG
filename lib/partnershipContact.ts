import { BRAND } from "@/lib/brand";

export function getBookingUrl() {
  try {
    const url = new URL(BRAND.calendlyUrl);
    if (url.protocol === "https:" && url.hostname === "calendly.com" && url.pathname !== "/") return url;
  } catch {
    // The booking link is optional until Blossom supplies it.
  }
  return null;
}

export const partnershipEmail = /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(BRAND.email)
  && BRAND.email !== "hello@example.com" ? BRAND.email : "";
