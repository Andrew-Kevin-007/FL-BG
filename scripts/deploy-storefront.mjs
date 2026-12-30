import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import { fileURLToPath } from "node:url";

// Keep both releases' hashed assets available while Cloudflare switches versions.
// Only use a locally recorded, verified public export for the preceding release.
const root = fileURLToPath(new URL("../", import.meta.url));
const dir = join(root, "cloudflare");
const out = join(dir, "out");
const releases = join(dir, ".releases");
const pointer = join(releases, "current");
const mode = process.argv[2];
assert.ok(["--dry-run", "--publish", "--record"].includes(mode));
const live = mode !== "--dry-run";
const origin = process.env.BLOSSOM_SHARE_ORIGIN;
if (live) assert.ok(origin && new URL(origin).origin === origin && origin.startsWith("https://"),
  "Set BLOSSOM_SHARE_ORIGIN to the HTTPS origin of this deployment.");
const files = path => readdirSync(path, { recursive: true, withFileTypes: true })
  .filter(f => {
    assert.ok(f.isFile() || f.isDirectory(), "Unexpected link in export");
    return f.isFile();
  }).map(f => relative(path, join(f.parentPath, f.name))).sort();

function digest(path) {
  const hash = createHash("sha256");
  for (const name of files(path))
    hash.update(JSON.stringify([name, createHash("sha256").update(readFileSync(join(path, name))).digest("hex")]));
  return hash.digest("hex");
}

function run(args, cwd = root) {
  const child = spawnSync(process.execPath, args, { cwd, stdio: "inherit" });
  if (child.error) throw child.error;
  if (child.status !== 0) throw new Error("Release step failed. Check the output above.");
}

function deploy(path) {
  const args = ["node_modules/cf/bin/cf", "deploy", relative(dir, path)];
  run([...args, "--dry-run"], dir);
  if (live) run(args, dir);
}

async function verify(path, expected) {
  const response = await fetch(origin + path, { redirect: "manual", signal: AbortSignal.timeout(15000) });
  assert.equal(response.status, 200, path);
  assert.ok(expected.equals(Buffer.from(await response.arrayBuffer())), "Different release at " + path);
}

async function duringRollout(check) {
  const deadline = Date.now() + 120000;
  for (;;) {
    try { return await check(); }
    catch (error) {
      if (Date.now() >= deadline) throw error;
      console.log("Waiting for the release to reach this location.", error.message.split("\n")[0]);
      await wait(5000);
    }
  }
}

run(["--test", "tests/storefront.test.mjs"]);
mkdirSync(releases, { recursive: true });
const id = digest(out);
const work = mkdtempSync(join(releases, "prepare-"));
try {
  if (mode !== "--record") {
    if (existsSync(pointer)) {
      const previousId = readFileSync(pointer, "utf8");
      assert.match(previousId, /^[a-f0-9]{64}$/);
      const previous = join(releases, previousId);
      assert.equal(digest(previous), previousId, "Stored public export changed");
      if (live) await verify("/", readFileSync(join(previous, "index.html")));
      const stage = join(work, "stage");
      const release = join(work, "release");
      cpSync(previous, stage, { recursive: true });
      cpSync(out, release, { recursive: true });
      const assets = "_next/static";
      const added = [];
      for (const name of files(join(out, assets))) {
        const file = join(assets, name);
        if (existsSync(join(previous, file))) {
          assert.ok(readFileSync(join(previous, file)).equals(readFileSync(join(out, file))), "Asset path reused: " + file);
        } else added.push(file);
      }
      if (added.length) {
        cpSync(join(out, assets), join(stage, assets), { recursive: true });
        cpSync(join(out, "_headers"), join(stage, "_headers"));
        deploy(stage);
        if (live) await duringRollout(async () => {
          for (const file of added) await verify("/" + file.replaceAll("\\", "/"), readFileSync(join(out, file)));
        });
      }
      cpSync(join(previous, assets), join(release, assets), { recursive: true });
      deploy(release);
    } else {
      console.log("No local release history. Publishing a single public export.");
      deploy(out);
    }
  }
  if (live) {
    // Different requests can reach different Worker versions during the cutover.
    // Recheck the complete set before recording, even after the homepage has updated.
    await duringRollout(() => run(["scripts/check-storefront.mjs"]));
    assert.equal(digest(out), id, "Export changed during publication");
    cpSync(out, join(releases, id), { recursive: true });
    writeFileSync(pointer, id);
    console.log("Recorded the verified public export for the next rollout.");
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}
