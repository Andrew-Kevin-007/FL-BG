import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

// Compare a deployment with the exact files just built. Only public GET requests are used.
const origin = process.env.BLOSSOM_SHARE_ORIGIN;
if (!origin || !origin.startsWith("https://") || new URL(origin).origin !== origin)
  throw new Error("Set BLOSSOM_SHARE_ORIGIN to the HTTPS origin used to build the catalogue.");

const out = join(process.cwd(), "cloudflare/out");
const local = name => readFileSync(join(out, name));
async function check(path, status, file) {
  const response = await fetch(origin + path, { redirect: "manual", signal: AbortSignal.timeout(15000) });
  assert.equal(response.status, status, path);
  if (status === 301) {
    assert.equal(new URL(response.headers.get("location"), origin).pathname, file);
  } else {
    assert.match(response.headers.get("x-robots-tag") ?? "", /noindex/, path);
    assert.equal(response.headers.get("x-frame-options"), "DENY", path);
    assert.equal(response.headers.get("x-content-type-options"), "nosniff", path);
  }
  if (status === 404) assert.doesNotMatch(response.headers.get("cache-control") ?? "", /immutable/);
  if (status === 200) {
    const bytes = Buffer.from(await response.arrayBuffer());
    assert.ok(local(file).equals(bytes), "Public file differs from this build at " + path);
  } else await response.body?.cancel();
}

async function checkBatch(items, verify) {
  for (let i = 0; i < items.length; i += 3) await Promise.all(items.slice(i, i + 3).map(verify));
}

const chunks = new Set();
const pages = readdirSync(out, { recursive: true })
  .filter(file => file.endsWith(".html") && !["404.html", "_not-found.html"].includes(file));
assert.ok(pages.includes("index.html"));
await checkBatch(pages, async file => {
  const path = file === "index.html" ? "/" : "/" + file.slice(0, -5).replaceAll("\\", "/");
  await check(path, 200, file);
  for (const [, src] of local(file).toString().matchAll(/(?:href|src)="(\/_next\/static\/[^"?]+\.(?:css|js))"/g))
    chunks.add(src);
});
assert.ok(chunks.size > 0);
await checkBatch([...chunks], path => check(path, 200, path.slice(1)));
for (const file of ["collection.json", "shop/all/__next.shop.all.__PAGE__.txt", "robots.txt"])
  await check("/" + file, 200, file);
for (const path of ["/admin", "/account", "/api/commerce/admin", "/api/checkout", "/_next/static/chunks/missing-release.js"])
  await check(path, 404);
for (const [from, to] of [["/about", "/our-story"], ["/shop", "/shop/all"], ["/favicon.ico", "/icon.svg"]])
  await check(from, 301, to);
console.log("Verified " + pages.length + " public pages, " + chunks.size + " scripts and styles, catalogue, navigation, headers and private route exclusions.");
