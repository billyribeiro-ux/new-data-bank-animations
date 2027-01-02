// Run at the repository root. Keep the full legacy export and all existing previews intact.
import { cpSync, existsSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";
mkdirSync(".vite", { recursive: true });
const dir = process.argv[2] || mkdtempSync(".vite/studies-");
if (
  !/^\.vite\/studies-[a-zA-Z0-9]+$/.test(dir) ||
  (process.argv[2] && !existsSync(dir + "/.study-stage"))
)
  throw Error("Expected the study staging directory from a previous run");
writeFileSync(dir + "/.study-stage", "Temporary Vite build");
for (const entry of [
  "package.json",
  "tsconfig.json",
  "src/app.html",
  ...[
    "velodrome",
    "blackwater",
    "proofs",
    "atlas50",
    "motion-desk",
    "broadsheet",
    "carbon",
    "backstretch-pass",
  ].map((d) => "src/routes/" + d),
  ...["atlas50", "proofs", "broadsheet", "carbon"].map((d) => "src/lib/" + d),
  ...["velodrome", "blackwater", "proofs", "atlas50", "broadsheet", "carbon"].map(
    (d) => "static/" + d,
  ),
])
  cpSync(entry, dir + "/" + entry, {
    recursive: true,
    filter: (src) => !src.endsWith(".DS_Store"),
  });
writeFileSync(
  dir + "/vite.config.ts",
  `
import {defineConfig} from "vite-plus";
import adapter from "@sveltejs/adapter-static";
import {sveltekit} from "@sveltejs/kit/vite";
export default defineConfig({plugins:[sveltekit({adapter:adapter()})]});`,
);
console.log("Staging directory", dir);
const build = spawnSync(resolve("node_modules/.bin/vp"), ["build"], { cwd: dir, stdio: "inherit" });
process.exitCode = build.status ?? 1;
