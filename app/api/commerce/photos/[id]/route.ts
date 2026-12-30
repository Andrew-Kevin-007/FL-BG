import { database } from "@/lib/commerce/db";
import { requireOwner } from "@/lib/auth/session";
import { privateHeaders, securityResponse } from "@/lib/auth/security";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(id)) return new Response(null, { status: 404 });
  try {
    const query = new URL(request.url).searchParams;
    const owner = query.get("owner") === "1";
    if (owner) await requireOwner();
    const column = query.get("size") === "small" ? "thumbnail" : "full_image";
    const result = await database().query(
      `SELECT i.${column} AS bytes FROM blossom_store.product_images i
       JOIN blossom_store.products p USING(slug) WHERE i.id=$1 AND (p.active OR ($2 AND p.draft))`, [id, owner]);
    if (!result.rowCount) return new Response(null, { status: 404 });
    return new Response(new Uint8Array(result.rows[0].bytes), { headers: {
      "Content-Type": "image/webp", ...(owner ? privateHeaders : { "Cache-Control": "public, max-age=3600, s-maxage=86400" }),
      "X-Content-Type-Options": "nosniff",
    } });
  } catch (error) { return securityResponse(error); }
}
