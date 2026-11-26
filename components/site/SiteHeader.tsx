"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BRAND, SITE_NAV } from "@/lib/brand";
import styles from "./site.module.css";

/** Site header: wordmark, links to the real pages, and the booking call to action. */
export default function SiteHeader() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const close = () => setIsOpen(false);

  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <Link href="/" className={styles.wordmark} onClick={close}>
          <span className={styles.logoSlot} aria-hidden="true" />
          {BRAND.name}
        </Link>

        <nav aria-label="Main" className={`${styles.nav}${isOpen ? ` ${styles.navOpen}` : ""}`}>
          {SITE_NAV.map((l) => (
            <Link key={l.href} href={l.href} onClick={close} aria-current={pathname === l.href ? "page" : undefined}>
              {l.label}
            </Link>
          ))}
        </nav>

        <div className={styles.actions}>
          <Link href="/contact" className={styles.pill}>
            Book a meeting
          </Link>
          <button
            type="button"
            className={styles.menuButton}
            aria-expanded={isOpen}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            onClick={() => setIsOpen((v) => !v)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  );
}
