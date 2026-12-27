import { build } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import fs from "node:fs";
const res = await build({
  configFile: false,
  publicDir: false,
  plugins: [svelte({ compilerOptions: { css: "injected" } })],
  define: { "process.env.NODE_ENV": '"production"' },
  build: {
    write: false,
    target: "es2022",
    minify: true,
    lib: { entry: "src/lib/relay/offline.ts", name: "Relay", formats: ["iife"] },
  },
});
const { output } = Array.isArray(res) ? res[0] : res;
if (output.length !== 1 || !output[0].code.includes("canvas") || /<\/script/i.test(output[0].code))
  throw Error("Player bundle is not self-contained");
fs.writeFileSync("static/relay/player.js", output[0].code);
