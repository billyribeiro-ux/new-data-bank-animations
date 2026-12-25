import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const errors = [];
try {
  const p = await browser.newPage();
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await p.goto("http://127.0.0.1:4492/atlas/");
  const report = await p.evaluate(async () => {
    const m = await import("/src/lib/relief/motion.ts");
    const { renderer } = await import("/src/lib/relief/renderer.ts");
    const canvas = document.createElement("canvas");
    canvas.width = 96;
    canvas.height = 72;
    const device = renderer(canvas);
    const gl = canvas.getContext("webgl2");
    const pixels = new Uint8Array(canvas.width * canvas.height * 4);
    function read() {
      gl.readPixels(0, 0, canvas.width, canvas.height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      let a = 13,
        b = 33;
      for (let i = 0; i < pixels.length; i += 4) {
        const rgb = pixels[i] + pixels[i + 1] * 256 + pixels[i + 2] * 65536;
        a = Math.imul(a ^ rgb, 16777619);
        b = Math.imul(b ^ rgb, 1000003);
      }
      return a + "." + b;
    }
    let addresses = 0,
      stationary = 0,
      nonReversible = 0;
    for (let i = 0; i < m.total; i++) if (m.encode(m.decode(i)) === i) addresses++;
    const traces = new Set();
    for (let camera = 0; camera < 20; camera++)
      for (let wind = 0; wind < 10; wind++)
        for (let sun = 0; sun < 10; sun++)
          for (let cadence = 0; cadence < 5; cadence++) {
            const trace = [0.17, 1.41, 4.36].flatMap((time) => {
              const { eye, lamp, cloud } = m.pose([0, camera, 0, wind, sun, 0, cadence], time);
              return [...eye, ...lamp, ...cloud].map((n) => Math.round(n * 1e5));
            });
            traces.add(trace.join("."));
          }
    const scenes = new Set(),
      cuts = new Set(),
      mixed = new Set();
    function sample(draw, set) {
      draw(0.39);
      const a = read();
      draw(0.63);
      const b = read();
      draw(0.39);
      const r = read();
      if (a === b) stationary++;
      if (a !== r) nonReversible++;
      set.add(a + "|" + b);
    }
    const first = { id: 490135, grade: 0, seed: 53, phase: 0.7 },
      second = { id: 5348924, grade: 2, seed: 77, phase: 3.4 };
    for (let i = 0; i < m.cuts; i++) sample((t) => device.render(first, second, i, t), cuts);
    for (let k = 0; k < 20; k++)
      for (let j = 0; j < 10; j++)
        for (let l = 0; l < 5; l++) {
          const id = m.encode([k, 2, j, 3, 8, l, 2]);
          sample((t) => device.render({ id, grade: 2, seed: 17, phase: t * 5 }), scenes);
        }
    for (let i = 0; i < 3000; i++)
      sample(
        (t) =>
          device.render({ id: (i * 348913 + 1111) % m.total, grade: 0, seed: 17, phase: t * 4 }),
        mixed,
      );
    const error = gl.getError();
    device.destroy();
    return {
      addresses,
      traces: traces.size,
      geometryWaterPairs: scenes.size,
      mixed: mixed.size,
      cutPairs: cuts.size,
      nonReversible,
      stationary,
      error,
    };
  });
  console.log(report, errors.slice(0, 5));
  fs.writeFileSync(
    "evidence/relief-motion.json",
    JSON.stringify(
      {
        browser: browser.version(),
        method:
          "All mixed-radix IDs round-tripped. Numeric camera, wind, sun and cadence traces at three phases. Independently hashed GPU samples at 96 × 72 for all terrain × geology × water settings with other controls fixed, 3,000 distributed full motions, and all transitions at two progress values and a reverse pass.",
        report,
        errors,
      },
      null,
      2,
    ) + "\n",
  );
  assert.deepEqual(report, {
    addresses: 10000000,
    traces: 10000,
    geometryWaterPairs: 1000,
    mixed: 3000,
    cutPairs: 10000,
    nonReversible: 0,
    stationary: 0,
    error: 0,
  });
  assert.equal(errors.length, 0);
} finally {
  await browser.close();
}
