import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import test from "node:test";

const out = join(process.cwd(), "cloudflare/out");
const files = new Set(readdirSync(out, { recursive: true, withFileTypes: true })
  .filter(file => file.isFile()).map(file => relative(out, join(file.parentPath, file.name)).split(sep).join("/")));
const read = file => readFileSync(join(out, file), "utf8");
const html = [...files].filter(file => file.endsWith(".html"));
const { products } = JSON.parse(read("collection.json"));

test("the public release contains only the sample catalogue and no private endpoints", () => {
  assert.ok(products.length > 0);
  const permitted = [
    "index", "_not-found", "404", "contact", "journal", "our-story", "partnerships",
    "shop/all", "shop/checkout", "shop/help", "shop/help/delivery-returns", "shop/help/privacy", "shop/help/terms",
    ...products.map(product => "shop/product/" + product.slug),
  ];
  assert.deepEqual(html.sort(), permitted.map(path => path + ".html").sort());
  assert.ok(files.has("icon.svg"));
  for (const p of products) {
    assert.equal(p.preview, true);
    assert.ok(files.has("shop/product/" + p.slug + ".html"));
    for (const photo of p.photos) assert.ok(files.has(photo.src.slice(1)), photo.src);
  }
  for (const file of files) {
    assert.doesNotMatch(file, /^(admin|account|api|shop\/checkout\/return)\b|\.map$|(^|\/)\.env/);
    if (/\.(html|js|txt|json)$/.test(file)) {
      assert.doesNotMatch(read(file), /__Host-blossom-session|\/api\/commerce\/admin|\/api\/auth\/owner-login|postgres(ql)?:\/\/|BLOSSOM_DELIVERY_KEY|localhost:3000/, file);
    }
  }
  assert.match(read("_headers"), /X-Robots-Tag: noindex/);
  assert.match(read("_headers"), /frame-ancestors 'none'/);
});

test("long cache rules only target existing bundles", () => {
  const headers = read("_headers");
  assert.doesNotMatch(headers, /\*\n  Cache-Control:/);
  const paths = [...headers.matchAll(/^\/(\S+)\n  Cache-Control: .*immutable/gm)];
  assert.ok(paths.length > 0 && paths.length < 100);
  for (const [, path] of paths) {
    assert.ok(path.startsWith("_next/static/chunks/"), path);
    assert.ok(files.has(path), path);
  }
});

test("category and navigation arrows render as artwork, independent of phone fonts", () => {
  const section = read("index.html").match(/<section[^>]*aria-label="Shop by category"[^>]*>([\s\S]*?)<\/section>/)?.[1];
  assert.ok(section);
  const categories = [...section.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)];
  assert.equal(categories.length, 3);
  for (const [, title] of categories) {
    assert.match(title, /<svg[^>]*aria-hidden="true"[^>]*stroke="currentColor"[^>]*><path/);
  }
  for (const path of files) {
    if (/\.(html|css)$/.test(path)) assert.doesNotMatch(read(path), /[\u2190-\u2199\u27a1\ufe0f]/u, path);
  }
});

test("the shirt guide and its three labelled controls are in the initial HTML", () => {
  const doc = read("journal.html");
  assert.match(doc, /id="material-care"/);
  for (const measurement of ["chest", "length", "sleeve"]) {
    const id = measurement + "-direction";
    assert.ok(doc.includes('aria-describedby="' + id + '"'));
    assert.ok(doc.includes('id="' + id + '"'));
  }
  const shirt = products.find(p => p.category === "Shirts");
  assert.match(read("shop/product/" + shirt.slug + ".html"), /href="\/journal#material-care"/);
});

test("Next navigation segments follow the browser filename convention on every OS", () => {
  for (const path of files) assert.doesNotMatch(path, /__next\..*\/.*\.txt$/);
  assert.ok(files.has("shop/all/__next.shop.all.__PAGE__.txt"));
  assert.ok(files.has("shop/product/" + products[0].slug + "/__next.shop.product.$d$slug.__PAGE__.txt"));
});

test("every document authorizes its own inline scripts and excludes external script hosts", () => {
  for (const file of html) {
    const doc = read(file);
    const policy = doc.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/i)?.[1];
    assert.ok(policy, file);
    assert.match(policy, /script-src 'self' (?:'sha256-[A-Za-z0-9+/=]+' ?)+;/);
    assert.match(policy, /script-src-attr 'none'/);
    for (const [, attrs, script] of doc.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      if (attrs.includes("src=")) assert.match(attrs, /src="\/_next\/static\//);
      else if (script) {
        const hash = createHash("sha256").update(script.replace(/\r\n?/g, "\n")).digest("base64");
        assert.ok(policy.includes("'sha256-" + hash + "'"), file);
      }
    }
  }
});

test("published links, anchors and local assets resolve and pages have readable headings", () => {
  for (const file of html) {
    const doc = read(file);
    assert.match(doc, /<title>[^<]+<\/title>/, file);
    assert.doesNotMatch(doc, /<link[^>]+rel="canonical"/);
    assert.doesNotMatch(doc, /<input[^>]*type="(?:email|password|tel)"/);
    assert.match(doc, /<h1\b/, file);
    assert.doesNotMatch(doc, /href="\/(admin|account)(?:[/"?#]|$)/);
    for (const [, href] of doc.matchAll(/<(?:a|img|link|script)\b[^>]*?\b(?:src|href)="([/#][^"]*)"/g)) {
      const { pathname, hash } = new URL(href.replaceAll("&amp;", "&"), "https://example.test/" + file);
      const name = decodeURIComponent(pathname.slice(1)) || "index.html";
      const destination = files.has(name) ? name : name + ".html";
      assert.ok(files.has(destination), file + " links to missing " + href);
      if (hash) assert.ok(read(destination).includes('id="' + hash.slice(1) + '"'), file + " links to missing " + href);
    }
  }
});
