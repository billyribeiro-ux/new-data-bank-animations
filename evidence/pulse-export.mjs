import fs from "node:fs";
import { build } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const res = await build({
  configFile: false,
  publicDir: false,
  logLevel: "warn",
  plugins: [svelte({ compilerOptions: { css: "injected" } })],
  define: { "process.env.NODE_ENV": '"production"' },
  build: {
    target: "es2022",
    write: false,
    minify: true,
    lib: { entry: "evidence/pulse-entry.ts", name: "Pulse", formats: ["iife"] },
  },
});
const { output } = Array.isArray(res) ? res[0] : res;
const js = output.find((f) => f.type === "chunk").code,
  css = output.find((f) => f.fileName.endsWith(".css")).source;
assert(!/url\((?!["']?data:)/.test(css));
const html =
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="data:,"><title>Pulse</title><style id="pulse-css">' +
  css +
  '</style></head><body><script id="pulse-engine">' +
  js.replaceAll("</script", "<\\/script") +
  "</script></body></html>";
fs.writeFileSync("static/pulse.html", html);
fs.mkdirSync("build/pulse", { recursive: true });
const path = "build/pulse/index.html";
if (!fs.existsSync(path) || fs.readFileSync(path, "utf8").includes('id="pulse-engine"'))
  fs.writeFileSync(path, html);
console.log(html.length, createHash("sha256").update(html).digest("hex"));
