import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const strips = [],
  duplicates = [],
  seen = new Map(),
  idle = [],
  errors = [];
const times = [0.11, 0.32, 0.54, 0.71, 0.87];
const directory = "static/motion-index";
let contact;
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  page.on("pageerror", (err) => errors.push(err.message));
  await page.goto("http://127.0.0.1:4491/motion/");
  await page.waitForSelector("canvas[data-frame]", { timeout: 10000 });
  await page.evaluate(async () => {
    const { studies } = await import("/src/lib/motion/catalog.ts");
    const { prepare, draw } = await import("/src/lib/motion/render.ts");
    const canvas = (w, h) => {
      const el = document.createElement("canvas");
      el.width = w;
      el.height = h;
      return el;
    };
    const slide = canvas(252, 144),
      sheet = canvas(2016, 144),
      thumb = canvas(42, 24),
      proof = canvas(1680, 1152);
    const ctx = thumb.getContext("2d", { willReadFrequently: true });
    window.proof = proof;
    window.strip = async (n, times) => {
      const samples = [];
      for (let i = 0; i < 8; i++) {
        const s = studies[n * 8 + i + 96];
        await prepare(s.id);
        draw(slide, s, 0.485);
        sheet.getContext("2d").drawImage(slide, i * 252, 0);
        if (i === (n * 3 + Math.floor(n / 10)) % 8)
          proof.getContext("2d").drawImage(slide, (n % 10) * 168, Math.floor(n / 10) * 96, 168, 96);
        let prev,
          delta = [];
        for (const p of times) {
          draw(slide, s, p, "MOTION", 2);
          ctx.drawImage(slide, 0, 0, 42, 24);
          const pixels = ctx.getImageData(0, 0, 42, 24).data;
          if (prev)
            for (let j = 0; j < pixels.length; j += 4) delta.push(Math.abs(pixels[j] - prev[j]));
          prev = pixels;
        }
        samples.push({
          key: s.key,
          signature: btoa(String.fromCharCode(...delta)),
          total: delta.reduce((a, b) => a + b, 0),
        });
      }
      return { samples, data: sheet.toDataURL("image/webp", 0.85).split(",")[1] };
    };
  });
  for (let n = 0; n < 120; n++) {
    const { samples, data } = await page.evaluate((args) => window.strip(...args), [n, times]);
    strips.push(Buffer.from(data, "base64"));
    for (const { key, signature, total } of samples) {
      if (seen.has(signature)) duplicates.push([seen.get(signature), key]);
      if (!total) idle.push(key);
      seen.set(signature, key);
    }
  }
  contact = await page.evaluate(() => window.proof.toDataURL("image/jpeg", 0.9).split(",")[1]);
} finally {
  await browser.close();
}
const results = {
  frames: times,
  normalizedText: "MOTION",
  palette: 2,
  sample: "42 × 24 absolute red-channel differences between successive frames",
  distinct: seen.size,
  duplicates,
  idle,
  errors,
};
console.log(results);
assert.deepEqual(errors, []);
assert.equal(seen.size, 960);
assert.deepEqual(idle, []);
for (const [n, strip] of strips.entries()) {
  const name = directory + "/strip-" + n + ".webp";
  if (!fs.existsSync(name) || !strip.equals(fs.readFileSync(name))) fs.writeFileSync(name, strip);
}
fs.writeFileSync("evidence/editions.jpg", Buffer.from(contact, "base64"));
fs.writeFileSync("evidence/editions.json", JSON.stringify(results, null, 2) + "\n");
