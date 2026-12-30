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

const { POST, GET } = await import("../app/api/auth/[action]/route.ts");
const { currentSession, requireOwner, getIdentity } = await import("../lib/auth/session.ts");
const security = await import("../lib/auth/security.ts");
const { practiceEnabled } = await import("../lib/auth/provider.ts");

test("practice mode requires a development opt-in and an isolated environment", t => {
  const env = process.env;
  process.env = { NODE_ENV: "development" };
  t.after(() => { process.env = env; });
  assert.equal(practiceEnabled(), false);
  process.env.BLOSSOM_OWNER_PRACTICE = "1";
  assert.equal(practiceEnabled(), true);
  process.env.NODE_ENV = "production";
  assert.equal(practiceEnabled(), false);
  process.env.NODE_ENV = "development";
  for (const key of ["DATABASE_URL", "BLOSSOM_AUTH_URL", "BLOSSOM_OWNER_USER_ID", "UPSTASH_REDIS_REST_TOKEN", "RAZORPAY_KEY_ID"]) {
    process.env[key] = "configured";
    assert.equal(practiceEnabled(), false);
    delete process.env[key];
  }
});

test("production writes require an explicit HTTPS origin and matching browser context", t => {
  const env = process.env;
  process.env = { NODE_ENV: "production" };
  t.after(() => { process.env = env; });
  const command = site => security.checkMutationOrigin(new Request("https://shop.test/api/commerce/admin", {
    headers: { origin: "https://shop.test", "sec-fetch-site": site },
  }));
  for (const origin of ["", "invalid", "http://shop.test", "https://shop.test/path", "https://someone@shop.test"]) {
    process.env.BLOSSOM_APP_ORIGIN = origin;
    assert.throws(() => command("same-origin"), error => error.status === 503);
  }
  process.env.BLOSSOM_APP_ORIGIN = "https://shop.test";
  assert.throws(() => command("same-site"), error => error.status === 403);
  assert.doesNotThrow(() => command("same-origin"));
});

