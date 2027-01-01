import { writeLensReport } from "./write-lens-report.mjs";
import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
import os from "node:os";
import { sites } from "../src/lib/lens/editorial/index.ts";
import { url } from "../src/lib/lens/score.ts";
import assert from "node:assert/strict";
const host = "http://127.0.0.1:4520",
  results = [],
  errors = [];
const b = await chromium.launch({ channel: "chrome" });
const rank = (s) => s.variant * 20 + ((s.group * 7) % 20);
const retest = process.argv.includes("--retest");
const queue = sites.filter((s) => rank(s) < 50).sort((a, b) => rank(a) - rank(b));
const viewport = { width: 1440, height: 900 };
try {
  const p = await b.newPage({ viewport, reducedMotion: "no-preference" });
  p.setDefaultTimeout(9000);
  p.on("pageerror", (e) => errors.push([p.url(), e.message]));
  let check = queue;
  if (retest) {
    const first = JSON.parse(readFileSync("evidence/lens-performance.json", "utf8"));
    const flagged = new Set(
      first.results.filter((r) => r.missed60HzPercent >= 1 || r.cls > 0).map((r) => r.slug),
    );
    check = queue.filter((s) => flagged.has(s.slug));
  }
  for (const s of check) {
    await p.goto(host + url(s));
    await p.waitForSelector("[data-ready=true][data-engine=lenis][data-kind=webgl]");
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(155);
    await p.evaluate(() => {
      const record = {
        cls: 0,
        times: [],
        frames: new Set(),
        start: performance.now(),
        longTasks: 0,
      };
      window.record = record;
      function monitor(name, fn) {
        const po = new PerformanceObserver((list) => list.getEntries().forEach(fn));
        po.observe({ type: name });
      }
      monitor("layout-shift", (e) => {
        if (!e.hadRecentInput) record.cls += e.value;
      });
      monitor("longtask", () => record.longTasks++);
      const canvas = document.querySelector("canvas");
      const update = (t) => {
        record.times.push(t);
        record.frames.add(canvas.dataset.p);
        record.handle = requestAnimationFrame(update);
      };
      record.handle = requestAnimationFrame(update);
    });
    await p.mouse.wheel(0, 320);
    await p.waitForURL(/chapter=2$/);
    await p.mouse.wheel(0, -320);
    await p.waitForURL(host + url(s));
    const stats = await p.evaluate(() => {
      const { handle, cls, longTasks, times, frames } = window.record;
      cancelAnimationFrame(handle);
      const delta = times.slice(1).map((t, i) => t - times[i]);
      return { cls, longTasks, positions: frames.size, delta: delta.map((v) => +v.toFixed(2)) };
    });
    const sorted = stats.delta.toSorted((a, b) => a - b);
    const sum = sorted.reduce((a, b) => a + b, 0);
    const missed = sorted.reduce((a, v) => a + Math.max(0, Math.round(v / (1000 / 60)) - 1), 0);
    results.push({
      slug: s.slug,
      avgFPS: +((sorted.length * 1000) / sum).toFixed(2),
      p95ms: sorted[Math.floor(sorted.length * 0.95)],
      missed60HzPercent: +((missed * 100) / (sorted.length + missed)).toFixed(3),
      ...stats,
    });
    console.log(s.name, results.at(-1).avgFPS, stats.cls);
  }
  const totals = {
    tested: results.length,
    p95Under17ms: results.filter((r) => r.p95ms <= 17).length,
    underOnePercentMissed: results.filter((r) => r.missed60HzPercent < 1).length,
    zeroUnexpectedCLS: results.filter((r) => !r.cls).length,
    medianFPS: results.map((r) => r.avgFPS).sort((a, b) => a - b)[Math.floor(results.length / 2)],
  };
  const report = {
    method:
      (retest
        ? "Rechecking entries with either missed-frame estimate at least 1% or measured layout shift. "
        : "") +
      "One desktop Chrome tab. First 50 collection in gallery order. One 320px wheel gesture to chapter 2 and back. Intervals between animation callbacks. Estimate missed slots by rounding each interval to the nearest 60Hz period. This is a proxy, not a hardware display counter.",
    viewport,
    platform: os.platform(),
    cpu: os.cpus()[0].model,
    chrome: b.version(),
    totals,
    errors,
    results,
  };
  await writeLensReport(
    retest ? "evidence/lens-retest.json" : "evidence/lens-performance.json",
    report,
  );
  console.log(totals);
  assert.equal(results.length, check.length);
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
