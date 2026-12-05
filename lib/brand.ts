/** Brand settings used across both front doors. Replace the placeholders once the uncle confirms them. */
export interface Brand {
  name: string;
  tagline: string;
  description: string;
  founded: string;
  city: string;
  region: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  /** Calendly scheduling link. Empty = show the placeholder booking panel. */
  calendlyUrl: string;
  /** Company profile PDF in /public. Empty = button hidden. */
  profilePdf: string;
  /** Official social profiles (Instagram, Facebook, LinkedIn...). Feeds search markup too. */
  socials: { label: string; href: string }[];
}

export const BRAND: Brand = {
  name: "Blossom",
  tagline: "Clothing made to be lived in.",
  description:
    "Discover shirts, sportswear and workwear by Blossom. Browse the collection, find your fit or work with us on uniforms for your team.",
  founded: "2012",
  city: "Dindigul",
  region: "Tamil Nadu",
  phone: process.env.BLOSSOM_CARE_PHONE?.trim() ?? "",
  whatsapp: process.env.BLOSSOM_WHATSAPP?.trim() ?? "",
  email: process.env.BLOSSOM_PARTNERSHIP_EMAIL?.trim() ?? "",
  address: process.env.BLOSSOM_PRINCIPAL_ADDRESS?.trim() ?? "",
  calendlyUrl: process.env.BLOSSOM_CALENDLY_URL?.trim() ?? "",
  profilePdf: "",
  socials: [],
};

export interface NavLink {
  label: string;
  href: string;
}

/** Main navigation: real pages only (they become search-result sitelinks). */
export const SITE_NAV: NavLink[] = [
  { label: "Shop", href: "/shop" },
  { label: "Partnerships", href: "/partnerships" },
  { label: "Our Story", href: "/our-story" },
  { label: "Contact", href: "/contact" },
];
