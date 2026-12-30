import Image from "next/image";
import { photosFor, type Product } from "@/lib/data/products";
import { PHOTO_WIDTH, THUMB_WIDTH } from "@/lib/commerce/photo-size";

export default function ProductPhoto({ product, colour, index = 0, sizes, eager = false }: {
  product: Product; colour?: string; index?: number; sizes: string; eager?: boolean;
}) {
  const photo = photosFor(product, colour)[index];
  if (!photo) return <span className="missing-photo">Photo coming soon</span>;
  const live = photo.src.startsWith("/api/");
  const image = <Image alt={[product.name, photo.colour || colour].filter(Boolean).join(" · ")}
    src={photo.src} fill sizes={sizes} loading={eager ? "eager" : "lazy"}
    quality={90} unoptimized={live} className="garment-photo" />;
  if (!live || eager) return image;
  return <picture>
    <source sizes={sizes} srcSet={`${photo.src}?size=small ${THUMB_WIDTH}w, ${photo.src} ${PHOTO_WIDTH}w`} />
    {image}
  </picture>;
}
