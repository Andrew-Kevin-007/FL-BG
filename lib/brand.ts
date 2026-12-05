/** Brand settings used across both front doors. Replace the placeholders once the uncle confirms them. */
export interface Brand {
  name: string;
  tagline: string;
  description: string;
  /** Public site address, used for canonical links, the sitemap and search markup. */
  siteUrl: string;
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
    "Blossom is a clothing brand from Tamil Nadu. Shop our collection online, or partner with us to dress your school, college, team or organisation.",
  siteUrl: "https://www.example.com",
  founded: "[Year]",
  city: "Dindigul",
  region: "Tamil Nadu",
  phone: "+91 00000 00000",
  whatsapp: "910000000000",
  email: process.env.BLOSSOM_PARTNERSHIP_EMAIL?.trim() ?? "hello@example.com",
  address: "Street, area, Dindigul, Tamil Nadu 000000",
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
