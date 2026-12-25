import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage(),
    errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto("http://127.0.0.1:4493/atlas/");
  const data = await p.evaluate(async () => {
    const { renderer } = await import("/src/lib/pleat/renderer.ts");
    const { total, axes, encode } = await import("/src/lib/pleat/motion.ts");
    const c = document.createElement("canvas");
    c.width = 112;
    c.height = 96;
    const device = renderer(c),
      gl = c.getContext("webgl2"),
      buf = new Uint8Array(c.width * c.height * 4);
    let still = 0,
      reverse = 0,
      empty = 0;
    function capture(id, time) {
      device.draw({ id, time, variant: 4, ink: 0, zoom: 0.9, scale: 20, pitch: 0 });
      gl.readPixels(0, 0, c.width, c.height, gl.RGBA, gl.UNSIGNED_BYTE, buf);
      let a = 73,
        n = 0;
      for (let i = 0; i < buf.length; i += 4) {
        if (buf[i + 3]) n++;
        a = Math.imul(a ^ ((buf[i] << 16) + (buf[i + 1] << 8) + buf[i + 2]), 16777619);
      }
      if (n < 25) empty++;
      return a;
    }
    function pair(id) {
      const x = capture(id, 0.32),
        y = capture(id, 1.43);
      if (x === y) still++;
      if (x !== capture(id, 0.32)) reverse++;
      return x + "." + y;
    }
    const fixed = new Set(),
      mixed = new Set(),
      controls = [];
    for (let i = 0; i < 420; i++) fixed.add(pair(i * 320000 + 41039));
    for (let i = 0; i < 2500; i++) mixed.add(pair((i * 719761 + 1234567) % total));
    for (let i = 0; i < axes.length; i++) {
      const samples = new Set();
      for (let j = 0; j < axes[i].length; j++) {
        const v = [14, 2, 3, 4, 5, 4, 3];
        v[i] = j;
        samples.add(pair(encode(v)));
      }
      controls.push({ distinct: samples.size, options: axes[i].length });
    }
    const error = gl.getError();
    device.destroy();
    return {
      formPrintPairs: fixed.size,
      mixed: mixed.size,
      controls,
      still,
      reverse,
      empty,
      error,
    };
  });
  console.log(data, errors);
  assert.equal(data.still + data.reverse + data.empty + data.error + errors.length, 0);
  assert.equal(data.formPrintPairs, 420);
  assert.equal(data.mixed, 2500);
  assert.ok(data.controls.every((x) => x.distinct === x.options));
  fs.writeFileSync(
    "evidence/pleat-gpu.json",
    JSON.stringify(
      {
        method:
          "Chrome WebGL 2. Compare RGB hashes at two phases and repeat the first at 112 × 96 pixels. All form × print combinations with other controls fixed, 2,500 distributed motion IDs, then vary each individual control.",
        browser: b.version(),
        data,
        errors,
      },
      null,
      2,
    ) + "\n",
  );
} finally {
  await b.close();
}
