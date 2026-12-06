import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";

// Exercise the real route, cookie rotation and access checks with isolated provider accounts.
// Only the cookie jar and the two remote services are replaced.
const root = new URL("../", import.meta.url);
registerHooks({ resolve(specifier, context, next) {
  if (specifier === "next/headers") return { url: "data:text/javascript,export const cookies = async () => globalThis.testCookieJar", shortCircuit: true };
  if (specifier.startsWith("@/lib/")) return { url: new URL(specifier.slice(2) + ".ts", root).href, shortCircuit: true };
  if (context.parentURL?.includes("/lib/auth/") && specifier.startsWith("./")) return { url: new URL(specifier + ".ts", context.parentURL).href, shortCircuit: true };
  return next(specifier, context);
} });

const { POST } = await import("../app/api/auth/[action]/route.ts");
const { requireOwner, getIdentity } = await import("../lib/auth/session.ts");
const security = await import("../lib/auth/security.ts");

test("customer, owner, expiry, revocation and request limits", async t => {
  const settings = {
    BLOSSOM_AUTH_URL: "https://identity.test", BLOSSOM_AUTH_PUBLISHABLE_KEY: "test-publishable",
    BLOSSOM_OWNER_USER_ID: "owner", UPSTASH_REDIS_REST_URL: "https://limit.test", UPSTASH_REDIS_REST_TOKEN: "test-redis",
    BLOSSOM_SESSION_KEY: "11".repeat(32), BLOSSOM_APP_ORIGIN: "https://shop.test",
  };
  const previous = Object.fromEntries(Object.keys(settings).map(key => [key, process.env[key]]));
  Object.assign(process.env, settings);
  const values = new Map(), counters = new Map(), jar = new Map(), grants = new Map();
  let ownerRole = true, providerAvailable = true, forceExpired = false;
  const customer = { id: "customer", email: "visitor@example.test", email_confirmed_at: "2020-01-01", user_metadata: {} };
  const owner = { id: "owner", email: "owner@example.test", email_confirmed_at: "2020-01-01",
    factors: [{ id: "device", factor_type: "totp", status: "verified" }] };

  globalThis.testCookieJar = { get: key => jar.get(key), set: (key, value, options) => jar.set(key, { value, options }), delete: key => jar.delete(key) };
  t.after(() => {
    delete globalThis.testCookieJar;
    for (const [key, value] of Object.entries(previous)) { if (value === undefined) delete process.env[key]; else process.env[key] = value; }
  });
  function withRole(user) {
    return { ...user, app_metadata: user === owner && ownerRole ? { blossom_role: "owner" } : {} };
  }
  function grant(user, aal) {
    const exp = Math.floor(Date.now() / 1000) + (forceExpired ? -1 : 1800);
    const token = "test." + Buffer.from(JSON.stringify({ sub: user.id, aal, exp })).toString("base64url") + ".test";
    grants.set(token, user);
    return { access_token: token, expires_in: 1800, user: withRole(user) };
  }
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const target = new URL(url);
    const body = options.body && JSON.parse(options.body);
    if (target.origin === "https://limit.test") {
      let result;
      const [operation, key, value] = body;
      if (operation === "SET") { values.set(key, value); result = "OK"; }
      else if (operation === "GET") result = values.get(key) ?? null;
      else if (operation === "DEL") result = Number(values.delete(key));
      else if (operation === "EVAL") { const k = body[3]; result = (counters.get(k) ?? 0) + 1; counters.set(k, result); }
      else assert.fail("Unexpected Redis command");
      return Response.json({ result });
    }
    assert.equal(target.origin, "https://identity.test");
    if (!providerAvailable) return Response.json({}, { status: 503 });
    const path = target.pathname.replace("/auth/v1/", "");
    const user = grants.get(options.headers.Authorization?.slice(7));
    if (path === "otp") return Response.json({});
    if (path === "verify" && body.token === "135790") return Response.json(grant(body.email === owner.email ? owner : customer, "aal1"));
    if (path === "token" && body.email === owner.email && body.password === "test-only") return Response.json(grant(owner, "aal1"));
    if (path === "user" && user) {
      if (options.method === "PUT") { assert.deepEqual(Object.keys(body), ["data"]); user.user_metadata = body.data; }
      return Response.json(withRole(user));
    }
    if (path === "factors/device/challenge" && user === owner) return Response.json({ id: "challenge" });
    if (path === "factors/device/verify" && user === owner && body.code === "246802") return Response.json(grant(owner, "aal2"));
    return Response.json({}, { status: 401 });
  });

  function post(action, data = {}, origin = "https://shop.test") {
    return POST(new Request("https://shop.test/api/auth/" + action, { method: "POST", headers: { origin, "Content-Type": "application/json" }, body: JSON.stringify(data) }), { params: Promise.resolve({ action }) });
  }
  async function denied(status) { await assert.rejects(requireOwner(), err => err.status === status); }

  await denied(401);
  assert.equal((await post("register", { email: customer.email })).status, 200);
  assert.equal((await post("verify", { email: customer.email, code: "135790" })).status, 200);
  const first = [...jar.values()][0];
  assert.equal(first.options.httpOnly, true);
  assert.match(first.value, /^[a-f0-9]{64}$/);
  assert.ok(![...values.values()].some(value => value.includes("test.")));
  await denied(403);
  assert.equal((await post("profile", { name: "Anu" })).status, 200);
  assert.equal((await getIdentity()).name, "Anu");
  assert.equal((await post("profile", { name: "Other" }, "https://other.test")).status, 403);
  assert.equal((await post("logout")).status, 200);
  assert.equal(values.size, 0);
  await denied(401);

  assert.equal((await post("verify", { email: owner.email, code: "135790" })).status, 200);
  await denied(403);
  assert.equal((await post("owner-verify", { code: "246802" })).status, 403);
  assert.equal((await post("owner-login", { email: owner.email, password: "test-only" })).status, 200);
  await denied(403);
  const pending = [...jar.values()][0].value;
  assert.equal((await post("owner-verify", { code: "000000" })).status, 401);
  assert.equal((await post("owner-verify", { code: "246802" })).status, 200);
  assert.notEqual([...jar.values()][0].value, pending);
  assert.deepEqual(await requireOwner(), { id: "owner" });
  ownerRole = false;
  await denied(403);
  providerAvailable = false;
  await denied(503);
  providerAvailable = true;
  forceExpired = true;
  assert.equal((await post("verify", { email: customer.email, code: "135790" })).status, 200);
  await denied(401);

  const request = new Request("https://shop.test/");
  await security.limitRequest(request, "test", 1, 60);
  await assert.rejects(security.limitRequest(request, "test", 1, 60), err => err.status === 429 && err.retryAfter === 60);

  // IPv6 clients are bucketed by /64; IPv4 and mapped IPv4 by address.
  assert.equal(security.networkKey("2001:db8:1:2:aaaa::1"), "2001:db8:1:2::/64");
  assert.equal(security.networkKey("2001:0db8:0001:0002:ffff:ffff:ffff:ffff"), "2001:db8:1:2::/64");
  assert.equal(security.networkKey("2001:db8::1"), "2001:db8:0:0::/64");
  assert.equal(security.networkKey("::ffff:203.0.113.7"), "203.0.113.7");
  assert.equal(security.networkKey("203.0.113.7"), "203.0.113.7");
  assert.equal(security.networkKey("not-an-ip"), null);

  // Production refuses to pool anonymous visitors into one bucket when no trusted IP is available.
  const environment = process.env.NODE_ENV;
  process.env.NODE_ENV = "production";
  await assert.rejects(security.limitRequest(request, "anonymous", 5, 60), err => err.status === 503);
  await security.limitRequest(request, "account", 5, 60, "subject");
  process.env.BLOSSOM_TRUSTED_IP_HEADER = "x-real-ip";
  const from = address => new Request("https://shop.test/", { headers: { "x-real-ip": address } });
  await security.limitRequest(from("2001:db8:9:9::1"), "rotating", 1, 60);
  await assert.rejects(security.limitRequest(from("2001:db8:9:9::2"), "rotating", 1, 60), err => err.status === 429);
  if (environment === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = environment;

  // Failed owner logins from one network cannot lock the owner out from another network.
  function ownerLogin(address, password) {
    return POST(new Request("https://shop.test/api/auth/owner-login", { method: "POST",
      headers: { origin: "https://shop.test", "Content-Type": "application/json", "x-real-ip": address },
      body: JSON.stringify({ email: owner.email, password }) }), { params: Promise.resolve({ action: "owner-login" }) });
  }
  ownerRole = true;
  forceExpired = false;
  for (let attempt = 0; attempt < 5; attempt++) assert.equal((await ownerLogin("198.51.100.1", "wrong")).status, 401);
  assert.equal((await ownerLogin("198.51.100.1", "wrong")).status, 429);
  assert.equal((await ownerLogin("198.51.100.2", "test-only")).status, 200);
  // A correct password without an enrolled authenticator gets the same answer as a wrong one.
  const factors = owner.factors;
  owner.factors = [];
  const unenrolled = await ownerLogin("198.51.100.3", "test-only");
  assert.equal(unenrolled.status, 401);
  assert.deepEqual(await unenrolled.json(), await (await ownerLogin("198.51.100.3", "wrong")).json());
  owner.factors = factors;
  delete process.env.BLOSSOM_TRUSTED_IP_HEADER;
  delete process.env.UPSTASH_REDIS_REST_TOKEN;
  assert.equal((await post("code", { email: customer.email })).status, 503);
  assert.equal((await post("code", {}, "https://other.test")).status, 403);
});
