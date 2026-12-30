import { httpsOrigin, SecurityError, unavailable } from "./security";

export type ProviderUser = {
  id: string;
  email?: string;
  email_confirmed_at?: string;
  user_metadata?: { display_name?: unknown };
  app_metadata?: { blossom_role?: unknown };
  factors?: { id: string; factor_type: string; status: string }[];
};

export type ProviderGrant = { access_token: string; expires_in: number; user?: ProviderUser };

export function identityConfigured() {
  return Boolean(httpsOrigin(process.env.BLOSSOM_AUTH_URL) && process.env.BLOSSOM_AUTH_PUBLISHABLE_KEY?.trim() &&
    httpsOrigin(process.env.UPSTASH_REDIS_REST_URL) && process.env.UPSTASH_REDIS_REST_TOKEN?.trim() &&
    /^[a-f0-9]{64}$/i.test(process.env.BLOSSOM_SESSION_KEY ?? ""));
}

export function practiceEnabled() {
  return process.env.NODE_ENV === "development" && process.env.BLOSSOM_OWNER_PRACTICE === "1" &&
    !process.env.DATABASE_URL && !process.env.BLOSSOM_AUTH_URL && !process.env.BLOSSOM_AUTH_PUBLISHABLE_KEY &&
    !process.env.BLOSSOM_OWNER_USER_ID && !process.env.BLOSSOM_SESSION_KEY && !process.env.UPSTASH_REDIS_REST_URL &&
    !process.env.UPSTASH_REDIS_REST_TOKEN && !process.env.RAZORPAY_KEY_ID && !process.env.RAZORPAY_KEY_SECRET &&
    !process.env.RAZORPAY_WEBHOOK_SECRET;
}

export async function authCall<T>(path: string, method: "GET" | "POST" | "PUT", data?: object, bearer?: string): Promise<T> {
  const endpoint = httpsOrigin(process.env.BLOSSOM_AUTH_URL?.trim());
  const key = process.env.BLOSSOM_AUTH_PUBLISHABLE_KEY?.trim();
  if (!endpoint || !key) throw unavailable();
  try {
    const response = await fetch(new URL(`/auth/v1/${path}`, endpoint), {
      method, headers: { apikey: key, ...(bearer && { Authorization: `Bearer ${bearer}` }), "Content-Type": "application/json" },
      ...(data && { body: JSON.stringify(data) }), cache: "no-store", redirect: "error", signal: AbortSignal.timeout(6500),
    });
    if (response.status === 429) throw new SecurityError(429, "Please wait before requesting another code.", 60);
    if (response.status >= 500) throw unavailable();
    if (!response.ok) {
      if (path === "otp") {
        const failure = await response.json().catch(() => ({}));
        if (data && "create_user" in data && data.create_user === false && failure.error_code === "otp_disabled") return {} as T;
        throw unavailable();
      }
      throw new SecurityError(401, "We could not verify those details. Please try again.");
    }
    return await response.json() as T;
  } catch (error) {
    if (error instanceof SecurityError) throw error;
    throw unavailable();
  }
}

export function isOwnerUser(user: ProviderUser) {
  return Boolean(user.email && user.email_confirmed_at && process.env.BLOSSOM_OWNER_USER_ID &&
    user.id === process.env.BLOSSOM_OWNER_USER_ID && user.app_metadata?.blossom_role === "owner");
}

export function ownerFactor(user: ProviderUser, enrolledId?: string) {
  if (!isOwnerUser(user) || !Array.isArray(user.factors)) return;
  return user.factors.find(factor => typeof factor.id === "string" && !!factor.id &&
    factor.factor_type === "totp" && factor.status === "verified" &&
    (enrolledId === undefined || factor.id === enrolledId))?.id;
}
