import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
const standard = process.argv.includes("--default");
const b = await chromium.launch({
  channel: "chrome",
  args: standard ? [] : ["--disable-accelerated-2d-canvas"],
});
try {
  const p = await b.newPage(),
    errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto("http://127.0.0.1:4494/atlas/");
  const report = await p.evaluate(async () => {
    const { paint } = await import("/src/lib/florica/bloom.ts");
    const { total, axes, encode } = await import("/src/lib/florica/motion.ts");
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 160;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    const differences = [];
    let pixels;
    let stationary = 0,
      reverse = 0,
      blank = 0;
    function frame(id, time) {
      ctx.clearRect(0, 0, 256, 160);
      paint(ctx, { id, time, tilt: 0, seed: 3, chapter: 0 });
      const data = ctx.getImageData(0, 0, 256, 160).data;
      pixels = data;
      let a = 13,
        b = 19,
        max = 0;
      for (let i = 0; i < data.length; i += 4) {
        const v = data[i] + 256 * data[i + 1] + 65536 * data[i + 2];
        if (v > max) max = v;
        a = Math.imul(a ^ v, 16777619);
        b = Math.imul(b ^ v, 1000003);
      }
      if (!max) blank++;
      return a + "." + b;
    }
    function pair(id) {
      const a = frame(id, 0.46),
        first = pixels,
        b = frame(id, 2.12),
        second = pixels;
      if (a === b) stationary++;
      if (a !== frame(id, 0.46)) {
        reverse++;
        let back = 0,
          forward = 0,
          max = 0,
          changed = 0;
        for (let i = 0; i < pixels.length; i++) {
          const d = Math.abs(pixels[i] - first[i]);
          if (d) changed++;
          max = Math.max(max, d);
          back += d;
          forward += Math.abs(second[i] - first[i]);
        }
        differences.push({ id, changed, max, relativeError: back / forward });
      }
      return a + "." + b;
    }
    // Keep the very first readback separate so its error remains visible.
    pair("0");
    const firstReadback = differences.shift() ?? null;
    reverse = 0;
    for (const id of ["9007199254740993", String(total - 1n)])
      for (let j = 0; j < 20; j++) pair(id);
    const controls = axes.map((axis, j) => {
      const frames = new Set();
      axis.forEach((_, i) => {
        const v = [2, 3, 1, 0, 7, 0, 4, 50, 2, 4, 2, 3];
        v[j] = i;
        frames.add(pair(encode(v)));
      });
      return { options: axis.length, distinct: frames.size };
    });
    const profiles = new Set(),
      mixed = new Set();
    for (let i = 0; i < 480; i++)
      profiles.add(pair(encode([Math.floor(i / 20), i % 20, 2, 0, 5, 0, 2, 53, 3, 4, 1, 3])));
    for (let j = 0; j < 4096; j++)
      mixed.add(pair(String((BigInt(j) * 10077714314333n + total - 1n) % total)));
    return {
      firstReadback,
      controls,
      familyInkPairs: profiles.size,
      distributed: mixed.size,
      stationary,
      reverse,
      differences,
      blank,
    };
  });
  console.log(report, errors);
  assert.deepEqual(errors, []);
  assert.equal(report.stationary + report.blank, 0);
  if (!standard) assert.equal(report.firstReadback, null);
  assert.ok(report.differences.every((d) => d.relativeError < 0.01));
  assert.equal(report.familyInkPairs, 480);
  assert.equal(report.distributed, 4096);
  assert.ok(report.controls.every((c) => c.distinct === c.options));
  fs.writeFileSync(
    standard ? "evidence/florica-default.json" : "evidence/florica-pixels.json",
    JSON.stringify(
      {
        method:
          (standard ? "Default" : "Software") +
          " Canvas 2D RGB hashes at 256 × 160 for two animation times and a repeat of the first. Report the first cold canvas round trip separately. For subsequent frames record any differing channels and require summed absolute error below 1% of forward motion. Each control varied on its own, all 24 × 20 family and ink combinations with other controls fixed, plus 4096 distributed IDs including the maximum. Also repeat 20 times each of the maximum ID and the first odd ID above 2^53.",
        browser: b.version(),
        report,
        errors,
      },
      null,
      2,
    ) + "\n",
  );
} finally {
  await b.close();
}
