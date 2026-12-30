import { requireOwner } from "@/lib/auth/session";
import {
  checkMutationOrigin,
  limitRequest,
  privateHeaders,
  readJson,
  securityResponse,
} from "@/lib/auth/security";
import { invalidateCatalogue } from "@/lib/commerce/catalog";
import { inventory, writeProduct, archiveProduct, validateProduct } from "@/lib/commerce/admin";

export async function GET(request: Request) {
  try {
    const owner = await requireOwner();
    await limitRequest(request, "inventory-read", 60, 60, owner.id);
    return Response.json(await inventory(), { headers: privateHeaders });
  } catch (error) {
    return securityResponse(error);
  }
}
async function mutate(request: Request) {
  try {
    checkMutationOrigin(request);
    const owner = await requireOwner();
    await limitRequest(request, "inventory-write", 30, 60, owner.id);
    const body = await readJson(request, request.method === "DELETE" ? 2048 : 4_000_000);
    if (request.method === "DELETE") await archiveProduct(owner.id, body.slug, body.version);
    else await writeProduct(owner.id, validateProduct(body.product));
    invalidateCatalogue();
    return Response.json({ ok: true }, { headers: privateHeaders });
  } catch (error) {
    return securityResponse(error);
  }
}
export { mutate as POST, mutate as DELETE };
