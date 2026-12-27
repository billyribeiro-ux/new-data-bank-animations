import { build } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import fs from "node:fs";
import assert from "node:assert/strict";
import { zipSync, strToU8 } from "fflate";
import { createHash } from "node:crypto";
import { model } from "./vista-model.mjs";
const { total, project, art } = model;
const res = await build({
  configFile: false,
  publicDir: false,
  plugins: [svelte({ compilerOptions: { css: "injected" } })],
  logLevel: "error",
  define: { "process.env.NODE_ENV": '"production"' },
  build: {
    target: "es2022",
    write: false,
    minify: true,
    lib: { entry: "evidence/vista-entry.ts", name: "Vista", formats: ["iife"] },
  },
});
const { output } = Array.isArray(res) ? res[0] : res;
const js = output.find((f) => f.type === "chunk").code,
  css = output.find((f) => f.fileName.endsWith(".css")).source;
assert(!/url\((?!["']?data:)/.test(css));
const app = {
  "vista/index.html": strToU8(
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><link rel="stylesheet" href="app.css"><title>Vista</title></head><body><script src="app.js"></script></body></html>',
  ),
  "vista/app.js": strToU8(js),
  "vista/app.css": strToU8(css),
};
const folder = "build/vista";
fs.mkdirSync(folder, { recursive: true });
// Keep an existing SvelteKit page intact while making the portable ZIP.
if (!fs.existsSync(folder + "/index.html") || fs.existsSync(folder + "/app.js")) {
  for (const [name, data] of Object.entries(app)) fs.writeFileSync("build/" + name, data);
}
if (!process.argv.includes("--quick")) {
  const assets = new Set();
  for (let id = 0; id < total; id++) {
    const s = project(id);
    for (let i = 0; i < 48; i++) assets.add(art(s, i).slice(3));
  }
  for (const path of assets) {
    const bytes = fs.readFileSync("static/" + path);
    app[path] = bytes;
    if (!fs.existsSync("build/" + path)) {
      fs.mkdirSync("build/" + path.split("/")[0], { recursive: true });
      fs.copyFileSync("static/" + path, "build/" + path);
    }
    assert(bytes.equals(fs.readFileSync("build/" + path)), path);
  }
  const archive = zipSync(app, { mtime: new Date(2026, 11, 27, 12), level: 0 });
  fs.mkdirSync("build/offline", { recursive: true });
  fs.writeFileSync("build/offline/vista.zip", archive);
  const report = {
    method:
      "Bundle the Svelte application with local fonts and all artwork referenced by the route generator. Open vista/index.html after extraction.",
    assets: assets.size,
    bytes: archive.length,
    sha256: createHash("sha256").update(archive).digest("hex"),
  };
  fs.writeFileSync("evidence/vista-export.json", JSON.stringify(report, null, 2) + "\n");
  console.log(report);
}
