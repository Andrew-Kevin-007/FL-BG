import { discountPercent, PRODUCTS, type Product } from "@/lib/data/products";

export type SortKey = "featured" | "newest" | "price-asc" | "price-desc";

export const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "featured", label: "Featured" },
  { key: "newest", label: "Newest" },
  { key: "price-desc", label: "Price: High-Low" },
  { key: "price-asc", label: "Price: Low-High" },
];

export interface FilterState {
  category: string[];
  colour: string[];
  newOnly: boolean;
  /** Minimum discount percent, or null for any. */
  discount: number | null;
  sizes: string[];
  price: [number, number];
}

const prices = PRODUCTS.map((p) => p.price);
export const PRICE_BOUNDS: [number, number] = [Math.min(...prices), Math.max(...prices)];

export const emptyFilters = (): FilterState => ({
  category: [],
  colour: [],
  newOnly: false,
  discount: null,
  sizes: [],
  price: [...PRICE_BOUNDS],
});

export const hasActiveFilters = (f: FilterState) =>
  f.category.length > 0 ||
  f.colour.length > 0 ||
  f.newOnly ||
  f.discount !== null ||
  f.sizes.length > 0 ||
  f.price[0] > PRICE_BOUNDS[0] ||
  f.price[1] < PRICE_BOUNDS[1];

const anyOf = (selected: string[], have: string[]) => selected.length === 0 || selected.some((s) => have.includes(s));

export function matches(p: Product, f: FilterState): boolean {
  return (
    anyOf(f.category, [p.category]) &&
    anyOf(f.colour, p.colours) &&
    anyOf(f.sizes, p.sizes) &&
    (!f.newOnly || p.isNew) &&
    (f.discount === null || discountPercent(p) >= f.discount) &&
    p.price >= f.price[0] &&
    p.price <= f.price[1]
  );
}

export function sortProducts(list: Product[], key: SortKey): Product[] {
  const copy = [...list];
  if (key === "price-asc") copy.sort((a, b) => a.price - b.price);
  if (key === "price-desc") copy.sort((a, b) => b.price - a.price);
  if (key === "newest") copy.sort((a, b) => Number(b.isNew) - Number(a.isNew));
  return copy;
}

/** Selected filters as removable chips for the sidebar summary. */
export function activeChips(f: FilterState): string[] {
  const chips = [...f.category, ...f.colour, ...f.sizes];
  if (f.newOnly) chips.push("New");
  if (f.discount !== null) chips.push(`${f.discount}% and above`);
  if (f.price[0] > PRICE_BOUNDS[0] || f.price[1] < PRICE_BOUNDS[1]) chips.push(`₹${f.price[0]} - ₹${f.price[1]}`);
  return chips;
}
