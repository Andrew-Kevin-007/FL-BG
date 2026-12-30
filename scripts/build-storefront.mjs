import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const target = join(root, "cloudflare/out");
const scratch = join(root, ".cloudflare");
mkdirSync(scratch, { recursive: true });
const project = mkdtempSync(join(scratch, "storefront-"));

// Export a disposable copy. Do not modify the full app or expose any backend entry points.
const skip = new Set([
  "app/api", "app/(site)/account", "app/(site)/admin", "app/shop/checkout/return", "app/shop/page.tsx",
  "app/sitemap.ts", "components/admin", "components/account", "lib/auth", "lib/email/actions.ts",
]);
const publicFiles = /^(?:blossom-logo\.svg|fonts\/[\w.-]+\.(?:ttf|woff2|txt)|(?:preview|campaign)\/[\w-]+\.webp)$/;
function include(path) {
  const name = relative(root, path).split(sep).join("/");
  if (name.startsWith("public/")) {
    return ["public/fonts", "public/campaign", "public/preview"].includes(name) || publicFiles.test(name.slice(7));
  }
  return !skip.has(name);
}

function build() {
  for (const dir of ["app", "components", "lib", "styles", "public"]) {
    cpSync(join(root, dir), join(project, dir), { recursive: true, filter: include });
  }
  cpSync(join(root, "cloudflare/catalogue"), project, { recursive: true });
  cpSync(join(root, "package.json"), join(project, "package.json"));
  const tsconfig = JSON.parse(readFileSync(join(root, "tsconfig.json"), "utf8"));
  // The main build checks merchant-only modules. Check the reachable public tree here.
  tsconfig.include = ["next-env.d.ts", "app/**/*.ts", "app/**/*.tsx", ".next/types/**/*.ts", ".next/dev/types/**/*.ts"];
  writeFileSync(join(project, "tsconfig.json"), JSON.stringify(tsconfig));

  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) =>
    /^(PATH|PATHEXT|SYSTEMROOT|WINDIR|COMSPEC|TEMP|TMP|HOME|USERPROFILE|LOCALAPPDATA|APPDATA|PROCESSOR_ARCHITECTURE|NUMBER_OF_PROCESSORS)$/i.test(name)));
  const result = spawnSync(process.execPath, [join(root, "node_modules/next/dist/bin/next"), "build"], {
    cwd: project, stdio: "inherit", env: {
      ...env, NODE_ENV: "production", NEXT_TELEMETRY_DISABLED: "1", NEXT_PUBLIC_BLOSSOM_CATALOGUE_ONLY: "1",
      BLOSSOM_SHARE_ORIGIN: process.env.BLOSSOM_SHARE_ORIGIN ?? "",
    },
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error("The public export failed. Nothing was deployed.");
}

// Each HTML document authorizes exactly the inline Next runtime scripts emitted at build time.
function secureOutput(out) {
  const files = readdirSync(out, { recursive: true, withFileTypes: true }).filter(entry => entry.isFile());
  const headers = [
    "/*",
    "  X-Content-Type-Options: nosniff",
    "  X-Frame-Options: DENY",
    "  Strict-Transport-Security: max-age=31536000",
    "  Referrer-Policy: strict-origin-when-cross-origin",
    "  Cross-Origin-Opener-Policy: same-origin",
    "  Cross-Origin-Resource-Policy: same-origin",
    "  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()",
    "  X-Robots-Tag: noindex, nofollow, noarchive",
    "  Content-Security-Policy: frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'self'",
  ];
  let cached = 0;
  for (const file of files) {
    const path = join(file.parentPath, file.name);
    const name = relative(out, path).split(sep).join("/");
    if (/^(?:api|admin|account)(?:[./]|$)|(?:^|\/)\.env|\.map$|\/server\//.test(name))
      throw new Error("Unexpected file in public export: " + name);
    // Next 16 uses dots in segment prefetch URLs. Its Windows export can leave backslashes
    // as directory separators after the __next. prefix. Normalize only the generated suffix.
    const segment = name.match(/^(.*?)(?:__next\.)(.*\/.*\.txt)$/);
    if (segment) {
      const destination = join(out, segment[1] + "__next." + segment[2].replaceAll("/", "."));
      if (existsSync(destination)) throw new Error("Duplicate navigation segment: " + name);
      renameSync(path, destination);
    }
    // Wildcards also cache missing files during a rollout. Only give known hashes a long
    // lifetime. Leave space in Cloudflare's 100-rule limit and revalidate other resources.
    if (cached < 90 && /^_next\/static\/chunks\/[\w.-]+\.(?:css|js)$/.test(name)) {
      headers.push("/" + name, "  Cache-Control: public, max-age=31536000, immutable");
      cached++;
    }
    if (!name.endsWith(".html")) continue;
    const html = readFileSync(path, "utf8");
    const hashes = new Set();
    for (const [, attributes, script] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      if (script && !/\bsrc=/.test(attributes))
        hashes.add("'sha256-" + createHash("sha256").update(script.replace(/\r\n?/g, "\n")).digest("base64") + "'");
    }
    const policy = [
      "default-src 'none'", "script-src 'self' " + [...hashes].join(" "), "script-src-attr 'none'",
      "style-src 'self' 'unsafe-inline'", "font-src 'self'", "connect-src 'self'",
      "img-src 'self' data: blob:", "media-src 'self'", "manifest-src 'self'",
      "object-src 'none'", "base-uri 'none'", "form-action 'self'",
    ].join("; ");
    // A document policy also covers alternate paths and 404s. Frame protection lives in _headers.
    if (!html.includes("<head>")) throw new Error("Missing head in " + name);
    writeFileSync(path, html.replace("<head>", '<head><meta http-equiv="Content-Security-Policy" content="' + policy + '"/>'));
  }
  writeFileSync(join(out, "_headers"), headers.join("\n") + "\n");
  writeFileSync(join(out, "_redirects"), "/about /our-story 301\n/shop /shop/all 301\n/favicon.ico /icon.svg 301\n");
}

try {
  build();
  const out = join(project, "out");
  secureOutput(out);
  if (existsSync(target)) {
    if (!existsSync(join(target, "_headers")) || !existsSync(join(target, "collection.json")))
      throw new Error("Refusing to replace an unrecognized output directory.");
    rmSync(target, { recursive: true });
  }
  cpSync(out, target, { recursive: true });
  console.log("Public catalogue ready in " + resolve(target));
} finally {
  rmSync(project, { recursive: true, force: true });
}
