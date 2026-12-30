import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { PHOTO_WIDTH, PHOTO_HEIGHT, THUMB_WIDTH } from "./photo-size";
import type { PoolClient } from "pg";
import { SecurityError } from "@/lib/auth/security";
import type { Photo } from "@/lib/data/products";
import type { AdminVariant } from "./types";

const prefix = "/api/commerce/photos/";
const existing = /^\/api\/commerce\/photos\/[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;
const upload = /^data:image\/(?:jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
const invalid = () => new SecurityError(400, "Check the photos and their colours. Choose up to six clear photos.");

export function validatePhotos(value: unknown, variants: AdminVariant[]): Photo[] | undefined {
  if (value === undefined) return undefined;
  if (!Array.isArray(value) || value.length > 6) throw invalid();
  const seen = new Set<string>();
  return value.map(photo => {
    if (!photo || typeof photo.src !== "string" || photo.src.length > 1_200_000 ||
        (!existing.test(photo.src) && !upload.test(photo.src)) || seen.has(photo.src) ||
        (photo.colour !== undefined && !variants.some(v => v.colour === photo.colour))) throw invalid();
    seen.add(photo.src);
    return { src: photo.src, colour: photo.colour };
  });
}

// Finish image decoding before acquiring any inventory locks. Store only re-encoded, metadata-free pixels.
export async function preparePhotos(photos: Photo[]) {
  const images: { id: string; full: Buffer; thumb: Buffer }[] = [];
  const refs: Photo[] = [];
  for (const photo of photos) {
    if (existing.test(photo.src)) {
      refs.push(photo);
      continue;
    }
    try {
      const bytes = Buffer.from(photo.src.slice(photo.src.indexOf(",") + 1), "base64");
      const jpeg = bytes.subarray(0, 3).toString("hex") === "ffd8ff";
      const webp = bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP";
      if (!jpeg && !webp) throw invalid();
      const source = sharp(bytes, { limitInputPixels: 8_000_000, failOn: "warning" });
      const meta = await source.metadata();
      if (!["jpeg", "webp"].includes(meta.format) || (meta.pages ?? 1) > 1) throw invalid();
      const full = await source.rotate().resize(PHOTO_WIDTH, PHOTO_HEIGHT, { fit: "contain", background: "#fff" })
        .flatten({ background: "#fff" }).webp({ quality: 90 }).toBuffer();
      const thumb = await sharp(full).resize(THUMB_WIDTH).webp({ quality: 85 }).toBuffer();
      const id = randomUUID();
      images.push({ id, full, thumb });
      refs.push({ src: prefix + id, colour: photo.colour });
    } catch {
      throw invalid();
    }
  }
  return { images, refs };
}

export async function savePhotos(tx: PoolClient, slug: string, prepared: Awaited<ReturnType<typeof preparePhotos>>) {
  const { images, refs } = prepared;
  for (const image of images) {
    await tx.query("INSERT INTO blossom_store.product_images(id,slug,full_image,thumbnail) VALUES($1,$2,$3,$4)",
      [image.id, slug, image.full, image.thumb]);
  }
  const ids = refs.map(p => p.src.slice(prefix.length));
  const owned = await tx.query("SELECT id FROM blossom_store.product_images WHERE slug=$1 AND id=ANY($2::uuid[])", [slug, ids]);
  if (owned.rowCount !== ids.length) throw invalid();
  await tx.query("DELETE FROM blossom_store.product_images WHERE slug=$1 AND NOT (id=ANY($2::uuid[]))", [slug, ids]);
  await tx.query("UPDATE blossom_store.products SET photos=$2 WHERE slug=$1", [slug, JSON.stringify(refs)]);
}
