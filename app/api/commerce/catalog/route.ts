import { connection } from "next/server";
import { getCatalogProducts } from "@/lib/commerce/catalog";
import { securityResponse, privateHeaders } from "@/lib/auth/security";

export async function GET() {
  await connection();
  try {
    return Response.json({ products: await getCatalogProducts() }, { headers: privateHeaders });
  } catch (error) {
    return securityResponse(error);
  }
}
