import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { authCall, isOwnerUser, type ProviderGrant, type ProviderUser } from "./provider";
import { redis, SecurityError, unavailable } from "./security";

type Method = "email" | "owner-password" | "owner-mfa";
type StoredSession = { token: string; method: Method };
export type Identity = { id: string; email: string; name: string; owner: boolean };

function cookieName() {
  return process.env.NODE_ENV === "production" ? "__Host-blossom-session" : "blossom-session";
}

function encryptionKey() {
  const raw = process.env.BLOSSOM_SESSION_KEY ?? "";
  if (!/^[a-f0-9]{64}$/i.test(raw)) throw unavailable();
  return Buffer.from(raw, "hex");
}

function seal(session: StoredSession) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const content = Buffer.concat([cipher.update(JSON.stringify(session), "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), content]).toString("base64");
}

function unseal(value: string): StoredSession {
  const data = Buffer.from(value, "base64");
  const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), data.subarray(0, 12));
  decipher.setAuthTag(data.subarray(12, 28));
  const result = JSON.parse(Buffer.concat([decipher.update(data.subarray(28)), decipher.final()]).toString("utf8"));
  if (typeof result.token !== "string" || !["email", "owner-password", "owner-mfa"].includes(result.method)) throw unavailable();
  return result;
}

function storageKey(id: string) {
  return "blossom:session:" + createHash("sha256").update(id).digest("hex");
}

async function readStored() {
  const id = (await cookies()).get(cookieName())?.value;
  if (!id || !/^[a-f0-9]{64}$/.test(id)) return null;
  const value = await redis(["GET", storageKey(id)]);
  return typeof value === "string" ? unseal(value) : null;
}

export async function startSession(grant: ProviderGrant, method: Method) {
  if (typeof grant.access_token !== "string" || !Number.isSafeInteger(grant.expires_in) || grant.expires_in < 1) throw unavailable();
  const ttl = Math.min(grant.expires_in, method === "email" ? 3600 : method === "owner-mfa" ? 900 : 300);
  const jar = await cookies();
  const old = jar.get(cookieName())?.value;
  const id = randomBytes(32).toString("hex");
  const sealed = seal({ token: grant.access_token, method });
  if (old && /^[a-f0-9]{64}$/.test(old)) await redis(["DEL", storageKey(old)]);
  if (await redis(["SET", storageKey(id), sealed, "EX", ttl]) !== "OK") throw unavailable();
  jar.set(cookieName(), id, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: ttl });
}

export async function endSession() {
  const jar = await cookies();
  const id = jar.get(cookieName())?.value;
  if (id && /^[a-f0-9]{64}$/.test(id)) await redis(["DEL", storageKey(id)]);
  jar.delete(cookieName());
}

export async function currentSession() {
  const stored = await readStored();
  if (!stored) return null;
  let user: ProviderUser;
  try {
    user = await authCall<ProviderUser>("user", "GET", undefined, stored.token);
  } catch (error) {
    if (error instanceof SecurityError && error.status === 401) return null;
    throw error;
  }
  if (!user.id || !user.email || !user.email_confirmed_at) return null;
  // Only inspect assurance after the provider has authenticated this exact bearer token.
  const claims = JSON.parse(Buffer.from(stored.token.split(".")[1], "base64url").toString("utf8"));
  if (claims.sub !== user.id || typeof claims.exp !== "number" || claims.exp * 1000 <= Date.now()) return null;
  const owner = stored.method === "owner-mfa" && claims.aal === "aal2" && isOwnerUser(user);
  const identity: Identity = { id: user.id, email: user.email, name: typeof user.user_metadata?.display_name === "string" ? user.user_metadata.display_name : "", owner };
  return { ...stored, user, identity };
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
