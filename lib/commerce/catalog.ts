import { connection } from "next/server";
import { PRODUCTS, type Product, type Size, type Colour } from "@/lib/data/products";
import { catalogConfigured, database } from "./db";

export { catalogConfigured } from "./db";

type PublicRow = {
  slug: string; name: string; subtitle: string; category: string; is_new: boolean;
  price: number; current_price: number; size: Size; colour: Colour; available: boolean;
};

const projection = `
  SELECT p.slug, p.name, p.subtitle, p.category, p.is_new, p.price, c.current_price,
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

export async function getCatalogProducts() {
  return catalogConfigured() ? readProducts() : PRODUCTS;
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
