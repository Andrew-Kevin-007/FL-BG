"use client";

import Link from "next/link";
import { useState } from "react";
import { BRAND, SITE_NAV } from "@/lib/brand";
import styles from "./site.module.css";

/** Pitch-site header: wordmark, section links, shop link and the booking call to action. */
export default function SiteHeader() {
  const [isOpen, setIsOpen] = useState(false);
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
            <Link key={l.href} href={l.href} onClick={close}>
              {l.label}
            </Link>
          ))}
          <Link href="/shop" className={styles.navShop} onClick={close}>
            Shop online
          </Link>
        </nav>

        <div className={styles.actions}>
          <Link href="/shop" className={styles.shopLink}>
            Shop online
          </Link>
          <Link href="/#book" className={styles.pill}>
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
