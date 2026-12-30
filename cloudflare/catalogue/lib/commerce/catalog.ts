import { PRODUCTS, type Product } from "@/lib/data/products";

export function catalogConfigured() { return false; }
export async function getCatalogProducts() { return PRODUCTS; }
export async function getCatalogProduct(slug: string) { return PRODUCTS.find(p => p.slug === slug); }
export async function getRelatedProducts(product: Product) {
  return PRODUCTS.filter(p => p.category === product.category && p.slug !== product.slug).slice(0, 4);
}
