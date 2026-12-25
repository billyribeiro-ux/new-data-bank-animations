import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--disable-accelerated-2d-canvas"],
});
const errors = [],
  results = [];
async function check(width, height) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce" });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("http://127.0.0.1:4491/motion/");
  await page.waitForSelector("canvas[data-frame]");
  await page.evaluate(async () => {
    const { draw, prepare } = await import("/src/lib/motion/render.ts");
    const { studies } = await import("/src/lib/motion/catalog.ts");
    function canvas(w, h) {
      const el = document.createElement("canvas");
      el.width = w;
      el.height = h;
      return el;
    }
    const el = canvas(216, 120);
    const grid = canvas(1600, 1800),
      stage = grid.getContext("2d");
    const small = canvas(36, 20),
      ctx = small.getContext("2d", { willReadFrequently: true });
    const keys = new Map(),
      bad = [],
      duplicates = [];
    window.grid = grid;
    window.batch = async (start) => {
      for (let id = start; id < start + 500; id++) {
        const item = studies[id];
        await prepare(id);
        const poster = document.querySelector(".poster");
        el.height = Math.round((el.width * poster.clientHeight) / poster.clientWidth);
        const frames = [0.12, 0.41, 0.77, 0.12].map((p) => {
          draw(el, item, p, "MOTION", 2);
          ctx.drawImage(el, 0, 0, 36, 20);
          return ctx.getImageData(0, 0, 36, 20).data;
        });
        const delta = [];
        let reverse = 0;
        for (let j = 0; j < frames[0].length; j += 4) {
          for (let c = j; c < j + 3; c++) {
            if (Math.abs(frames[0][c] - frames[3][c]) > 4) reverse++;
            delta.push(
              Math.abs(frames[0][c] - frames[1][c]),
              Math.abs(frames[1][c] - frames[2][c]),
            );
          }
        }
        const key = btoa(String.fromCharCode(...delta));
        if (keys.has(key)) duplicates.push([keys.get(key), item.key]);
        keys.set(key, item.key);
        if (reverse || !delta.some((v) => v > 4)) bad.push([item.key, reverse]);
        if (innerWidth === 1440 && (id - start) % 50 === (Math.floor((id - 1056) / 50) * 17) % 50) {
          el.height = 122;
          draw(el, item, 0.38);
          stage.drawImage(el, Math.floor((id - start) / 50) * 160, (item.group - 24) * 90, 160, 90);
        }
      }
      return { distinct: keys.size, bad, duplicates };
    };
  });
  let data;
  for (let start = 1056; start < 11056; start += 500) {
    data = await page.evaluate((start) => window.batch(start), start);
    if ((start - 1056) % 2500 === 0) console.log(width, start);
  }
  if (width === 1440) {
    const uri = await page.evaluate(() => window.grid.toDataURL("image/jpeg", 0.91).split(",")[1]);
    fs.writeFileSync("evidence/studio.jpg", Buffer.from(uri, "base64"));
  }
  results.push({ width, height, ...data });
  await page.close();
}
try {
  await Promise.all([check(390, 844), check(768, 1024), check(1440, 900)]);
} finally {
  await browser.close();
}
results.sort((a, b) => a.width - b.width);
const report = {
  browser: browser.version(),
  frames: [0.12, 0.41, 0.77, 0.12],
  text: "MOTION",
  palette: 2,
  renderWidth: 216,
  sample: "36 by 20 RGB changes, absolute deltas",
  results,
  errors,
};
console.log(JSON.stringify(report).slice(0, 1200));
fs.writeFileSync("evidence/studio.json", JSON.stringify(report, null, 2) + "\n");
assert.equal(errors.length, 0);
for (const row of results) {
  assert.equal(row.bad.length, 0);
  assert.equal(row.distinct, 10000);
}
