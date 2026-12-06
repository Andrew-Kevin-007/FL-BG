"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import BrandLogo from "@/components/ui/BrandLogo";
import { SITE_NAV } from "@/lib/brand";
import NavShopPanel from "./NavShopPanel";
import styles from "./site.module.css";

const utilities = ["Search", "Wishlist", "Cart"] as const;
type Panel = "Menu" | "Explore" | (typeof utilities)[number];
const exploreLinks = [
  { label: "Home", href: "/" },
  ...SITE_NAV.filter((link) => link.href !== "/shop"),
  { label: "My account", href: "/account" },
  { label: "Book a meeting", href: "/contact#book" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const [panel, setPanel] = useState<Panel | null>(null);
  const header = useRef<HTMLElement>(null);
  const drawer = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const openCart = () => {
      opener.current = header.current?.querySelector<HTMLButtonElement>('button[aria-label="Cart"]') ?? null;
      setPanel("Cart");
    };
    window.addEventListener("blossom:open-cart", openCart);
    return () => window.removeEventListener("blossom:open-cart", openCart);
  }, []);

  useEffect(() => {
    if (!panel) return;
    const content = drawer.current;
    const first = content?.querySelector<HTMLElement>("input") ?? content?.querySelector<HTMLElement>("a, button");
    first?.focus({ preventScroll: true });

    const dismissOutside = (event: Event) => {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setPanel(null);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setPanel(null);
      opener.current?.focus({ preventScroll: true });
    };
    const layout = window.matchMedia("(max-width: 760px)");
    const close = () => setPanel(null);
    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("focusin", dismissOutside);
    document.addEventListener("keydown", escape);
    window.addEventListener("popstate", close);
    layout.addEventListener("change", close);
    return () => {
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("focusin", dismissOutside);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("popstate", close);
      layout.removeEventListener("change", close);
    };
  }, [panel]);

  function trigger(label: Panel, className?: string) {
    return (
      <button
        key={label}
        type="button"
        className={className}
        aria-label={label === "Cart" ? "Cart" : undefined}
        aria-expanded={panel === label}
        aria-controls={panel === label ? "site-nav-panel" : undefined}
        onClick={(event) => {
          if (!drawer.current?.contains(event.currentTarget)) opener.current = event.currentTarget;
          setPanel(panel === label ? null : label);
        }}
      >
        {label === "Cart" ? (
          <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="22" height="22" fill="none">
            <path stroke="currentColor" strokeWidth="1.5" d="M8.25 8.25V6a2.25 2.25 0 012.25-2.25h3a2.25 2.25 0 110 4.5H3.75v8.25a3.75 3.75 0 003.75 3.75h9a3.75 3.75 0 003.75-3.75V8.25H17.5" />
          </svg>
        ) : label}
      </button>
    );
  }

  function link(label: string, href: string) {
    return <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} onClick={() => setPanel(null)}>{label}</Link>;
  }

  return (
    <header ref={header} className={styles.header}>
      <a className={styles.skip} href="#mainContent">Skip to content</a>
      <nav aria-label="Main navigation" className={styles.bar}>
        <div className={styles.primary}>
          {link("Shop", "/shop")}
          {trigger("Explore")}
          {link("Journal", "/journal")}
        </div>
        {trigger("Menu", styles.mobileMenu)}
        <Link href="/" className={styles.wordmark} aria-label="Blossom home" onClick={() => setPanel(null)}>
          <BrandLogo />
        </Link>
        <div className={styles.utilities}>
          {utilities.map((label) => trigger(label))}
        </div>
        {panel && (
          <div
            key={`panel-${panel}`}
            id="site-nav-panel"
            ref={drawer}
            role="region"
            aria-label={panel}
            className={`${styles.panel} ${panel === "Explore" || panel === "Menu" ? styles.left : styles.right}`}
          >
            {panel === "Explore" ? (
              exploreLinks.map((item) => link(item.label, item.href))
            ) : panel === "Menu" ? (
              <>
                {link("Home", "/")}
                {link("Shop", "/shop")}
                {trigger("Explore")}
                {link("Journal", "/journal")}
                {link("My account", "/account")}
                {trigger("Search")}
                {trigger("Wishlist")}
              </>
            ) : (
              <>
                <NavShopPanel section={panel} onClose={() => setPanel(null)} />
                <button
                  type="button"
                  className={styles.close}
                  aria-label={`Close ${panel.toLowerCase()}`}
                  onClick={() => { setPanel(null); opener.current?.focus(); }}
                >×</button>
              </>
            )}
          </div>
        )}
      </nav>
    </header>
  );
}
