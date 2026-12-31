import fs from "node:fs";
import { resolve, join } from "node:path";
import { execFileSync } from "node:child_process";
const batch = process.argv[2];
if (!["paper", "volume"].includes(batch)) throw Error("Expected paper or volume");
const output = resolve(`build/offline/${batch}-dist`);
fs.mkdirSync(".svelte-kit", { recursive: true });
const tmp = fs.mkdtempSync(resolve(".svelte-kit", batch + "-"));
try {
  for (const file of [
    "package.json",
    "tsconfig.json",
    "src/app.html",
    "src/lib/flagships/timeline.ts",
    "src/lib/editions",
    "src/routes/" + batch,
    "static/" + batch + "-art",
  ]) {
    fs.mkdirSync(join(tmp, file, ".."), { recursive: true });
    fs.cpSync(file, join(tmp, file), { recursive: true, filter: (f) => !f.endsWith(".test.ts") });
  }
  fs.writeFileSync(
    join(tmp, "vite.config.ts"),
    'import adapter from "@sveltejs/adapter-static";import {sveltekit} from "@sveltejs/kit/vite";export default {plugins:[sveltekit({adapter:adapter(),prerender:{concurrency:18,crawl:false}})]}',
  );
  execFileSync(resolve("node_modules/.bin/vp"), ["build"], {
    cwd: tmp,
    stdio: "inherit",
    env: { ...process.env, NODE_OPTIONS: "--max-old-space-size=10240" },
  });
  const dir = join(tmp, "build");
  if (!fs.existsSync(join(dir, batch, "index.html"))) throw Error("missing lead");
  const run = {
    stdio: "inherit",
    env: { ...process.env, EDITION_OUTPUT: dir, EDITION_BATCH: batch },
  };
  execFileSync(process.execPath, ["evidence/editions-inventory.mjs"], run);
  execFileSync("python3", ["evidence/editions-package.py"], run);
  fs.mkdirSync(resolve(output, ".."), { recursive: true });
  const prior = join(tmp, "prior");
  if (fs.existsSync(output)) {
    // Only rotate a previously generated release of this collection.
    if (
      !fs.existsSync(join(output, batch + ".zip")) ||
      !fs.readFileSync(join(output, "START.txt"), "utf8").includes("/" + batch + "/")
    )
      throw Error("Destination is not an edition release");
    fs.renameSync(output, prior);
  }
  try {
    fs.renameSync(dir, output);
  } catch (e) {
    if (fs.existsSync(prior)) fs.renameSync(prior, output);
    throw e;
  }
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
