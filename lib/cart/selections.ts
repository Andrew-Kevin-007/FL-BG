"use client";

import { useMemo, useSyncExternalStore } from "react";
import { addLine, isProductSlug, MAX_ORDER_UNITS, MAX_QTY, parseCart, sameVariant, totalUnits, type CartLine } from "./cart";

// The store worktree uses the same cart key and variant format.
const CART = "blossom-cart-v1";
const WISHLIST = "blossom-wishlist-v1";
const changed = "blossom:selections";
const fallback = new Map<string, string>();
const serverSnapshot = () => null;

function read(key: string) {
  if (fallback.has(key)) return fallback.get(key)!;
  try { return window.localStorage.getItem(key); } catch { return null; }
}

function write(key: string, values: unknown[]) {
  const raw = JSON.stringify(values);
  try {
    window.localStorage.setItem(key, raw);
    fallback.delete(key);
  } catch {
    fallback.set(key, raw);
  }
  window.dispatchEvent(new Event(changed));
}

function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener(changed, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(changed, notify);
  };
}

function wishlist(raw: string | null): string[] {
  if (!raw || raw.length > 16000) return [];
  try {
    const data: unknown = JSON.parse(raw);
    return Array.isArray(data)
      ? [...new Set(data.filter(isProductSlug))].slice(0, 120)
      : [];
  } catch { return []; }
}

export function useWishlist() {
  const raw = useSyncExternalStore(subscribe, () => read(WISHLIST), serverSnapshot);
  return useMemo(() => wishlist(raw), [raw]);
}

export function toggleFavourite(slug: string) {
  if (!isProductSlug(slug)) return;
  const saved = wishlist(read(WISHLIST));
  write(WISHLIST, saved.includes(slug) ? saved.filter((item) => item !== slug) : [slug, ...saved].slice(0, 120));
}

export function useCart() {
  const raw = useSyncExternalStore(subscribe, () => read(CART), serverSnapshot);
  return useMemo(() => parseCart(raw), [raw]);
}

export function addToCart(line: CartLine) {
  const before = parseCart(read(CART));
  const next = addLine(before, line);
  if (before === next) return false;
  write(CART, next);
  return true;
}

export function removeFromCart(line: CartLine) {
  write(CART, parseCart(read(CART)).filter((item) => !sameVariant(item, line)));
}

export function setCartQuantity(line: CartLine, qty: number) {
  if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) return;
  const cart = parseCart(read(CART));
  if (totalUnits(cart.filter((item) => !sameVariant(item, line))) + qty > MAX_ORDER_UNITS) return;
  write(CART, cart.map((item) => sameVariant(item, line) ? { ...item, qty } : item));
}
