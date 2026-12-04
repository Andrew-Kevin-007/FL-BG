import type { Product } from "@/lib/data/products";

const markets = {
  IN: { name: "India", currency: "INR", locale: "en-IN" },
  US: { name: "United States", currency: "USD", locale: "en-US" },
  GB: { name: "United Kingdom", currency: "GBP", locale: "en-GB" },
  CA: { name: "Canada", currency: "CAD", locale: "en-CA" },
  LK: { name: "Sri Lanka", currency: "LKR", locale: "en-LK" },
  SG: { name: "Singapore", currency: "SGD", locale: "en-SG" },
} as const;

type Country = keyof typeof markets;
export type ProductPrice = Pick<Product, "price" | "mrp">;
export type Market = (typeof markets)[Country] & {
  country: Country;
  prices?: Record<string, ProductPrice>;
};

export const india: Market = { ...markets.IN, country: "IN" };

export function getMarket(country: string) {
  return Object.hasOwn(markets, country) ? markets[country as Country] : null;
}

export function localizedProduct(product: Product, market: Market): Product {
  const regional = market.prices?.[product.slug];
  return regional ? { ...product, price: regional.price, mrp: regional.mrp } : product;
}
