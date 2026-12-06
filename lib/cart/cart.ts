import { getProduct, type Product } from "@/lib/data/products";

/** Only identifiers and quantity are stored; prices always come from product data. */
export interface CartLine {
  slug: string;
  size: string;
  colour: string;
  qty: number;
}

// The single source for the caps; lib/commerce/checkout.ts imports them (5 per line, 10 pieces per order).
export const MAX_QTY = 5;
export const MAX_LINES = 10;
export const MAX_ORDER_UNITS = 10;
const MAX_RAW = 10_000;

export const sameVariant = (a: CartLine, b: CartLine) => a.slug === b.slug && a.size === b.size && a.colour === b.colour;
const clamp = (n: number) => Math.min(MAX_QTY, Math.max(1, n));
export const totalUnits = (cart: CartLine[]) => cart.reduce((n, l) => n + l.qty, 0);

export const addLine = (cart: CartLine[], add: CartLine): CartLine[] => {
  const room = MAX_ORDER_UNITS - totalUnits(cart);
  if (room < 1) return cart;
  const i = cart.findIndex((l) => sameVariant(l, add));
  if (i === -1) return cart.length >= MAX_LINES ? cart : [...cart, { ...add, qty: Math.min(clamp(add.qty), room) }];
  if (cart[i].qty === MAX_QTY) return cart;
  return cart.map((l, j) => (j === i ? { ...l, qty: Math.min(clamp(l.qty + add.qty), l.qty + room) } : l));
};

export const summary = (cart: CartLine[], productFor: (slug: string) => Product | undefined = getProduct) =>
  cart.reduce(
    (t, l) => {
      const p = productFor(l.slug);
      if (!p) return t;
      return {
        count: t.count + l.qty,
        subtotal: t.subtotal + p.price * l.qty,
        savings: t.savings + (p.mrp ? (p.mrp - p.price) * l.qty : 0),
      };
    },
    { count: 0, subtotal: 0, savings: 0 },
  );

/** localStorage is untrusted: bad input yields an empty or filtered cart, never a throw. */
export function parseCart(raw: string | null): CartLine[] {
  if (!raw || raw.length > MAX_RAW) return [];
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];
  const out: CartLine[] = [];
  for (const item of data.slice(0, MAX_LINES)) {
    if (typeof item !== "object" || item === null) continue;
    const { slug, size, colour, qty } = item as Record<string, unknown>;
    // An archived product still needs a removable line; availability is resolved against today's catalogue.
    if (!isProductSlug(slug) || typeof size !== "string" || typeof colour !== "string" ||
        !size.trim() || !colour.trim() || size.length > 30 || colour.length > 60) continue;
    if (typeof qty !== "number" || !Number.isInteger(qty) || qty < 1) continue;
    const entry = { slug, size, colour, qty: Math.min(qty, MAX_QTY) };
    const dup = out.findIndex((l) => sameVariant(l, entry));
    // Duplicate variants merge so React keys stay unique.
    if (dup === -1) out.push(entry);
    else out[dup] = { ...out[dup], qty: clamp(out[dup].qty + entry.qty) };
  }
  return out;
}

export function isProductSlug(value: unknown): value is string {
  return typeof value === "string" && value.length <= 120 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}
