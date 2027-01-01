import { chromium, firefox, webkit } from "playwright-core";
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { sites } from "../src/lib/lens/editorial/index.ts";
import { url } from "../src/lib/lens/score.ts";
const host = process.env.LENS_HOST ?? "http://127.0.0.1:4520";
const reports = [];
for (const engine of [chromium, firefox, webkit]) {
  const chrome = engine === chromium;
  const queue = sites.filter((s) => chrome || s.variant === 0);
  const b = await engine.launch(chrome ? { channel: "chrome" } : {});
  const errors = [],
    results = [];
  const workers = chrome ? 5 : 2;
  async function worker() {
    const p = await b.newPage({ reducedMotion: "no-preference" });
    p.setDefaultTimeout(10000);
    p.on("pageerror", (e) => errors.push([p.url(), e.message]));
    while (queue.length) {
      const s = queue.shift();
      try {
        await p.setViewportSize(
          s.id % 2 ? { width: 390, height: 844 } : { width: 1280, height: 800 },
        );
        await p.goto(host + url(s), { waitUntil: "domcontentloaded" });
        await p.waitForSelector("[data-ready=true][data-engine=lenis]");
        const kind = await p.locator("[data-kind]").getAttribute("data-kind");
        await p.evaluate(async () => {
          await document.fonts.ready;
          const canvas = document.querySelector("canvas");
          const samples = (window.samples = []);
          function tick(t) {
            samples.push([t, +canvas.dataset.p]);
            requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
        });
        await p.mouse.wheel(0, 320);
        await p.waitForFunction(() => window.samples.some(([, pos]) => pos > 0.14));
        await p.mouse.wheel(0, -480);
        await p.waitForFunction(() => window.samples.at(-1)?.[1] === 0 && scrollY === 0);
        const m = await p.evaluate(() => {
          const times = window.samples.map(([t]) => t),
            positions = window.samples.map(([, pos]) => pos);
          const gaps = times
            .slice(1)
            .map((t, i) => t - times[i])
            .sort((a, b) => a - b);
          return {
            width: innerWidth,
            peak: +Math.max(...positions).toFixed(3),
            last: positions.at(-1),
            distinct: new Set(positions).size,
            intervals: gaps.length,
            p95ms: +gaps[Math.floor(gaps.length * 0.95)].toFixed(1),
            maxMs: +gaps.at(-1).toFixed(1),
            overflow: document.body.scrollWidth > innerWidth + 1,
          };
        });
        assert(!m.overflow && m.peak > 0.14 && m.last === 0);
        results.push({ slug: s.slug, kind, ...m });
        if (results.length % 25 === 0) console.log(engine.name(), results.length);
      } catch (e) {
        errors.push([s.slug, e.message]);
        console.error(s.slug, e.message);
        if (errors.length >= 6) throw e;
      }
    }
    await p.close();
  }
  try {
    await Promise.all(Array.from({ length: workers }, worker));
    reports.push({
      engine: engine.name(),
      version: b.version(),
      workers,
      errors,
      checked: results.length,
      results: results.sort((a, b) => a.slug.localeCompare(b.slug)),
    });
  } finally {
    await b.close();
  }
}
writeFileSync(
  "evidence/lens-sweep.json",
  JSON.stringify(
    {
      method:
        "Parallel load probe. Normal motion, real browser wheel +320 followed by -480 during travel, check painted position returns to zero and page fits. Chrome covers all projects. Firefox and WebKit cover one per family. Alternating emulated viewports. Callback gaps under load do not measure display FPS.",
      reports,
    },
    null,
    2,
  ) + "\n",
);
console.log(reports.map((r) => [r.engine, r.checked, r.errors]));
assert.deepEqual(
  reports.map((r) => r.checked),
  [500, 20, 20],
);
for (const r of reports) assert.deepEqual(r.errors, []);
