import Link from "next/link";
import CurrentYear from "@/components/ui/CurrentYear";
import { BRAND } from "@/lib/brand";
import { SHOP_CATEGORIES } from "@/lib/data/shopNav";
import styles from "./site.module.css";

const COMPANY = [
  { label: "About Blossom", href: "/about" },
  { label: "Partnerships", href: "/partnerships" },
  { label: "Contact", href: "/contact" },
];

const HELP = [
  { label: "Customer care", href: "/shop/help" },
  { label: "Delivery and returns", href: "/shop/help#returns" },
  { label: "Terms of use", href: "/shop/help#terms" },
  { label: "Privacy policy", href: "/shop/help#privacy" },
];

/** Footer: brand block plus link columns to every section of the site (also helps search engines). */
export default function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerGrid}>
        <div>
          <p className={styles.footerBrand}>{BRAND.name}</p>
          <p className={styles.footerMuted}>{BRAND.tagline}</p>
          <p className={styles.footerMuted}>{BRAND.address}</p>
          <p>
            <a href={`tel:${BRAND.phone.replace(/\s/g, "")}`}>{BRAND.phone}</a>
          </p>
        </div>
        <nav aria-label="Shop">
          <p className={styles.footerHead}>Shop</p>
          <p>
            <Link href="/shop">Store home</Link>
          </p>
          <p>
            <Link href="/shop/all">All products</Link>
          </p>
          {SHOP_CATEGORIES.map((c) => (
            <p key={c.label}>
              <Link href={c.href}>{c.label}</Link>
            </p>
          ))}
        </nav>
        <nav aria-label="Company">
          <p className={styles.footerHead}>Company</p>
          {COMPANY.map((l) => (
            <p key={l.href}>
              <Link href={l.href}>{l.label}</Link>
            </p>
          ))}
        </nav>
        <nav aria-label="Help">
          <p className={styles.footerHead}>Help</p>
          {HELP.map((l) => (
            <p key={l.href}>
              <Link href={l.href}>{l.label}</Link>
            </p>
          ))}
        </nav>
      </div>
      <div className={styles.legal}>
        <span>
          © <CurrentYear /> {BRAND.name}. All rights reserved.
        </span>
        {BRAND.socials.map((s) => (
          <a key={s.href} href={s.href} target="_blank" rel="noopener noreferrer">
            {s.label}
          </a>
        ))}
      </div>
    </footer>
  );
}
