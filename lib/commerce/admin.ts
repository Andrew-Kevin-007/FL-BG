import { COLOURS, SIZES } from "@/lib/data/products";
import { SecurityError } from "@/lib/auth/security";
import { preparePhotos, savePhotos, validatePhotos } from "./photos";
import { database, transaction } from "./db";
import type { AdminProduct, AdminVariant } from "./types";

const bad = (message: string): never => {
  throw new SecurityError(400, message);
};
const conflict = () => new SecurityError(409, "Inventory has changed. Refresh before saving.");
const int = (value: unknown, max: number): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= max;
const price = (value: unknown): value is number =>
  typeof value === "number" && value >= 1 && value <= 1_000_000 && Number(value.toFixed(2)) === value;
function string(value: unknown, max: number) {
  return typeof value === "string" && value.trim().length && value.length <= max
    ? value.trim()
    : bad("Check the product text fields.");
}
function date(value: unknown) {
  if (value === null || value === "") return null;
  if (typeof value !== "string" || !Number.isFinite(Date.parse(value)))
    return bad("Choose a valid sale date.");
  return new Date(value).toISOString();
}
export const validSlug = (value: unknown): value is string =>
  typeof value === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length <= 100;
export function validateProduct(value: unknown): AdminProduct {
  if (!value || typeof value !== "object") return bad("Supply a product.");
  const p = value as Record<string, unknown>;
  if (
    !validSlug(p.slug) ||
    !int(p.version, 2_000_000_000) ||
    !int(p.lowStockThreshold, 100000) ||
    typeof p.isNew !== "boolean"
  )
    return bad("Check the product identifier and stock threshold.");
  const draft = p.draft === true;
  if (p.draft !== undefined && typeof p.draft !== "boolean") return bad("Choose a valid product status.");
  if (!(price(p.price) || (draft && p.price === 0)) || (p.salePrice !== null && (!price(p.salePrice) || p.salePrice >= p.price)))
    return bad("Set a valid regular and sale price.");
  const saleStart = date(p.saleStart),
    saleEnd = date(p.saleEnd);
  if ((saleStart && saleEnd && saleEnd <= saleStart) || (p.salePrice === null && (saleStart || saleEnd)))
    return bad("Check the sale dates and price.");
  if (!Array.isArray(p.variants) || (!draft && !p.variants.length) || p.variants.length > SIZES.length * COLOURS.length)
    return bad("Add at least one size and colour.");
  const seen = new Set<string>();
  const variants: AdminVariant[] = p.variants.map((v) => {
    if (!v || !SIZES.includes(v.size) || !COLOURS.includes(v.colour) || !int(v.onHand, 100000))
      return bad("Check the variant size, colour and stock.");
    const key = v.size + "/" + v.colour;
    if (seen.has(key)) return bad("Each size and colour must appear once.");
    seen.add(key);
    return { size: v.size, colour: v.colour, onHand: v.onHand, reserved: 0 };
  });
  const photos = validatePhotos(p.photos, variants);
  if (!draft && photos?.length && variants.some(v => !photos.some(photo => !photo.colour || photo.colour === v.colour)))
    return bad("Supply a photo for each colour or use a shared photo.");
  return {
    draft,
    slug: p.slug,
    name: string(p.name, 160),
    subtitle: draft && p.subtitle === "" ? "" : string(p.subtitle, 1000),
    category: string(p.category, 80),
    isNew: p.isNew,
    photos,
    fabric: p.fabric ? string(p.fabric, 160) : "",
    fit: p.fit ? string(p.fit, 500) : "",
    price: p.price,
    salePrice: p.salePrice,
    saleStart,
    saleEnd,
    version: p.version,
    lowStockThreshold: p.lowStockThreshold,
    variants,
  };
}

