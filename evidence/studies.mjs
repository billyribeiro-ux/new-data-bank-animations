import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const results = [],
  errors = [];
async function run(width, height) {
  const p = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce" });
  p.setDefaultTimeout(6500);
  p.on("pageerror", (e) => errors.push([width, e.message]));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push([width, m.text().slice(0, 150)]);
  });
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push([width, r.url()]);
  });
  await p.goto("http://127.0.0.1:4480/motion/");
  for (let i = 0; i < 1056; i++) {
    if (i) await p.keyboard.press("ArrowRight");
    await p.waitForFunction(
      (n) => document.querySelector("canvas[data-frame]")?.dataset.frame === String(n),
      i,
    );
    const sample = await p.evaluate(() => {
      const slider = document.querySelector(".player input");
      const canvas = document.querySelector("canvas[data-frame]");
      const small = document.createElement("canvas");
      small.width = 168;
      small.height = 96;
      const ctx = small.getContext("2d", { willReadFrequently: true });
      const frames = [0.12, 0.41, 0.77, 0.12].map((t) => {
        slider.value = String(t);
        slider.dispatchEvent(new Event("input", { bubbles: true }));
        ctx.drawImage(canvas, 0, 0, 168, 96);
        return ctx.getImageData(0, 0, 168, 96).data;
      });
      const changes = (a, b) =>
        frames[a].reduce((acc, v, j) => acc + (Math.abs(v - frames[b][j]) > 4 ? 1 : 0), 0);
      const colors = frames.slice(0, 3).map((f) => {
        const set = new Set();
        for (let j = 0; j < f.length; j += 4) set.add(f[j] * 65536 + f[j + 1] * 256 + f[j + 2]);
        return set.size;
      });
      const bad = [
        ...document.querySelectorAll(
          ".mast button,.mast a,.player button,.player input,.actions button,h1",
        ),
      ].some((el) => {
        const b = el.getBoundingClientRect();
        return (
          ((b.width < 44 || b.height < 44) && !el.matches("h1")) ||
          b.x < -0.1 ||
          b.right > innerWidth + 0.1 ||
          b.y < -0.1 ||
          b.bottom > innerHeight + 0.1
        );
      });
      return {
        key: location.hash,
        delta: changes(0, 1) + changes(1, 2),
        reverseDelta: changes(0, 3),
        minColours: Math.min(...colors),
        bad,
        overflow: document.documentElement.scrollWidth - innerWidth,
      };
    });
    if (
      sample.delta === 0 ||
      sample.reverseDelta ||
      sample.minColours < 2 ||
      sample.bad ||
      sample.overflow
    )
      console.log(width, i, sample);
    results.push({ width, ...sample });
  }
  await p.close();
}
try {
  await Promise.all([run(390, 844), run(768, 1024), run(1440, 900)]);
} finally {
  await browser.close();
}
console.log(errors.slice(0, 4));
const summary = [390, 768, 1440].map((width) => {
  const rows = results.filter((r) => r.width === width);
  return {
    width,
    studies: new Set(rows.map((r) => r.key)).size,
    moved: rows.filter((r) => r.delta > 0).length,
    reversed: rows.filter((r) => !r.reverseDelta).length,
    blank: rows.filter((r) => r.minColours < 2).map((r) => r.key),
    layoutIssues: rows.filter((r) => r.bad || r.overflow).map((r) => r.key),
  };
});
console.log(summary);
fs.writeFileSync(
  "evidence/studies.json",
  JSON.stringify(
    { browser: browser.version(), frames: [0.12, 0.41, 0.77, 0.12], summary, errors },
    null,
    2,
  ) + "\n",
);
assert.equal(errors.length, 0);
for (const s of summary) {
  assert.equal(s.studies, 1056);
  assert.equal(s.moved, 1056);
  assert.equal(s.reversed, 1056);
  assert.equal(s.blank.length + s.layoutIssues.length, 0);
}
