import Link from "next/link";
import BrandLogo from "@/components/ui/BrandLogo";
import EmailSignup from "@/components/shop/EmailSignup";
import CurrentYear from "@/components/ui/CurrentYear";
import MarketDetails from "@/components/shop/MarketDetails";
import { BRAND } from "@/lib/brand";
import styles from "./footer.module.css";

const brandLinks = [
  { label: "Our Story", href: "/our-story" },
  { label: "Our Production", href: "/our-story#craft" },
  { label: "Material & Care", href: "/journal#material-care" },
  { label: "Partnerships", href: "/partnerships" },
  { label: "Journal", href: "/journal" },
  { label: "Shop all", href: "/shop" },
];

const careLinks = [
  { label: "My account", href: "/account" },
  { label: "Contact", href: "/contact" },
  { label: "FAQ", href: "/shop/help" },
  { label: "Shipping", href: "/shop/help/delivery-returns#shipping" },
  { label: "Returns", href: "/shop/help/delivery-returns#returns" },
  { label: "Privacy Policy", href: "/shop/help/privacy" },
  { label: "Terms & Conditions", href: "/shop/help/terms" },
];

export default function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <section><Link aria-label="Blossom home" className={styles.brand} href="/"><BrandLogo /></Link><EmailSignup /></section>
      <MarketDetails className={styles.locale} />
      <nav aria-label="Blossom" className={styles.links}>
        {brandLinks.map(({ label, href }) => <Link key={href} href={href}>{label}</Link>)}
        {BRAND.socials.map(({ label, href }) => <a key={href} href={href}>{label}</a>)}
      </nav>
      <nav aria-label="Customer care" className={styles.links}>
        {careLinks.map(({ label, href }) => <Link key={href} href={href}>{label}</Link>)}
      </nav>
      <div className={styles.credits}>
        <small>© <CurrentYear /> {BRAND.name}. All rights reserved.</small>
        <small>Made by <a href="https://edith-plum.vercel.app" target="_blank" rel="noopener" className={styles.credit}>Edith Studio</a></small>
      </div>
    </footer>
  );
}
