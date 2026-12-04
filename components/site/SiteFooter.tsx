import Link from "next/link";
import EmailSignup from "@/components/shop/EmailSignup";
import { BRAND } from "@/lib/brand";
import styles from "./footer.module.css";

const brandLinks = [
  { label: "Our Story", href: "/about" },
  { label: "Our Production", href: "/about#craft" },
  { label: "Material & Care", href: "/journal#material-care" },
  { label: "Partnerships", href: "/partnerships" },
  { label: "Journal", href: "/journal" },
  { label: "Shop KEECAT", href: "/shop" },
];

const careLinks = [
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
      <EmailSignup />
      <dl className={styles.locale}>
        <div><dt>Language</dt><dd>English</dd></div>
        <div><dt>Country</dt><dd>India / INR</dd></div>
      </dl>
      <nav aria-label="About Blossom" className={styles.links}>
        {brandLinks.map(({ label, href }) => <Link key={href} href={href}>{label}</Link>)}
        {BRAND.socials.map(({ label, href }) => <a key={href} href={href}>{label}</a>)}
      </nav>
      <nav aria-label="Customer care" className={styles.links}>
        {careLinks.map(({ label, href }) => <Link key={href} href={href}>{label}</Link>)}
      </nav>
    </footer>
  );
}
