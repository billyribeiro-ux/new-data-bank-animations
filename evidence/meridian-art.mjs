import { build } from "vite";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { total, edition } from "../src/lib/meridian/catalog.ts";
const result = await build({
  configFile: false,
  publicDir: false,
  logLevel: "error",
  build: {
    write: false,
    target: "es2022",
    lib: { entry: "src/lib/overture/art.ts", name: "art", formats: ["iife"] },
  },
});
const b = await chromium.launch({ channel: "chrome" });
try {
  const hashes = new Set(),
    sequence = createHash("sha256"),
    ordered = Array(total);
  let minimum = Infinity;
  async function render(offset) {
    const p = await b.newPage();
    await p.route("http://127.0.0.1:4512/**", (r) =>
      r.fulfill({ contentType: "text/html", body: "<html></html>" }),
    );
    await p.goto("http://127.0.0.1:4512/");
    await p.addScriptTag({ content: (Array.isArray(result) ? result[0] : result).output[0].code });
    for (let start = offset; start < total; start += 400) {
      const items = Array.from({ length: 100 }, (_, j) => {
        const { look, subject, style, seed } = edition(start + j);
        return { look, subject, style, seed };
      });
      const results = await p.evaluate(async (items) => {
        const c = document.createElement("canvas");
        c.width = c.height = 96;
        const ctx = c.getContext("2d", { willReadFrequently: true });
        return Promise.all(
          items.map(async (s) => {
            window.art.paint(c, s);
            const data = ctx.getImageData(0, 0, 96, 96).data;
            let pixels = 0;
            for (let j = 3; j < data.length; j += 4) if (data[j] > 80) pixels++;
            const sum = await crypto.subtle.digest("SHA-256", data);
            return [
              pixels,
              Array.from(new Uint8Array(sum), (b) => b.toString(16).padStart(2, "0")).join(""),
            ];
          }),
        );
      }, items);
      let ix = start;
      for (const [active, hash] of results) {
        minimum = Math.min(active, minimum);
        hashes.add(hash);
        ordered[ix++] = hash;
      }
      if (start % 1000 === 0) console.log(start, hashes.size, minimum);
    }
    await p.close();
  }
  await Promise.all([0, 100, 200, 300].map(render));
  for (const hash of ordered) sequence.update(hash);
  assert.equal(hashes.size, total);
  assert(minimum > 20);
  const stats = {
    method:
      "Use Chrome to draw every opening canvas with the thumbnail renderer at time zero, without text. Count pixels with alpha above 80. Hash RGBA buffers with SHA-256 and count distinct digests. This detects identical frames, not perceived similarity.",
    size: 96,
    sites: total,
    hashes: hashes.size,
    minimum,
    sequence: sequence.digest("hex"),
  };
  console.log(stats);
  writeFileSync("evidence/meridian-art.json", JSON.stringify(stats, null, 2) + "\n");
} finally {
  await b.close();
}
