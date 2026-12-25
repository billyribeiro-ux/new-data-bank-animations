import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome", headless: true });
const errors = [];
try {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await p.goto("http://127.0.0.1:4491/atlas/");
  const metrics = await p.evaluate(async () => {
    const m = await import("/src/lib/cinema/motion.ts");
    const { projector } = await import("/src/lib/cinema/projector.ts");
    const { select, motion, splice, pages, chapters, plan } =
      await import("/src/lib/cinema/catalog.ts");
    const per = new Set(),
      routes = new Set(),
      shots = new Set(),
      transitions = new Set();
    let invalid = 0;
    for (let id = 0; id < pages; id++) {
      const site = select(id);
      routes.add(site.slug);
      if (site.story.images.length !== 3 || !site.story.pitch) invalid++;
      for (const end of [0, 1]) {
        const result = plan(site, end === 1 ? 2 : 0, end ? site.format.max : site.format.min, end);
        if (
          JSON.stringify(result).includes("undefined") ||
          result.lines.length !== 3 ||
          !result.end
        )
          invalid++;
      }
      for (let i = 0; i < chapters.length; i++) {
        shots.add(motion(id, i));
        if (i < 11) transitions.add(splice(id, i));
      }
    }
    const data = new Float32Array(3);
    for (let i = 0; i < m.total; i++) {
      const a = m.decode(i);
      if (m.encode(a) !== i) invalid++;
      let hash = 73,
        k = 7;
      function add(n) {
        if (!Number.isFinite(n)) invalid++;
        const v = Math.round(n * 100000);
        hash = Math.imul(hash ^ v, 16777619);
        k = Math.imul(k + v, 1000003) ^ hash;
      }
      for (const p of [0.13, 1.84, 4.78]) {
        const t = m.rhythm(a[4], p);
        const cam = m.lens(a[2], t),
          lamp = m.light(a[5], t);
        for (const j of [0, 1]) {
          const u = 0.157 + j * 0.52,
            v = 0.281 + j * 0.36;
          m.form(a[0], a[1], u, v, t, data, 0);
          const shift = m.patch(a[3], u, v, t);
          for (let n = 0; n < 3; n++) add(data[n] + shift[n]);
        }
        for (const n of cam) add(n);
        for (const n of lamp) add(n);
      }
      per.add((hash >>> 0) * 2097152 + (k & 2097151));
    }
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 80;
    const device = projector(canvas);
    const gl = canvas.getContext("webgl2");
    const pixels = new Uint8Array(canvas.width * canvas.height * 4);
    function hash() {
      gl.readPixels(0, 0, canvas.width, canvas.height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      let x = 39,
        y = 773;
      for (let j = 0; j < pixels.length; j += 4) {
        const v = pixels[j] + pixels[j + 1] * 256 + pixels[j + 2] * 65536;
        x = Math.imul(x ^ v, 16777619);
        y = Math.imul(y ^ v, 31);
      }
      return x + "." + y;
    }
    const wipes = new Set(),
      frames = new Set();
    let reverse = 0,
      idle = 0;
    for (let i = 0; i < m.cuts; i++) {
      const first = { id: 34444, color: 0, time: 0.77 },
        second = { id: 1244887, color: 1, time: 1.24 };
      const sample = (t) => {
        device.render(first, second, i, t);
        return hash();
      };
      const a = sample(0.36),
        b = sample(0.61);
      if (a !== sample(0.36)) reverse++;
      if (a === b) idle++;
      wipes.add(a + " " + b);
    }
    for (let i = 0; i < 2160; i++) {
      const draw = (time) => {
        device.render({ id: (i * 139871 + 390) % m.total, color: 1, time });
        return hash();
      };
      const a = draw(0.4),
        b = draw(2.1);
      if (a !== draw(0.4)) reverse++;
      if (a === b) idle++;
      frames.add(a + " " + b);
    }
    const error = gl.getError();
    device.destroy();
    return {
      routes: routes.size,
      shots: shots.size,
      invalid,
      transitionIds: transitions.size,
      motionIds: m.total,
      distinctParameterTraces: per.size,
      distinctCutFrames: wipes.size,
      distinctMotionSamples: frames.size,
      reverse,
      idle,
      error,
    };
  });
  console.log(metrics, errors.slice(0, 3));
  fs.writeFileSync(
    "evidence/optics.json",
    JSON.stringify(
      {
        browser: b.version(),
        method:
          "All motion addresses sampled in model space at two points and three times with camera and lighting. Separate 128 × 80 GPU frame hashes for 2,160 sampled motions and every transition, with a reverse pass.",
        metrics,
        errors,
      },
      null,
      2,
    ) + "\n",
  );
  assert.deepEqual(metrics, {
    routes: 40000,
    shots: 480000,
    invalid: 0,
    transitionIds: 2000,
    motionIds: 2160000,
    distinctParameterTraces: 2160000,
    distinctCutFrames: 2000,
    distinctMotionSamples: 2160,
    reverse: 0,
    idle: 0,
    error: 0,
  });
  assert.equal(errors.length, 0);
} finally {
  await b.close();
}
