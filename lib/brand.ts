/** Brand settings used across both front doors. Replace the placeholders once the uncle confirms them. */
export interface Brand {
  name: string;
  tagline: string;
  description: string;
  city: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  /** Calendly scheduling link. Empty = show the placeholder booking panel. */
  calendlyUrl: string;
  /** Company profile PDF in /public. Empty = button hidden. */
  profilePdf: string;
}

export const BRAND: Brand = {
  name: "Blossom",
  tagline: "Uniforms and clothing, made with care.",
  description: "Blossom makes school uniforms, sports kits and everyday clothing, supplied directly to institutions and sold online.",
  city: "Dindigul",
  phone: "+91 00000 00000",
  whatsapp: "910000000000",
  email: "hello@example.com",
  address: "Street, area, Dindigul, Tamil Nadu 000000",
  calendlyUrl: "",
  profilePdf: "",
};

export interface NavLink {
  label: string;
  href: string;
}

export const SITE_NAV: NavLink[] = [
  { label: "About", href: "/about" },
  { label: "What we make", href: "/#make" },
  { label: "How we work", href: "/#process" },
  { label: "Institutions", href: "/#institutions" },
  { label: "Contact", href: "/#contact" },
];
