import { chromium } from "playwright-core";
import { registerHooks } from "node:module";
import fs from "node:fs";
import assert from "node:assert/strict";
const hooks = registerHooks({
  resolve(key, context, next) {
    return next(key.startsWith(".") && !key.endsWith(".ts") ? key + ".ts" : key, context);
  },
});
const { transition, glyph, gates, cuts } = await import("../src/lib/pleat/motion.ts");
hooks.deregister();
const values = new Map(),
  traces = new Set();
function intern(str) {
  if (!values.has(str)) values.set(str, values.size);
  return values.get(str);
}
function trace(i, p) {
  const a = transition(i, p, false),
    b = transition(i, p, true);
  return [
    b.mask,
    a.art,
    b.art,
    a.text,
    b.text,
    glyph(a.reveal, 1, a.offset),
    glyph(b.reveal, 2, b.offset),
  ]
    .map(intern)
    .join(".");
}
for (let i = 0; i < cuts; i++) {
  const a = trace(i, 0.306),
    b = trace(i, 0.704);
  if (a === b || a !== trace(i, 0.306)) throw Error("Trace mismatch " + i);
  traces.add(a + "/" + b);
}
assert.equal(traces.size, cuts);
console.log(traces.size, "distinct CSS traces");
const browser = await chromium.launch({ channel: "chrome" });
const errors = [];
try {
  const p = await browser.newPage({
    viewport: { width: 1000, height: 664 },
    reducedMotion: "reduce",
  });
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto("http://127.0.0.1:4480/pleat/lab/");
  await p.waitForFunction(() => document.querySelector("canvas")?.width > 300);
  await p.evaluate(() => document.fonts.ready);
  const images = new Set();
  async function frame(phase) {
    await p
      .locator("input[type=range]")
      .last()
      .evaluate((el, v) => {
        el.value = String(v);
        el.dispatchEvent(new Event("input", { bubbles: true }));
      }, phase);
    await p.evaluate(
      () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(0)))),
    );
    return (await p.locator(".view").screenshot({ type: "jpeg", quality: 75 })).toString("base64");
  }
  for (let i = 0; i < 24; i++) {
    for (let j = 0; j < 4; j++)
      await p
        .locator("select")
        .nth(7 + j)
        .selectOption({ index: (i * [1, 5, 11, 7][j] + j) % gates[j].length });
    const a = await frame(0.306),
      b = await frame(0.704),
      c = await frame(0.306);
    assert.ok(a !== b && a === c, "Lab pixel mismatch " + i);
    images.add(a + b);
  }
  assert.equal(images.size, 24);
  assert.deepEqual(errors, []);
  const report = {
    method:
      "All transition configurations compared at two phases using the actual mask, art and text transforms and two letter transforms. Repeat the first phase. Chrome lab screenshots at those phases for 24 distributed cuts covering each individual control value with motion paused.",
    browser: browser.version(),
    distinctCss: traces.size,
    distinctBrowserPairs: images.size,
    errors,
  };
  console.log(report);
  fs.writeFileSync("evidence/pleat-cuts.json", JSON.stringify(report, null, 2) + "\n");
} finally {
  await browser.close();
}
