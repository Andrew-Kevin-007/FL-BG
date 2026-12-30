import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { authCall, identityConfigured, ownerFactor, type ProviderGrant, type ProviderUser } from "./provider";
import { redis, SecurityError, unavailable } from "./security";

type Method = "email" | "owner-password" | "owner-mfa";
type StoredSession = { token: string; method: Method; expiresAt: number; factorId?: string };
export type Identity = { id: string; email: string; name: string; owner: boolean };

const lifetimes = { email: 3600, "owner-password": 300, "owner-mfa": 900 };
const rejected = () => new SecurityError(401, "We could not verify those details. Please try again.");

function cookieName() {
  return process.env.NODE_ENV === "production" ? "__Host-blossom-session" : "blossom-session";
}

function cookieOptions(maxAge: number, owner: boolean) {
  return {
    httpOnly: true, sameSite: owner ? "strict" as const : "lax" as const,
    secure: process.env.NODE_ENV === "production", path: "/", maxAge,
  };
}

function encryptionKey() {
  const raw = process.env.BLOSSOM_SESSION_KEY ?? "";
  if (!/^[a-f0-9]{64}$/i.test(raw)) throw unavailable();
  return Buffer.from(raw, "hex");
}

function storageKey(id?: string) {
  if (!id || !/^[a-f0-9]{64}$/.test(id)) return null;
  return "blossom:session:v2:" + createHash("sha256").update(id).digest("hex");
}

function activeOwnerKey() {
  return "blossom:active-owner:" + process.env.BLOSSOM_OWNER_USER_ID;
}

function seal(session: StoredSession, key: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  cipher.setAAD(Buffer.from(key));
  const content = Buffer.concat([cipher.update(JSON.stringify(session), "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), content]).toString("base64");
}

function unseal(value: string, key: string): StoredSession | null {
  const data = Buffer.from(value, "base64");
  const secret = encryptionKey();
  try {
    const decipher = createDecipheriv("aes-256-gcm", secret, data.subarray(0, 12));
    decipher.setAAD(Buffer.from(key));
    decipher.setAuthTag(data.subarray(12, 28));
    const result = JSON.parse(Buffer.concat([decipher.update(data.subarray(28)), decipher.final()]).toString("utf8"));
    if (!Object.hasOwn(lifetimes, result.method) || typeof result.token !== "string" ||
      !Number.isSafeInteger(result.expiresAt) || result.expiresAt <= Date.now()) return null;
    return result;
  } catch {
    // Rotating the session key signs users out without blocking the sign-in page.
    return null;
  }
}

// The token comes directly from the configured provider. Reads also authenticate
// that exact bearer with /user before any claims are used for authorization.
function claims(token: string) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3 || !parts.every(Boolean)) throw rejected();
    const data = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
    if (typeof data.sub !== "string" || !data.sub || data.role !== "authenticated" ||
      !Number.isSafeInteger(data.exp) || data.exp * 1000 <= Date.now()) throw rejected();
    return { sub: data.sub as string, exp: data.exp as number, aal: data.aal as unknown };
  } catch {
    throw rejected();
  }
}

function allowed(user: ProviderUser, session: Pick<StoredSession, "method" | "factorId">, token: ReturnType<typeof claims>) {
  if (token.sub !== user.id || !user.email || !user.email_confirmed_at) return false;
  if (session.method === "email") return user.id !== process.env.BLOSSOM_OWNER_USER_ID && user.app_metadata?.blossom_role !== "owner";
  return token.aal === (session.method === "owner-mfa" ? "aal2" : "aal1") &&
    !!session.factorId && !!ownerFactor(user, session.factorId);
}

export async function startSession(grant: ProviderGrant, method: Method, factorId?: string) {
  if (typeof grant.access_token !== "string" || !Number.isSafeInteger(grant.expires_in) || grant.expires_in < 1) throw unavailable();
  const token = claims(grant.access_token);
  const user = grant.user ?? await authCall<ProviderUser>("user", "GET", undefined, grant.access_token);
  if (!allowed(user, { method, factorId }, token)) throw rejected();
  const ttl = Math.min(grant.expires_in, lifetimes[method], token.exp - Math.floor(Date.now() / 1000));
  if (ttl < 1) throw rejected();
  const jar = await cookies();
  const previous = storageKey(jar.get(cookieName())?.value);
  const id = randomBytes(32).toString("hex");
  const key = storageKey(id)!;
  const expiresAt = Math.min(Date.now() + ttl * 1000, token.exp * 1000);
  const sealed = seal({ token: grant.access_token, method, expiresAt, factorId }, key);

  // Only one verification can consume a pending sign-in, even across concurrent requests.
  const removed = previous ? await redis(["DEL", previous]) : 0;
  if (method === "owner-mfa" && removed !== 1) throw rejected();
  if (await redis(["SET", key, sealed, "EX", ttl]) !== "OK") throw unavailable();
  if (method === "owner-mfa" && await redis(["SET", activeOwnerKey(), key, "EX", ttl]) !== "OK") throw unavailable();
  jar.set(cookieName(), id, cookieOptions(ttl, method !== "email"));
}

export async function endSession() {
  const jar = await cookies();
  const key = storageKey(jar.get(cookieName())?.value);
  try {
    if (key) await redis(["DEL", key]);
  } finally {
    // Expiring a __Host- cookie requires the same Secure and Path attributes.
    jar.set(cookieName(), "", cookieOptions(0, true));
  }
}

export async function currentSession(includePending = false) {
  const key = storageKey((await cookies()).get(cookieName())?.value);
  if (!key || !identityConfigured()) return null;
  const value = await redis(["GET", key]);
  if (typeof value !== "string") return null;
  const stored = unseal(value, key);
  if (!stored || (stored.method === "owner-password" && !includePending)) return null;
  if (stored.method === "owner-mfa" && await redis(["GET", activeOwnerKey()]) !== key) return null;

  try {
    const user = await authCall<ProviderUser>("user", "GET", undefined, stored.token);
    if (!user.email || stored.expiresAt <= Date.now() || !allowed(user, stored, claims(stored.token))) throw rejected();
    const identity: Identity = {
      id: user.id, email: user.email, owner: stored.method === "owner-mfa",
      name: typeof user.user_metadata?.display_name === "string" ? user.user_metadata.display_name : "",
    };
    return { ...stored, identity };
  } catch (error) {
    if (!(error instanceof SecurityError) || error.status !== 401) throw error;
    await redis(["DEL", key]);
    return null;
  }
}

export async function getIdentity() {
  return (await currentSession())?.identity ?? null;
}

export async function requireOwner() {
  const user = await getIdentity();
  if (!user) throw new SecurityError(401, "Please sign in to continue.");
  if (!user.owner) throw new SecurityError(403, "Owner verification is required.");
  return { id: user.id };
}
