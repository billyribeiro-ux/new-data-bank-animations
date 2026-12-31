import { chromium } from "playwright-core";
import { subjects, url } from "../src/lib/festival/catalog.ts";
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const host = "http://127.0.0.1:4516",
  b = await chromium.launch({ channel: "chrome" }),
  results = [],
  errors = [];
try {
  const queue = subjects.toSorted((s, t) => s.i - t.i);
  async function worker() {
    const p = await b.newPage({ reducedMotion: "reduce" });
    p.setDefaultTimeout(12000);
    p.on("pageerror", (e) => errors.push([p.url(), e.message]));
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push([r.url(), r.status()]);
    });
    while (queue.length) {
      const s = queue.shift(),
        phone = (s.i + Math.floor(s.i / 10)) % 2;
      await p.setViewportSize(phone ? { width: 390, height: 844 } : { width: 1280, height: 800 });
      await p.goto(host + url(s));
      await p.waitForSelector("[data-ready=true] canvas[data-live=true]");
      const result = await p.evaluate(async () => {
        await document.fonts.ready;
        const root = document.querySelector("[data-film]"),
          canvas = document.querySelector("canvas");
        const wait = () => new Promise((r) => requestAnimationFrame(r)),
          fx = new Set(),
          overflow = [],
          clip = [],
          samples = new Set();
        const image = document.createElement("canvas");
        image.width = image.height = 36;
        const c = image.getContext("2d", { willReadFrequently: true });
        for (let i = 0; i < 64; i++) {
          if (i > 0)
            document.body.dispatchEvent(
              new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }),
            );
          for (let k = 0; k < 120 && Number(canvas.dataset.frame) !== i; k++) await wait();
          if (
            canvas.dataset.live !== "true" ||
            Number(canvas.dataset.frame) !== i ||
            Number(root.dataset.at) !== i + 1 ||
            !document.querySelector('nav a[href$="?solo=' + String(i + 1).padStart(2, "0") + '"]')
          )
            throw Error(root.dataset.film + " scene " + i + " " + canvas.dataset.frame);
          const panel = root.querySelector(".ft-copy"),
            head = panel.querySelector("h1");
          if (
            panel.scrollWidth > panel.clientWidth + 2 ||
            document.body.scrollWidth > innerWidth + 2
          )
            overflow.push(i + 1);
          if (panel.scrollHeight > panel.clientHeight + 2) clip.push(i + 1);
          if (!head.innerText.trim()) throw Error("Empty title");
          c.clearRect(0, 0, 36, 36);
          c.drawImage(canvas, 0, 0, 36, 36);
          const data = c.getImageData(0, 0, 36, 36).data;
          let count = 0,
            hash = 0;
          for (let n = 0; n < data.length; n++) {
            hash = (Math.imul(hash, 31) + data[n]) | 0;
            if (n % 4 === 3 && data[n] > 100) count++;
          }
          if (count < 10) throw Error("Empty frame " + root.dataset.film + " " + i);
          samples.add(hash);
          fx.add(canvas.dataset.fx);
        }
        return {
          width: innerWidth,
          scenes: 64,
          effects: fx.size,
          distinctFrameSamples: samples.size,
          horizontalOverflow: overflow,
          scrollablePanels: clip,
        };
      });
      results.push({ slug: s.slug, ...result });
      if (
        result.horizontalOverflow.length ||
        result.scrollablePanels.length ||
        result.distinctFrameSamples < 64
      )
        console.log(s.slug, result);
      if (results.length % 10 === 0) console.log("Completed", results.length);
    }
    await p.close();
  }
  await Promise.all([worker(), worker(), worker(), worker()]);
  results.sort((a, b) => a.slug.localeCompare(b.slug));
  const report = {
    version: b.version(),
    host,
    method:
      "Chrome reduced-motion traversal with keyboard events. Verified live artwork, frame index, solo link, title and nonempty raster at each stop. Sampled canvas pixels at 36x36. Alternating phone and desktop viewports.",
    sites: results.length,
    scenes: results.length * 64,
    errors,
    results,
  };
  writeFileSync("evidence/festival-audit.json", JSON.stringify(report, null, 2) + "\n");
  assert.deepEqual(errors, []);
  assert.equal(results.length, 200);
  assert(results.every((s) => s.effects === 16 && !s.horizontalOverflow.length));
} finally {
  await b.close();
}