export async function inventory() {
  const result = await database()
    .query(`SELECT p.*,v.size,v.colour,v.on_hand,v.reserved FROM blossom_store.products p
    LEFT JOIN blossom_store.variants v USING(slug) WHERE p.active OR p.draft ORDER BY p.draft DESC,p.slug,v.colour,v.size`);
  const products = new Map<string, AdminProduct>();
  const alerts: { slug: string; name: string; size: string; colour: string; remaining: number }[] = [];
  for (const row of result.rows) {
    let p = products.get(row.slug);
    if (!p) {
      p = {
        slug: row.slug,
        draft: row.draft,
        name: row.name,
        subtitle: row.subtitle,
        category: row.category,
        isNew: row.is_new,
        price: row.price === null ? 0 : row.price / 100,
        salePrice: row.sale_price === null ? null : row.sale_price / 100,
        saleStart: row.sale_start?.toISOString() ?? null,
        saleEnd: row.sale_end?.toISOString() ?? null,
        lowStockThreshold: row.threshold,
        version: row.version,
        photos: row.photos, fabric: row.fabric, fit: row.fit,
        variants: [],
      };
      products.set(row.slug, p);
    }
    if (!row.size) continue;
    p.variants.push({ size: row.size, colour: row.colour, onHand: row.on_hand, reserved: row.reserved });
    const remaining = row.on_hand - row.reserved;
    if (!p.draft && remaining <= p.lowStockThreshold)
      alerts.push({ slug: p.slug, name: p.name, size: row.size, colour: row.colour, remaining });
  }
  return {
    products: Array.from(products.values()),
    alerts: alerts.sort((a, b) => a.remaining - b.remaining),
  };
}

export async function writeProduct(actor: string, p: AdminProduct) {
  const prepared = p.photos ? await preparePhotos(p.photos) : undefined;
  await transaction(async (tx) => {
    const args = [
      p.slug,
      p.name,
      p.subtitle,
      p.category,
      p.isNew,
      p.price ? Math.round(p.price * 100) : null,
      p.salePrice === null ? null : Math.round(p.salePrice * 100),
      p.saleStart,
      p.saleEnd,
      p.lowStockThreshold,
      p.draft ?? false,
    ];
    const saved =
      p.version === 0
        ? await tx.query(
            `INSERT INTO blossom_store.products
      (slug,name,subtitle,category,is_new,price,sale_price,sale_start,sale_end,threshold,draft,active) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,NOT $11)
      ON CONFLICT DO NOTHING`,
            args,
          )
        : await tx.query(
            `UPDATE blossom_store.products SET name=$2,subtitle=$3,category=$4,is_new=$5,
      price=$6,sale_price=$7,sale_start=$8,sale_end=$9,threshold=$10,draft=$11,active=NOT $11,
      version=version+1 WHERE slug=$1 AND version=$12 AND (active OR draft) AND (NOT $11 OR draft)`,
            [...args, p.version],
          );
    if (!saved.rowCount) throw conflict();
    if (prepared) await savePhotos(tx, p.slug, prepared);
    await tx.query("UPDATE blossom_store.products SET fabric=$2,fit=$3 WHERE slug=$1", [p.slug, p.fabric ?? "", p.fit ?? ""]);
    const old = await tx.query("SELECT * FROM blossom_store.variants WHERE slug=$1 FOR UPDATE", [
      p.slug,
    ]);
    for (const row of old.rows) {
      const next = p.variants.find((v) => v.size === row.size && v.colour === row.colour);
      if (row.reserved > (next?.onHand ?? 0))
        throw new SecurityError(409, "A customer is checking out with reserved stock for this variant.");
      if (!next)
        await tx.query("DELETE FROM blossom_store.variants WHERE slug=$1 AND size=$2 AND colour=$3", [
          p.slug,
          row.size,
          row.colour,
        ]);
    }
    for (const v of p.variants)
      await tx.query(
        `INSERT INTO blossom_store.variants(slug,size,colour,on_hand) VALUES ($1,$2,$3,$4)
      ON CONFLICT(slug,size,colour) DO UPDATE SET on_hand=EXCLUDED.on_hand`,
        [p.slug, v.size, v.colour, v.onHand],
      );
    await tx.query("INSERT INTO blossom_store.audit(actor,action,subject) VALUES($1,$2,$3)", [
      actor,
      p.draft ? "save-draft" : p.version ? "update" : "create",
      p.slug,
    ]);
  });
}

export async function archiveProduct(actor: string, slug: unknown, version: unknown) {
  if (!validSlug(slug) || !int(version, 2_000_000_000) || !version)
    return bad("Supply a product and its version.");
  await transaction(async (tx) => {
    const result = await tx.query(
      "UPDATE blossom_store.products SET active=false,draft=false,version=version+1 WHERE slug=$1 AND version=$2 AND (active OR draft)",
      [slug, version],
    );
    if (!result.rowCount) throw conflict();
    await tx.query("INSERT INTO blossom_store.audit(actor,action,subject) VALUES($1,'archive',$2)", [
      actor,
      slug,
    ]);
  });
}
