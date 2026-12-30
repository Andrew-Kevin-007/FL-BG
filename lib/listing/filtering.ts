import { discountPercent, isAvailable, type Product } from "@/lib/data/products";

export type SortKey = "featured" | "newest" | "price-asc" | "price-desc";
export const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "featured", label: "Featured" }, { key: "newest", label: "New arrivals" },
  { key: "price-asc", label: "Price, low to high" }, { key: "price-desc", label: "Price, high to low" },
];

export function priceBounds(products: Product[]): [number, number] {
  if (!products.length) return [0, 0];
  return products.reduce(([low, high], { price }) => [Math.min(low, price), Math.max(high, price)],
    [products[0].price, products[0].price] as [number, number]);
}

// Keep the first product view consistent with the size and colour that led to it.
export function preferredColour(product: Product, colours: string[] = [], sizes: string[] = []) {
  const cover = product.photos?.[0]?.colour;
  const ordered = cover ? [cover, ...product.colours.filter(c => c !== cover)] : product.colours;
  const matching = ordered.filter(c => !colours.length || colours.includes(c));
  return matching.find(c => product.sizes.some(s => (!sizes.length || sizes.includes(s)) && isAvailable(product, c, s)))
    ?? matching[0] ?? ordered[0];
}

export function matchingProducts(products: Product[], params: URLSearchParams) {
  const terms = (params.get("q") || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
  const sizes = params.getAll("size");
  const colours = params.getAll("colour");
  const categories = params.getAll("category");
  const discount = Number(params.get("discount")) || 0;
  const min = Number(params.get("min")) || 0;
  const max = params.get("max");
  const filtered = products.filter((product) => {
    const searchable = [product.name, product.subtitle, product.category, product.fabric, product.fit, ...product.colours].join(" ").toLowerCase();
    if (!terms.every((term) => searchable.includes(term))) return false;
    if (categories.length && !categories.includes(product.category)) return false;
    if (params.get("new") === "1" && !product.isNew) return false;
    if (product.price < min || (max && product.price > Number(max)) || discountPercent(product) < discount) return false;
    if (colours.length && !product.colours.some((colour) => colours.includes(colour))) return false;
    if (!sizes.length && params.get("stock") !== "1") return true;
    return product.colours.some((colour) => (!colours.length || colours.includes(colour))
      && product.sizes.some((size) => (!sizes.length || sizes.includes(size)) && isAvailable(product, colour, size)));
  });
  const sort = params.get("sort");
  if (sort === "price-asc") filtered.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") filtered.sort((a, b) => b.price - a.price);
  if (sort === "newest") filtered.sort((a, b) => Number(b.isNew) - Number(a.isNew));
  return filtered;
}
