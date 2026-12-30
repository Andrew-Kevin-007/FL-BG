"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import BrandLogo from "@/components/ui/BrandLogo";
import Arrow from "@/components/ui/Arrow";
import { BRAND } from "@/lib/brand";
import { SHOP_CATEGORIES } from "@/lib/data/shopNav";
import styles from "./shopMenu.module.css";

/** Phone and tablet menu for the store: a menu button in the header and a slide-in panel
 *  with search, categories and account links. Hidden on desktop, where the mega-menu shows. */
export default function ShopMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsOpen(false);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  const panel = (
    <div className={styles.layer}>
      <button type="button" className={styles.scrim} aria-label="Close menu" onClick={close} />
      <div className={styles.panel} role="dialog" aria-modal="true" aria-label="Store menu">
        <div className={styles.top}>
          <Link href="/shop" className={styles.brand} onClick={close} aria-label="Blossom shop home">
            <BrandLogo />
          </Link>
          <button type="button" className={styles.closeButton} aria-label="Close menu" onClick={close}>
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
        </div>

        <form action="/shop/all" className={styles.search} role="search">
          <input type="search" name="q" placeholder="Search" aria-label="Search the store" />
        </form>

        <nav aria-label="Categories" className={styles.categories}>
          {SHOP_CATEGORIES.map((c) => (
            <Link key={c.label} href={c.href} onClick={close}>
              {c.label}
              <Arrow diagonal />
            </Link>
          ))}
        </nav>

        <div className={styles.secondary}>
          <Link href="/shop/help" onClick={close}>
            Help
          </Link>
          <Link href="/" onClick={close}>
            About {BRAND.name}
          </Link>
        </div>

        <div className={styles.account}>
          <button type="button" className={styles.primary} data-at="signup-btn">
            Join us
          </button>
          <button type="button" className={styles.ghost} data-at="login-btn">
            Sign in
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <button
        type="button"
        className={styles.menuButton}
        aria-label="Open menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(true)}
      >
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <path d="M3.75 7.5h16.5M3.75 12h16.5M3.75 16.5h16.5" stroke="#111111" strokeWidth="1.5" />
        </svg>
      </button>
      {isOpen && createPortal(panel, document.body)}
    </>
  );
}
