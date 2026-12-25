import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--disable-accelerated-2d-canvas"],
});
const errors = [],
  frames = [0.13, 0.44, 0.76, 0.13],
  cases = [
    [390, 844, 48, 76],
    [768, 1024, 64, 68],
    [1440, 900, 84, 48],
  ];
async function sample([width, height, w, h]) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce" });
  page.on("pageerror", (err) => errors.push(err.message));
  await page.goto("http://127.0.0.1:4491/motion/");
  await page.waitForSelector("canvas[data-frame]");
  await page.evaluate(
    async ({ w, h, frames }) => {
      const { painter } = await import("/src/lib/atlas/paint.ts");
      const { total } = await import("/src/lib/atlas/score.ts");
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const c = canvas.getContext("2d", { willReadFrequently: true });
      const seen = new Map(),
        repeated = [],
        idle = [],
        reverse = [];
      window.sample = (start, count) => {
        for (let i = start; i < start + count; i++) {
          const draw = painter(c, i, "FORM", 0);
          const samples = frames.map((p) => {
            draw(p);
            return new Uint32Array(c.getImageData(0, 0, w, h).data.buffer);
          });
          let a = 1,
            b = 19,
            d = 43,
            moved = 0,
            wrong = 0;
          for (let j = 0; j < samples[0].length; j++) {
            const u = samples[0][j],
              v = samples[1][j],
              z = samples[2][j];
            if (u !== samples[3][j]) wrong++;
            if (u === v && v === z) continue;
            moved++;
            a = (Math.imul(a ^ (u - v), 16777619) + j) | 0;
            b = (Math.imul(b ^ (v - z), 1000003) + j) | 0;
            d = (Math.imul(d ^ (u - z), 31) + j) | 0;
          }
          const key = [a, b, d, moved].join(".");
          if (seen.has(key)) repeated.push([seen.get(key), i]);
          if (!moved) idle.push(i);
          if (wrong) reverse.push([i, wrong]);
          seen.set(key, i);
        }
        return { total, distinct: seen.size, repeated, idle, reverse };
      };
    },
    { w, h, frames },
  );
  let result;
  for (let i = 0; i < 224000; i += 2800) {
    result = await page.evaluate((i) => window.sample(i, 2800), i);
    if ((i + 2800) % 56000 === 0)
      console.log(width, i + 2800, result.distinct, result.idle.length, result.reverse.length);
  }
  await page.close();
  return { width, height, canvas: [w, h], ...result };
}
let results;
try {
  results = await Promise.all(cases.map(sample));
} finally {
  await browser.close();
}
const report = {
  browser: browser.version(),
  frames,
  word: "FORM",
  palette: 0,
  method:
    "Changed pixel positions and signed packed RGBA deltas across three poses. Repeat compares every pixel.",
  results,
  errors,
};
fs.writeFileSync("evidence/composer.json", JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify(report).slice(0, 800));
assert.equal(errors.length, 0);
for (const r of results) {
  assert.equal(r.total, 224000);
  assert.equal(r.distinct, r.total);
  assert.equal(r.reverse.length + r.idle.length, 0);
}
