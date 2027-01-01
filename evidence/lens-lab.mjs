import { chromium } from "playwright-core";
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" }),
  results = [],
  errors = [];
try {
  const p = await b.newPage({ viewport: { width: 1152, height: 720 } });
  p.setDefaultTimeout(10000);
  p.on("pageerror", (e) => errors.push([p.url(), e.message]));
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 200));
  });
  for (const mode of ["pixi", "rapier", "svg", "ogl", "webgpu", "webcodecs"]) {
    console.log(mode);
    await p.goto("http://127.0.0.1:4520/lens/lab/?mode=" + mode);
    await p.waitForSelector("[data-ready=true]");
    const r = await p.evaluate(() => ({
      fallback: !!document.querySelector(".ln-lab-art").dataset.fallback,
      frames: document.querySelector("canvas")?.dataset.frames,
      engine: document.documentElement.classList.contains("lenis"),
    }));
    assert(r.engine);
    const snap = () => p.screenshot({ clip: { x: 365, y: 210, width: 400, height: 300 } });
    const a = await snap();
    await p.mouse.wheel(0, 1700);
    await p.waitForFunction(
      () => Number(document.querySelector("[data-position]").dataset.position) > 0.35,
    );
    await p.waitForTimeout(300);
    const m = await snap();
    assert(!a.equals(m));
    await p.screenshot({ path: "evidence/lens-lab-" + mode + ".jpg", quality: 82 });
    await p.mouse.wheel(0, -1800);
    await p.waitForFunction(
      () => Number(document.querySelector("[data-position]").dataset.position) < 0.02,
    );
    results.push({ mode, ...r, reverse: true, changedPixels: true });
    console.log(r);
  }
  writeFileSync(
    "evidence/lens-lab.json",
    JSON.stringify({ chrome: b.version(), results, errors }, null, 2) + "\n",
  );
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
