import Link from "next/link";
import CurrentYear from "@/components/ui/CurrentYear";
import { BRAND } from "@/lib/brand";
import styles from "./footer.module.css";

const footerNavigation = [
  {
    title: "Blossom",
    links: [
      { label: "Our story", href: "/about" },
      { label: "What we make", href: "/about#craft" },
      { label: "Partnerships", href: "/partnerships" },
    ],
  },
  {
    title: "Shop",
    links: [
      { label: "KEECAT store", href: "/shop" },
      { label: "Shop all", href: "/shop/all" },
    ],
  },
  {
    title: "Customer care",
    links: [
      { label: "Help and FAQs", href: "/shop/help" },
      { label: "Delivery and returns", href: "/shop/help#returns" },
      { label: "Privacy policy", href: "/shop/help#privacy" },
      { label: "Terms of use", href: "/shop/help#terms" },
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.grid}>
          <div className={styles.intro}>
            <p className={styles.tagline}>{BRAND.tagline}</p>
            <Link className={styles.contact} href="/contact">
              Get in touch <span aria-hidden="true">→</span>
            </Link>
          </div>
          {footerNavigation.map(({ title, links }) => (
            <nav key={title} className={styles.nav} aria-label={`Footer · ${title}`}>
              <p className={styles.navTitle}>{title}</p>
              <ul>
                {links.map(({ label, href }) => (
                  <li key={href}>
                    <Link href={href}>{label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className={styles.legal}>
          <small>© <CurrentYear /> {BRAND.name}</small>
          {BRAND.socials.map(({ label, href }) => (
            <a key={href} href={href} target="_blank" rel="noopener noreferrer">{label}</a>
          ))}
          <span className={styles.location}>{BRAND.city}, {BRAND.region}</span>
        </div>
      </div>
    </footer>
  );
}
