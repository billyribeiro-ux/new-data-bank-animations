import { chromium } from "playwright-core";
import { sites, link } from "../src/lib/duet/catalog.ts";
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const host = "http://127.0.0.1:4518",
  b = await chromium.launch({ channel: "chrome" }),
  results = [],
  errors = [];
try {
  const queue = sites
    .filter((s) => s.studio === (s.group + Math.floor(s.group / 10)) % 10)
    .toSorted((s, t) => s.lead.i - t.lead.i);
  async function worker() {
    const p = await b.newPage({ reducedMotion: "reduce" });
    p.setDefaultTimeout(12000);
    p.on("pageerror", (e) => errors.push([p.url(), e.message]));
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push([r.url(), r.status()]);
    });
    while (queue.length) {
      const s = queue.shift(),
        phone = (s.group + Math.floor(s.group / 10) + Math.floor(s.group / 100)) % 2;
      await p.setViewportSize(phone ? { width: 390, height: 844 } : { width: 1280, height: 800 });
      const start = s.group % 100 === 0 ? 0 : 64 * ((s.group * 3 + Math.floor(s.group / 10)) % 10),
        length = s.group % 100 === 0 ? 640 : 64;
      await p.goto(host + link(s, start, false));
      await p.waitForSelector("[data-ready=true] canvas[data-live=true]");
      const result = await p.evaluate(
        async ({ start, length }) => {
          await document.fonts.ready;
          const root = document.querySelector("[data-project]"),
            canvas = document.querySelector("canvas");
          const wait = () => new Promise((r) => requestAnimationFrame(r)),
            fx = new Set(),
            overflow = [],
            clip = [],
            samples = new Set();
          const image = document.createElement("canvas");
          image.width = image.height = 36;
          const c = image.getContext("2d", { willReadFrequently: true });
          for (let i = start; i < start + length; i++) {
            if (i > start)
              document.body.dispatchEvent(
                new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }),
              );
            for (let k = 0; k < 120 && Number(canvas.dataset.frame) !== i; k++) await wait();
            if (
              canvas.dataset.live !== "true" ||
              Number(canvas.dataset.frame) !== i ||
              Number(root.dataset.pos) !== i + 1 ||
              !document.querySelector('nav a[href$="?solo=' + String(i + 1).padStart(3, "0") + '"]')
            )
              throw Error(root.dataset.project + " scene " + i + " " + canvas.dataset.frame);
            const panel = root.querySelector(".du-copy"),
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
            if (count < 10) throw Error("Empty frame " + root.dataset.project + " " + i);
            samples.add(hash);
            fx.add(canvas.dataset.fx);
          }
          return {
            width: innerWidth,
            start: start + 1,
            scenes: length,
            effects: fx.size,
            distinctFrameSamples: samples.size,
            horizontalOverflow: overflow,
            scrollablePanels: clip,
          };
        },
        { start, length },
      );
      results.push({ slug: s.slug, ...result });
      if (
        result.horizontalOverflow.length ||
        result.scrollablePanels.length ||
        result.distinctFrameSamples < length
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
    scenes: results.reduce((sum, s) => sum + s.scenes, 0),
    errors,
    results,
  };
  writeFileSync("evidence/duet-audit.json", JSON.stringify(report, null, 2) + "\n");
  assert.deepEqual(errors, []);
  assert.equal(results.length, 200);
  assert(results.every((s) => s.effects === 16 && !s.horizontalOverflow.length));
} finally {
  await b.close();
}
