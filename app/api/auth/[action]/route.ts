import { authCall, identityConfigured, ownerFactor, type ProviderGrant, type ProviderUser } from "@/lib/auth/provider";
import { currentSession, endSession, requireOwner, startSession } from "@/lib/auth/session";
import { checkMutationOrigin, clientNetwork, limitRequest, privateHeaders, readJson, SecurityError, securityResponse, unavailable } from "@/lib/auth/security";

const actions = new Set(["code", "register", "verify", "owner-login", "owner-verify", "profile", "logout"]);
const ok = (body: object = { ok: true }) => Response.json(body, { headers: privateHeaders });

function emailAddress(value: unknown) {
  if (typeof value !== "string" || value.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
    throw new SecurityError(400, "Enter your email address.");
  }
  return value.trim().toLowerCase();
}

function verificationCode(value: unknown, totp = false) {
  if (typeof value !== "string" || !(totp ? /^\d{6}$/ : /^\d{6,10}$/).test(value)) {
    throw new SecurityError(400, "Enter the verification code.");
  }
  return value;
}

export async function GET(request: Request, context: { params: Promise<{ action: string }> }) {
  try {
    if ((await context.params).action !== "owner-status") throw new SecurityError(404, "This action could not be found.");
    const owner = await requireOwner();
    await limitRequest(request, "owner-status", 30, 60, owner.id);
    return ok();
  } catch (error) { return securityResponse(error); }
}

export async function POST(request: Request, context: { params: Promise<{ action: string }> }) {
  try {
    checkMutationOrigin(request);
    const { action } = await context.params;
    if (!actions.has(action)) throw new SecurityError(404, "This action could not be found.");
    if (action === "logout") {
      await endSession();
      return ok();
    }
    if (!identityConfigured() || (action.startsWith("owner-") && !process.env.BLOSSOM_OWNER_USER_ID?.trim())) throw unavailable();
    await limitRequest(request, `auth:${action}:network`, 18, 600);
    const data = await readJson(request);
    if (action === "code" || action === "register" || action === "verify" || action === "owner-login") {
      const email = emailAddress(data.email);
      const scope = action === "code" || action === "register" ? "auth:send:email" : `auth:${action}:email`;
      // Keying on email and network stops one attacker from locking the owner out; the ceiling still caps any single mailbox.
      await limitRequest(request, scope, 5, 600, `${email}\0${clientNetwork(request)}`);
      await limitRequest(request, `${scope}:ceiling`, 30, 3600, email);
      if (action === "code" || action === "register") {
        // Sign-in and registration use the same response even when a mailbox already exists.
        await authCall("otp", "POST", { email, create_user: action === "register" });
        return ok();
      }
      if (action === "verify") {
        const token = verificationCode(data.code);
        const grant = await authCall<ProviderGrant>("verify", "POST", { email, token, type: "email" });
        await startSession(grant, "email");
        return ok();
      }
      if (typeof data.password !== "string" || !data.password || data.password.length > 256) {
        throw new SecurityError(400, "Enter your password.");
      }
      const grant = await authCall<ProviderGrant>("token?grant_type=password", "POST", { email, password: data.password });
      // Same failure as a wrong password, so this step never confirms that a password was correct.
      const factorId = grant.user && ownerFactor(grant.user);
      if (!factorId) {
        throw new SecurityError(401, "We could not verify those details. Please try again.");
      }
      await startSession(grant, "owner-password", factorId);
      return ok({ next: "authenticator" });
    }
    const session = await currentSession(action === "owner-verify");
    if (!session) throw new SecurityError(401, "Please sign in to continue.");
    if (action === "owner-verify") {
      if (session.method !== "owner-password" || !session.factorId) {
        throw new SecurityError(403, "Please sign in with the owner account.");
      }
      await limitRequest(request, "auth:owner-factor", 5, 600, session.identity.id);
      const code = verificationCode(data.code, true);
      const path = `factors/${encodeURIComponent(session.factorId)}`;
      const challenge = await authCall<{ id: string }>(`${path}/challenge`, "POST", {}, session.token);
      if (typeof challenge?.id !== "string" || !challenge.id) throw unavailable();
      const grant = await authCall<ProviderGrant>(`${path}/verify`, "POST", { challenge_id: challenge.id, code }, session.token);
      if (session.expiresAt <= Date.now()) throw new SecurityError(401, "Please sign in again.");
      await startSession(grant, "owner-mfa", session.factorId);
      return ok();
    }
    const name = typeof data.name === "string" ? data.name.trim() : "";
    if (name.length > 80 || /\p{Cc}/u.test(name)) throw new SecurityError(400, "Use a name of 80 characters or fewer.");
    await authCall<ProviderUser>("user", "PUT", { data: { display_name: name } }, session.token);
    return ok();
  } catch (error) { return securityResponse(error); }
}
