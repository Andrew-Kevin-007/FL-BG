import { createHmac } from "node:crypto";
import { isIP } from "node:net";

export class SecurityError extends Error {
  readonly status: number;
  readonly retryAfter?: number;
  constructor(status: number, message: string, retryAfter?: number) {
    super(message);
    this.status = status;
    this.retryAfter = retryAfter;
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

export function httpsOrigin(value?: string) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash || url.pathname !== "/") return null;
    return url.origin;
  } catch {
    return null;
  }
}

export function checkMutationOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const configured = process.env.BLOSSOM_APP_ORIGIN?.trim() || process.env.BLOSSOM_PUBLIC_URL?.trim();
  const target = new URL(request.url);
  const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(target.hostname);
  const local = process.env.NODE_ENV !== "production" && loopback && (!configured || target.origin === configured);
  const expected = local ? target.origin : httpsOrigin(configured);
  if (!expected) throw unavailable();
  const site = request.headers.get("sec-fetch-site");
  if (origin !== expected || (site !== null && site !== "same-origin")) {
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
  const endpoint = httpsOrigin(process.env.UPSTASH_REDIS_REST_URL?.trim());
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!endpoint || !token) throw unavailable();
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

// IPv6 clients usually control a whole /64, so a per-address bucket would be trivially rotated.
export function networkKey(address: string) {
  const plain = address.split("%")[0];
  const version = isIP(plain);
  if (version === 4) return plain;
  if (version !== 6) return null;
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(plain);
  if (mapped) return mapped[1];
  // An embedded IPv4 tail only affects the low 64 bits, so it can be dropped before expansion.
  const [head, tail = ""] = plain.replace(/:\d+\.\d+\.\d+\.\d+$/, ":0:0").split("::");
  const left = head ? head.split(":") : [], right = tail ? tail.split(":") : [];
  const groups = plain.includes("::") ? [...left, ...Array(8 - left.length - right.length).fill("0"), ...right] : left;
  return groups.slice(0, 4).map((group) => parseInt(group, 16).toString(16)).join(":") + "::/64";
}

export function clientNetwork(request: Pick<Request, "headers">) {
  const header = process.env.BLOSSOM_TRUSTED_IP_HEADER?.trim();
  // The deployment proxy must overwrite the chosen header. Production refuses to pool every visitor into one bucket.
  let value = header ? request.headers.get(header)?.trim() ?? "" : "";
  // Only x-forwarded-for is a list; the first entry is the client when the proxy sets the header. Others must hold one IP.
  if (header?.toLowerCase() === "x-forwarded-for") value = value.split(",")[0].trim();
  const key = networkKey(value);
  if (key) return key;
  if (process.env.NODE_ENV === "production") throw unavailable();
  return "shared";
}

export async function limitRequest(request: Pick<Request, "headers">, scope: string, max: number, windowSeconds: number, subject?: string) {
  const identity = subject ?? clientNetwork(request);
  const digest = createHmac("sha256", redisConfig().token).update(scope).update("\0").update(identity).digest("hex");
  const count = await redis(["EVAL", windowCounter, 1, `blossom:limit:${digest}`, windowSeconds]);
  if (typeof count !== "number" || !Number.isSafeInteger(count) || count < 1) throw unavailable();
  if (count > max) throw new SecurityError(429, "Please wait a moment before trying again.", windowSeconds);
}
