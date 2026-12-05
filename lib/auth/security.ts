import { createHmac } from "node:crypto";
import { isIP } from "node:net";

export class SecurityError extends Error {
  constructor(public readonly status: number, message: string, public readonly retryAfter?: number) {
    super(message);
  }
}

export const unavailable = () => new SecurityError(503, "This service is temporarily unavailable. Please try again later.");
export const privateHeaders = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

export function securityResponse(error: unknown) {
  const problem = error instanceof SecurityError ? error : unavailable();
  const headers = new Headers(privateHeaders);
  if (problem.retryAfter) headers.set("Retry-After", String(problem.retryAfter));
  return Response.json({ error: problem.message }, { status: problem.status, headers });
}

export function checkMutationOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const configured = process.env.BLOSSOM_APP_ORIGIN?.trim() || process.env.BLOSSOM_PUBLIC_URL?.trim();
  const target = new URL(request.url);
  const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(target.hostname);
  const expected = configured ? new URL(configured).origin : loopback ? target.origin : undefined;
  if (!expected) throw unavailable();
  if (origin !== expected || request.headers.get("sec-fetch-site") === "cross-site") {
    throw new SecurityError(403, "Please submit this request from the Blossom site.");
  }
}

export async function readJson(request: Request, maxBytes = 8192): Promise<Record<string, unknown>> {
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    throw new SecurityError(415, "Please send a JSON request.");
  }
  const reader = request.body?.getReader();
  if (!reader) throw new SecurityError(400, "The request is empty.");
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        throw new SecurityError(413, "The request is too large.");
      }
      chunks.push(value);
    }
    const data: unknown = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (!data || typeof data !== "object" || Array.isArray(data)) throw Error();
    return data as Record<string, unknown>;
  } catch (error) {
    if (error instanceof SecurityError) throw error;
    throw new SecurityError(400, "The request could not be read.");
  } finally {
    reader.releaseLock();
  }
}

function redisConfig() {
  const endpoint = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!endpoint || !token || new URL(endpoint).protocol !== "https:") throw unavailable();
  return { endpoint, token };
}

export async function redis(command: (string | number)[]) {
  const { endpoint, token } = redisConfig();
  try {
    const response = await fetch(endpoint, {
      method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(command), cache: "no-store", redirect: "error", signal: AbortSignal.timeout(4500),
    });
    if (!response.ok) throw unavailable();
    const result = await response.json();
    if (result.error || !Object.hasOwn(result, "result")) throw unavailable();
    return result.result as unknown;
  } catch { throw unavailable(); }
}

// Single Redis operation keeps the counter and expiry together across all app instances.
const windowCounter = "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]) end; return n";

export async function limitRequest(request: Pick<Request, "headers">, scope: string, max: number, windowSeconds: number, subject?: string) {
  const header = process.env.BLOSSOM_TRUSTED_IP_HEADER?.trim();
  // The deployment proxy must overwrite the chosen header. Otherwise use one shared bucket.
  const address = header ? request.headers.get(header)?.trim() : "";
  const identity = subject ?? (address && isIP(address) ? address : "shared");
  const digest = createHmac("sha256", redisConfig().token).update(scope).update("\0").update(identity).digest("hex");
  const count = await redis(["EVAL", windowCounter, 1, `blossom:limit:${digest}`, windowSeconds]);
  if (typeof count !== "number" || !Number.isSafeInteger(count) || count < 1) throw unavailable();
  if (count > max) throw new SecurityError(429, "Please wait a moment before trying again.", windowSeconds);
}
