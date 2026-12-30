import { requireOwner } from "@/lib/auth/session";
import { checkMutationOrigin, privateHeaders, securityResponse, limitRequest, readJson } from "@/lib/auth/security";
import { advanceOrder, listOrders, readDelivery } from "@/lib/commerce/orders";

export async function GET(request: Request) {
  try {
    const owner = await requireOwner();
    await limitRequest(request, "fulfilment", 30, 60, owner.id);
    const query = new URL(request.url).searchParams;
    const id = query.get("delivery");
    const data = id ? { delivery: await readDelivery(owner.id, id) }
      : await listOrders(query.get("before"), query.get("open") === "1");
    return Response.json(data, { headers: privateHeaders });
  } catch (error) {
    return securityResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    checkMutationOrigin(request);
    const owner = await requireOwner();
    await limitRequest(request, "fulfilment-write", 30, 60, owner.id);
    const data = await advanceOrder(owner.id, await readJson(request, 1024));
    return Response.json(data, { headers: privateHeaders });
  } catch (error) {
    return securityResponse(error);
  }
}
