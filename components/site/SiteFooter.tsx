import Link from "next/link";
import CurrentYear from "@/components/ui/CurrentYear";
import { BRAND, SITE_NAV } from "@/lib/brand";
import styles from "./site.module.css";

/** Pitch-site footer: contact block, section links, legal line. */
export default function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerGrid}>
        <div>
          <p className={styles.footerBrand}>{BRAND.name}</p>
          <p className={styles.footerMuted}>{BRAND.tagline}</p>
        </div>
        <div>
          <p className={styles.footerHead}>Visit</p>
          <p className={styles.footerMuted}>{BRAND.address}</p>
        </div>
        <div>
          <p className={styles.footerHead}>Talk to us</p>
          <p>
            <a href={`tel:${BRAND.phone.replace(/\s/g, "")}`}>{BRAND.phone}</a>
          </p>
          <p>
            <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>
          </p>
        </div>
        <nav aria-label="Footer">
          <p className={styles.footerHead}>Explore</p>
          {SITE_NAV.map((l) => (
            <p key={l.href}>
              <Link href={l.href}>{l.label}</Link>
            </p>
          ))}
          <p>
            <Link href="/shop">Shop online</Link>
          </p>
        </nav>
      </div>
      <div className={styles.legal}>
        <span>
          © <CurrentYear /> {BRAND.name}. All rights reserved.
        </span>
        <Link href="/shop/help#terms">Terms of use</Link>
        <Link href="/shop/help#privacy">Privacy policy</Link>
      </div>
    </footer>
  );
}
