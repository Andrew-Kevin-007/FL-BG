"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import BrandLogo from "@/components/ui/BrandLogo";
import Arrow from "@/components/ui/Arrow";
import { useCart, useWishlist } from "@/lib/cart/selections";
import { totalUnits } from "@/lib/cart/cart";
import { CATEGORIES } from "@/lib/data/products";
import NavShopPanel from "./NavShopPanel";
import styles from "./site.module.css";

const accounts = process.env.NEXT_PUBLIC_BLOSSOM_CATALOGUE_ONLY !== "1";
const utilities = ["Search", "Wishlist", "Cart"] as const;
type Panel = "Menu" | (typeof utilities)[number];
const pages = [
  ["Shop", "/shop/all"],
  ["Our Story", "/our-story"],
  ["Partnerships", "/partnerships"],
  ["Journal", "/journal"],
] as const;

export default function SiteHeader() {
  const pathname = usePathname();
  const count = totalUnits(useCart());
  const saved = useWishlist().length;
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
    const first = content?.querySelector<HTMLElement>("input, h2[tabindex], a, button");
    first?.focus({ preventScroll: true });

    const dismissOutside = (event: Event) => {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setPanel(null);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.key !== "Escape") return;
      event.preventDefault();
      setPanel(null);
      opener.current?.focus({ preventScroll: true });
    };
    const layout = window.matchMedia("(max-width: 960px)");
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

  function dismiss() {
    setPanel(null);
    opener.current?.focus({ preventScroll: true });
  }

  function trigger(label: Panel, className?: string) {
    return (
      <button
        key={label}
        type="button"
        className={className}
        aria-label={label === "Menu" && panel === label ? "Close menu" : label}
        aria-describedby={label === "Cart" ? "cart-count" : label === "Wishlist" ? "wishlist-count" : undefined}
        aria-expanded={panel === label}
        aria-controls={panel === label ? "site-nav-panel" : undefined}
        onClick={(event) => {
          if (!drawer.current?.contains(event.currentTarget)) opener.current = event.currentTarget;
          setPanel(panel === label ? null : label);
        }}
      >
        {label === "Cart" ? (
          <><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="22" height="22" fill="none">
            <path stroke="currentColor" strokeWidth="1.5" d="M8.25 8.25V6a2.25 2.25 0 012.25-2.25h3a2.25 2.25 0 110 4.5H3.75v8.25a3.75 3.75 0 003.75 3.75h9a3.75 3.75 0 003.75-3.75V8.25H17.5" />
          </svg>{count > 0 && <span key={count} className={styles.count} aria-hidden="true">{count}</span>}</>
        ) : label === "Wishlist" || label === "Search" ? (
          <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            {label === "Search" ? <><circle cx="10" cy="10" r="7.4"/><path d="m15.3 15.3 6 6"/></>
              : <path fill={saved > 0 ? "currentColor" : "none"} d="M12 21 3.5 12.3C-2 6.4 6.3-.6 12 5.8 17.7-.6 26 6.4 20.5 12.3Z"/>}
          </svg>
        ) : (
          panel === label ? "Close" : label
        )}
      </button>
    );
  }

  function link(label: string, href: string) {
    const active = href === "/shop/all" && pathname.startsWith("/shop/product/");
    return <Link key={href} href={href} aria-current={pathname === href ? "page" : active ? "location" : undefined}
      onClick={() => setPanel(null)}>{label}</Link>;
  }

  return (
    <header ref={header} className={styles.header}>
      <a className={styles.skip} href="#mainContent" onClick={() => setPanel(null)}>Skip to content</a>
      <span id="cart-count" className="visually-hidden" aria-live="polite" aria-atomic="true">{count} {count === 1 ? "piece" : "pieces"} in cart</span>
      <span id="wishlist-count" className="visually-hidden" aria-live="polite" aria-atomic="true">{saved} saved {saved === 1 ? "piece" : "pieces"}</span>
      <nav aria-label="Main navigation" className={styles.bar}>
        <div className={styles.primary}>
          {pages.map(([label, href]) => link(label, href))}
        </div>
        {trigger("Menu", styles.mobileMenu)}
        <Link href="/" className={styles.wordmark} aria-label="Blossom home" onClick={() => setPanel(null)}>
          <BrandLogo />
        </Link>
        <div className={styles.utilities}>
          {accounts && <Link className={styles.account} href="/account" aria-current={pathname === "/account" ? "page" : undefined} onClick={() => setPanel(null)}>Account</Link>}
          {utilities.map((label) => trigger(label))}
        </div>
        {panel && <button type="button" className={styles.shade} tabIndex={-1}
          aria-label="Dismiss panel" onClick={dismiss} />}
        {panel && (
          <div
            key={`panel-${panel}`}
            id="site-nav-panel"
            ref={drawer}
            role="region"
            aria-label={panel}
            className={`${styles.panel} ${panel === "Menu" ? styles.left : styles.right}`}
          >
            {panel === "Menu" ? (
              <>
                <Link href="/shop/all" aria-current={pathname === "/shop/all" ? "page" : undefined}
                  onClick={() => setPanel(null)}>Shop all <Arrow diagonal /></Link>
                <div className={styles.categories}>
                  {CATEGORIES.map(category => link(category, "/shop/all?category=" + encodeURIComponent(category)))}
                </div>
                {pages.slice(1).map(([label, href]) => link(label, href))}
                <div className={styles.secondary}>
                  {accounts && link("My account", "/account")}
                  {link("Customer care", "/shop/help")}
                  {link("Contact", "/contact")}
                </div>
              </>
            ) : (
              <>
                <NavShopPanel section={panel} onClose={() => setPanel(null)} />
                <button
                  type="button"
                  className={styles.close}
                  aria-label={`Close ${panel.toLowerCase()}`}
                  onClick={dismiss}
                >
                  <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" fill="none">
                    <path d="m4 4 12 12M16 4 4 16" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                </button>
              </>
            )}
          </div>
        )}
      </nav>
    </header>
  );
}
