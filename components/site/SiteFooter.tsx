import Link from "next/link";
import BrandLogo from "@/components/ui/BrandLogo";
import Arrow from "@/components/ui/Arrow";
import EmailSignup from "@/components/shop/EmailSignup";
import CurrentYear from "@/components/ui/CurrentYear";
import MarketDetails from "@/components/shop/MarketDetails";
import { BRAND } from "@/lib/brand";
import styles from "./footer.module.css";

const brandLinks = [
  { label: "Shop all", href: "/shop/all" },
  { label: "Our story", href: "/our-story" },
  { label: "How we make clothes", href: "/our-story#craft" },
  { label: "Fit and care", href: "/journal#material-care" },
  { label: "Partnerships", href: "/partnerships" },
  { label: "Workroom journal", href: "/journal" },
];

const careLinks = [
  ...(process.env.NEXT_PUBLIC_BLOSSOM_CATALOGUE_ONLY === "1" ? [] : [{ label: "My account", href: "/account" }]),
  { label: "Contact", href: "/contact" },
  { label: "Help and FAQs", href: "/shop/help" },
  { label: "Delivery", href: "/shop/help/delivery-returns#shipping" },
  { label: "Returns", href: "/shop/help/delivery-returns#returns" },
  { label: "Privacy policy", href: "/shop/help/privacy" },
  { label: "Terms of use", href: "/shop/help/terms" },
];

export default function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <section>
        <Link aria-label="Blossom home" className={styles.brand} href="/"><BrandLogo /></Link>
        <p className={styles.origin}>Dindigul, Tamil Nadu · Since {BRAND.founded}</p>
        <EmailSignup />
      </section>
      <MarketDetails className={styles.locale} />
      <nav aria-label="Blossom" className={styles.links}>
        <h2>Blossom</h2>
        {brandLinks.map(({ label, href }) => <Link key={href} href={href}>{label}</Link>)}
        {BRAND.socials.map(({ label, href }) => <a key={href} href={href}>{label} <Arrow diagonal /></a>)}
      </nav>
      <nav aria-label="Customer care" className={styles.links}>
        <h2>Customer care</h2>
        {careLinks.map(({ label, href }) => <Link key={href} href={href}>{label}</Link>)}
      </nav>
      <div className={styles.credits}>
        <small>© <CurrentYear /> {BRAND.name}. All rights reserved.</small>
        <small>Made by <a href="https://edith-plum.vercel.app" target="_blank" rel="noopener noreferrer" className={styles.credit}>Edith Studio <Arrow diagonal /></a></small>
      </div>
    </footer>
  );
}
