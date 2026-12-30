import { PRODUCTS } from "@/lib/data/products";

export const dynamic = "force-static";

export function GET() {
  return Response.json({ products: PRODUCTS });
}
