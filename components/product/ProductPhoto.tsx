import Image from "next/image";
import { photosFor, type Product } from "@/lib/data/products";

export default function ProductPhoto({ product, colour, index = 0, sizes, eager = false }: {
  product: Product; colour?: string; index?: number; sizes: string; eager?: boolean;
}) {
  const photo = photosFor(product, colour)[index];
  if (!photo) return <span className="missing-photo">Photo coming soon</span>;
  const live = photo.src.startsWith("/api/");
  return <Image alt={[product.name, photo.colour || colour].filter(Boolean).join(" · ")}
    src={live && !eager ? photo.src + "?size=small" : photo.src} fill sizes={sizes} loading={eager ? "eager" : "lazy"}
    unoptimized={live} className="garment-photo" />;
}
