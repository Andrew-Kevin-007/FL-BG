/** Placeholder catalogue. Replace with the real brand's products (or a CMS/API call);
 *  every page reads products only through this module. */
export type Colour = "White" | "Black" | "Grey";
export type Size = "XS" | "S" | "M" | "L" | "XL" | "XXL";

export interface Product {
  slug: string;
  name: string;
  subtitle: string;
  category: string;
  price: number;
  /** Original price; present only when the product is discounted. */
  mrp?: number;
  isNew: boolean;
  colours: Colour[];
  sizes: Size[];
}

export const CATEGORIES = ["Category A", "Category B", "Category C"] as const;
export const COLOURS: Colour[] = ["White", "Black", "Grey"];
export const SIZES: Size[] = ["XS", "S", "M", "L", "XL", "XXL"];

const PRICES = [2495, 3995, 4995, 5995, 6495, 7995, 8995, 9995, 11495, 12995, 14995, 18395];
const DISCOUNTS = [0, 0, 10, 0, 20, 0, 15, 0, 30, 0, 0, 25];

const pick = <T,>(list: readonly T[], from: number, count: number): T[] =>
  Array.from({ length: count }, (_, i) => list[(from + i) % list.length]);

function build(index: number): Product {
  const n = index + 1;
  const price = PRICES[index % PRICES.length] + Math.floor(index / PRICES.length) * 500;
  const off = DISCOUNTS[(index * 5) % DISCOUNTS.length];
  const sold = off ? Math.round(price * (1 - off / 100)) : price;
  return {
    slug: `product-${String(n).padStart(2, "0")}`,
    name: `Product name ${String(n).padStart(2, "0")}`,
    subtitle: "Short product description",
    category: CATEGORIES[index % CATEGORIES.length],
    price: sold,
    mrp: off ? price : undefined,
    isNew: index % 3 === 0,
    colours: pick(COLOURS, index, (index % 3) + 1),
    sizes: SIZES.filter((_, i) => (i + index) % 4 !== 0),
  };
}

export const PRODUCTS: Product[] = Array.from({ length: 24 }, (_, i) => build(i));

export const getProduct = (slug: string) => PRODUCTS.find((p) => p.slug === slug);

export const getNewProducts = (limit: number) => PRODUCTS.filter(({ isNew }) => isNew).slice(0, limit);

export const discountPercent = (p: Product) => (p.mrp ? Math.round((1 - p.price / p.mrp) * 100) : 0);
