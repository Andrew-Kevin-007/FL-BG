import { once } from "node:events";
import { createServer } from "node:http";
import assert from "node:assert/strict";
import { after, before, test } from "node:test";

let app, server, base;

before(async () => {
  // Use the production build, but isolate it from the developer's merchant integrations.
  Object.assign(process.env, {
    NODE_ENV: "production", NEXT_TELEMETRY_DISABLED: "1", BLOSSOM_OWNER_PRACTICE: "1",
    DATABASE_URL: "", BLOSSOM_AUTH_URL: "", UPSTASH_REDIS_REST_URL: "", RAZORPAY_KEY_ID: "",
    BLOSSOM_PUBLIC_URL: "", BLOSSOM_APP_ORIGIN: "", BLOSSOM_OWNER_USER_ID: "",
  });
  const { default: next } = await import("next");
  app = next({ dev: false, hostname: "127.0.0.1" });
  await app.prepare();
  server = createServer(app.getRequestHandler());
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  base = "http://127.0.0.1:" + server.address().port;
});

after(async () => {
  server?.close();
  await app?.close();
});

async function read(path, status = 200) {
  const response = await fetch(base + path, { redirect: "manual", signal: AbortSignal.timeout(10000) });
  assert.equal(response.status, status, path);
  const headers = response.headers;
  assert.match(headers.get("cache-control"), /private, no-store/, path);
  assert.equal(headers.get("x-content-type-options"), "nosniff");
  assert.equal(headers.get("x-frame-options"), "DENY");
  return { headers, body: await response.text() };
}

test("page scripts use a fresh matching nonce on every response", async () => {
  const seen = new Set();
  for (const path of ["/", "/", "/shop/all", "/shop/product/product-01", "/shop/checkout"]) {
    const { headers, body } = await read(path);
    const policy = headers.get("content-security-policy");
    const nonce = policy.match(/'nonce-([^']+)'/)?.[1];
    assert.ok(nonce && !seen.has(nonce), path);
    seen.add(nonce);
    assert.match(policy, /'strict-dynamic'/);
    assert.doesNotMatch(policy, /script-src [^;]*'unsafe-(inline|eval)'/);
    const scripts = [...body.matchAll(/<script\b[^>]*>/g)];
    assert.ok(scripts.length);
    for (const [script] of scripts) assert.ok(script.includes('nonce="' + nonce + '"'), path);
  }
});

test("production never opens a practice desk and hides protected data from guests", async () => {
  const owner = await read("/admin");
  assert.match(owner.body, /Owner access is currently unavailable/);
  for (const path of ["/account", "/admin", "/shop/checkout", "/api/commerce/admin",
    "/api/commerce/orders", "/api/auth/owner-status"]) {
    const api = path.startsWith("/api/");
    const { headers, body } = await read(path, api ? 401 : 200);
    assert.equal(headers.get("referrer-policy"), "no-referrer");
    assert.match(headers.get("x-robots-tag"), /noindex/);
    if (api) assert.deepEqual(Object.keys(JSON.parse(body)), ["error"]);
  }
});

test("the payment API stays closed without merchant services", async () => {
  const { body } = await read("/api/checkout");
  assert.deepEqual(JSON.parse(body), { available: false, shipping: null });
});
