import { connection } from "next/server";
import { PRODUCTS, type Product, type Size, type Colour } from "@/lib/data/products";
import { catalogConfigured, database } from "./db";

export { catalogConfigured } from "./db";

type PublicRow = {
  slug: string; name: string; subtitle: string; category: string; is_new: boolean;
  photos: Product["photos"]; fabric: string; fit: string;
  price: number; current_price: number; size: Size; colour: Colour; available: boolean;
};

const projection = `
  SELECT p.slug, p.name, p.subtitle, p.category, p.is_new, p.photos, p.fabric, p.fit, p.price, c.current_price,
         v.size, v.colour, (v.on_hand > v.reserved) AS available
    FROM blossom_store.products p
    JOIN blossom_store.prices c USING (slug)
    JOIN blossom_store.variants v USING (slug)
   WHERE p.active`;

async function readProducts(condition = "", values: string[] = []) {
  await connection();
  const sql = projection + condition + " ORDER BY p.slug, v.colour, v.size";
  const { rows } = await database().query<PublicRow>(sql, values);
  const products = new Map<string, Product>();
  for (const row of rows) {
    let product = products.get(row.slug);
    if (!product) {
      product = {
        slug: row.slug, name: row.name, subtitle: row.subtitle, category: row.category,
        photos: row.photos, fabric: row.fabric, fit: row.fit,
        isNew: row.is_new, price: row.current_price / 100,
        mrp: row.current_price < row.price ? row.price / 100 : undefined,
        colours: [], sizes: [], availableVariants: [],
      };
      products.set(row.slug, product);
    }
    if (!product.sizes.includes(row.size)) product.sizes.push(row.size);
    if (!product.colours.includes(row.colour)) product.colours.push(row.colour);
    if (row.available) product.availableVariants!.push({ size: row.size, colour: row.colour });
  }
  return Array.from(products.values());
}

// Public reads share one result per instance for a short window, so a flood cannot starve checkout of the 5 pool connections.
// Checkout re-checks stock and price under row locks, so a briefly stale listing cannot oversell.
const CATALOGUE_TTL_MS = 30_000;
let shared: { at: number; products: Promise<Product[]> } | undefined;

// Owner edits call this so the instance that served the write shows it at once; other instances catch up within the TTL.
export function invalidateCatalogue() {
  shared = undefined;
}

export async function getCatalogProducts() {
  if (!catalogConfigured()) return PRODUCTS;
  await connection();
  if (!shared || Date.now() - shared.at > CATALOGUE_TTL_MS) {
    const products = readProducts();
    shared = { at: Date.now(), products };
    products.catch(() => {
      if (shared?.products === products) shared = undefined;
    });
  }
  return shared.products;
}

export async function getCatalogProduct(slug: string) {
  if (!catalogConfigured()) return PRODUCTS.find((product) => product.slug === slug);
  const products = await readProducts(" AND p.slug = $1", [slug]);
  return products[0];
}

export async function getRelatedProducts(product: Product) {
  if (!catalogConfigured()) {
    return PRODUCTS.filter((other) => other.category === product.category && other.slug !== product.slug).slice(0, 4);
  }
  // Limit product IDs before joining sizes, so all variants of each suggested piece remain available.
  return readProducts(` AND p.slug IN (
    SELECT slug FROM blossom_store.products
     WHERE active AND category = $1 AND slug <> $2
     ORDER BY slug LIMIT 4
  )`, [product.category, product.slug]);
}