test("customer, owner, expiry, revocation and request limits", async t => {
  const settings = {
    BLOSSOM_AUTH_URL: "https://identity.test", BLOSSOM_AUTH_PUBLISHABLE_KEY: "test-publishable",
    BLOSSOM_OWNER_USER_ID: "owner", UPSTASH_REDIS_REST_URL: "https://limit.test", UPSTASH_REDIS_REST_TOKEN: "test-redis",
    BLOSSOM_SESSION_KEY: "11".repeat(32), BLOSSOM_APP_ORIGIN: "https://shop.test",
  };
  const previous = Object.fromEntries([...Object.keys(settings), "NODE_ENV", "BLOSSOM_TRUSTED_IP_HEADER"].map(key => [key, process.env[key]]));
  delete process.env.BLOSSOM_TRUSTED_IP_HEADER;
  process.env.NODE_ENV = "test";
  Object.assign(process.env, settings);
  const values = new Map(), counters = new Map(), jar = new Map(), grants = new Map();
  let ownerRole = true, providerAvailable = true, forceExpired = false;
  let factorAssurance = "aal2", invalidatePending = false, redisAvailable = true;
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
    const token = "test." + Buffer.from(JSON.stringify({ sub: user.id, role: "authenticated", aal, exp })).toString("base64url") + ".test";
    grants.set(token, user);
    return { access_token: token, expires_in: 1800, user: withRole(user) };
  }
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const target = new URL(url);
    const body = options.body && JSON.parse(options.body);
    if (target.origin === "https://limit.test") {
      if (!redisAvailable) return Response.json({}, { status: 503 });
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
    if (path === "factors/device/verify" && user === owner && body.code === "246802") {
      assert.equal(body.challenge_id, "challenge");
      if (invalidatePending) values.clear();
      return Response.json(grant(owner, factorAssurance));
    }
    return Response.json({}, { status: 401 });
  });

  function post(action, data = {}, origin = "https://shop.test") {
    return POST(new Request("https://shop.test/api/auth/" + action, { method: "POST", headers: { origin, "Content-Type": "application/json" }, body: JSON.stringify(data) }), { params: Promise.resolve({ action }) });
  }
  async function denied(status) { await assert.rejects(requireOwner(), err => err.status === status); }

  const ownerStatus = () => GET(new Request("https://shop.test/api/auth/owner-status"), {
    params: Promise.resolve({ action: "owner-status" }),
  });
  await denied(401);
  assert.equal((await ownerStatus()).status, 401);
  assert.equal((await post("register", { email: customer.email })).status, 200);
  assert.equal((await post("verify", { email: customer.email, code: "135790" })).status, 200);
  const first = [...jar.values()][0];
  assert.equal(first.options.httpOnly, true);
  assert.equal(first.options.sameSite, "lax");
  assert.equal(first.options.maxAge, 1800);
  assert.match(first.value, /^[a-f0-9]{64}$/);
  assert.ok(![...values.values()].some(value => value.includes("test.")));
  await denied(403);
  assert.equal((await ownerStatus()).status, 403);
  assert.equal((await post("profile", { name: "Anu" })).status, 200);
  assert.equal((await getIdentity()).name, "Anu");
  assert.equal((await post("profile", { name: "Other" }, "https://other.test")).status, 403);
  assert.equal((await post("logout")).status, 200);
  assert.equal(values.size, 0);
  await denied(401);

  const login = () => post("owner-login", { email: owner.email, password: "test-only" });
  const confirm = () => post("owner-verify", { code: "246802" });
  const cookie = () => jar.get("blossom-session");
  assert.equal((await post("verify", { email: owner.email, code: "135790" })).status, 401);
  await denied(401);
  assert.equal((await confirm()).status, 401);
  assert.equal((await login()).status, 200);
  await denied(401);
  assert.equal(await getIdentity(), null);
  assert.equal((await ownerStatus()).status, 401);
  assert.equal((await currentSession(true)).method, "owner-password");
  assert.equal((await post("profile", { name: "Incomplete" })).status, 401);
  const pending = cookie();
  assert.equal(pending.options.maxAge, 300);
  assert.equal(pending.options.sameSite, "strict");
  assert.equal((await post("owner-verify", { code: "000000" })).status, 401);
  factorAssurance = "aal1";
  assert.equal((await confirm()).status, 401);
  assert.equal(cookie(), pending);
  factorAssurance = "aal2";
  assert.equal((await confirm()).status, 200);
  const active = cookie();
  assert.notEqual(active.value, pending.value);
  assert.equal(active.options.maxAge, 900);
  assert.equal(active.options.sameSite, "strict");
  assert.deepEqual(await requireOwner(), { id: "owner" });
  const status = await ownerStatus();
  assert.equal(status.headers.get("cache-control"), "private, no-store");
  assert.deepEqual(await status.json(), { ok: true });
  assert.equal((await confirm()).status, 403);
  jar.set("blossom-session", pending);
  assert.equal(await currentSession(true), null);
  jar.set("blossom-session", active);
  providerAvailable = false;
  await denied(503);
  providerAvailable = true;
  redisAvailable = false;
  await denied(503);
  redisAvailable = true;
  ownerRole = false;
  assert.equal((await ownerStatus()).status, 401);
  await denied(401);
  ownerRole = true;
  await denied(401); // Restoring the role cannot restore a revoked cookie.
  forceExpired = true;
  assert.equal((await post("verify", { email: customer.email, code: "135790" })).status, 401);
  await denied(401);
  forceExpired = false;

  await t.test("an expired challenge cannot create a new owner session", async () => {
    counters.clear();
    assert.equal((await login()).status, 200);
    invalidatePending = true;
    assert.equal((await confirm()).status, 401);
    invalidatePending = false;
    await denied(401);
  });

  await t.test("new owner sign-in supersedes the old device and factor removal invalidates access", async () => {
    counters.clear();
    assert.equal((await login()).status, 200);
    assert.equal((await confirm()).status, 200);
    const firstDevice = cookie();
    jar.clear();
    assert.equal((await login()).status, 200);
    assert.equal((await confirm()).status, 200);
    const latest = cookie();
    jar.set("blossom-session", firstDevice);
    await denied(401);
    jar.set("blossom-session", latest);
    assert.deepEqual(await requireOwner(), { id: "owner" });
    owner.factors[0].id = "replacement";
    await denied(401);
    owner.factors[0].id = "device";
    await denied(401);
  });

  await t.test("stored records require the matching cookie and current session key", async () => {
    counters.clear();
    values.clear();
    await login();
    await confirm();
    const firstKey = [...values.keys()].find(key => key.startsWith("blossom:session:"));
    jar.clear();
    await login();
    await confirm();
    const secondKey = [...values.keys()].find(key => key.startsWith("blossom:session:") && key !== firstKey);
    const original = values.get(secondKey);
    values.set(secondKey, values.get(firstKey));
    await denied(401);
    values.set(secondKey, original);
    assert.deepEqual(await requireOwner(), { id: "owner" });
    process.env.BLOSSOM_SESSION_KEY = "22".repeat(32);
    await denied(401);
    process.env.BLOSSOM_SESSION_KEY = settings.BLOSSOM_SESSION_KEY;
    assert.equal((await post("logout")).status, 200);
    assert.equal(cookie().options.maxAge, 0);
    await denied(401);
  });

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
  counters.clear();
  const environment = process.env.NODE_ENV;
  process.env.NODE_ENV = "production";
  await assert.rejects(security.limitRequest(request, "anonymous", 5, 60), err => err.status === 503);
  await security.limitRequest(request, "account", 5, 60, "subject");
  process.env.BLOSSOM_TRUSTED_IP_HEADER = "x-real-ip";
  const from = address => new Request("https://shop.test/", { headers: { "x-real-ip": address } });
  await security.limitRequest(from("2001:db8:9:9::1"), "rotating", 1, 60);
  await assert.rejects(security.limitRequest(from("2001:db8:9:9::2"), "rotating", 1, 60), err => err.status === 429);
  await t.test("production sets and expires a Secure, HttpOnly host-only owner cookie", async () => {
    const auth = (action, data) => POST(new Request("https://shop.test/api/auth/" + action, {
      method: "POST", headers: { origin: "https://shop.test", "Content-Type": "application/json", "x-real-ip": "203.0.113.7" },
      body: JSON.stringify(data),
    }), { params: Promise.resolve({ action }) });
    const name = "__Host-blossom-session";
    assert.equal((await auth("owner-login", { email: owner.email, password: "test-only" })).status, 200);
    const response = await auth("owner-verify", { code: "246802" });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("cache-control"), "private, no-store");
    assert.deepEqual(await response.json(), { ok: true });
    assert.deepEqual(jar.get(name).options, { secure: true, httpOnly: true, sameSite: "strict", path: "/", maxAge: 900 });
    assert.deepEqual(await requireOwner(), { id: "owner" });
    assert.equal((await auth("logout", {})).status, 200);
    assert.equal(jar.get(name).options.secure, true);
    assert.equal(jar.get(name).options.maxAge, 0);
    await denied(401);
  });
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
