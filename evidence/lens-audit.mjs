import { chromium } from "playwright-core";
import { writeFileSync } from "node:fs";
import { sites } from "../src/lib/lens/editorial/index.ts";
import { url } from "../src/lib/lens/score.ts";
import assert from "node:assert/strict";
const host = "http://127.0.0.1:4520",
  results = [],
  errors = [];
const b = await chromium.launch({ channel: "chrome" }),
  queue = sites.slice();
try {
  async function worker() {
    const p = await b.newPage({ reducedMotion: "reduce" });
    p.setDefaultTimeout(12000);
    p.on("pageerror", (e) => errors.push([p.url(), e.message]));
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push([r.url(), r.status()]);
    });
    while (queue.length) {
      const s = queue.shift(),
        phone = s.id % 2;
      await p.setViewportSize(phone ? { width: 390, height: 844 } : { width: 1280, height: 800 });
      await p.goto(host + url(s), { waitUntil: "domcontentloaded" });
      await p.waitForSelector("[data-ready=true][data-kind=webgl]");
      const item = await p.evaluate(async (s) => {
        await document.fonts.ready;
        const root = document.querySelector("[data-slug]"),
          canvas = root.querySelector("canvas");
        const mini = document.createElement("canvas");
        mini.width = 48;
        mini.height = 30;
        const ctx = mini.getContext("2d", { willReadFrequently: true });
        const tick = () => new Promise((done) => requestAnimationFrame(done)),
          frames = new Set(),
          overflow = [],
          tall = [];
        for (let n = 0; n < 24; n++) {
          if (n)
            document.body.dispatchEvent(
              new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }),
            );
          for (let i = 0; i < 90 && (+canvas.dataset.p !== n || +root.dataset.index !== n + 1); i++)
            await tick();
          await tick();
          const main = root.querySelector("main"),
            head = main.querySelector("h1");
          if (
            +root.dataset.index !== n + 1 ||
            +canvas.dataset.p !== n ||
            head.getAttribute("aria-label") !== s.sections[n].title ||
            !root.querySelector('nav a[href$="?solo=' + String(n + 1).padStart(2, "0") + '"]')
          )
            throw Error("Position " + s.slug + " " + n + " at " + canvas.dataset.p);
          if (main.scrollWidth > main.clientWidth + 2 || document.body.scrollWidth > innerWidth + 2)
            overflow.push(n + 1);
          if (main.scrollHeight > main.clientHeight + 2) tall.push(n + 1);
          ctx.drawImage(canvas, 0, 0, 48, 30);
          const a = ctx.getImageData(0, 0, 48, 30).data;
          let code = 0,
            lo = 800,
            hi = 0;
          for (let k = 0; k < a.length; k += 4) {
            const v = a[k] + a[k + 1] + a[k + 2];
            lo = Math.min(v, lo);
            hi = Math.max(v, hi);
            code = (Math.imul(code, 31) + v) | 0;
          }
          if (hi - lo < 16) throw Error(s.slug + " blank " + n);
          frames.add(code);
        }
        return {
          slug: s.slug,
          width: innerWidth,
          scenes: 24,
          distinctSamples: frames.size,
          overflow,
          tall,
        };
      }, s);
      results.push(item);
      if (item.overflow.length || item.tall.length || item.distinctSamples < 24) console.log(item);
      if (results.length % 25 === 0) console.log(results.length);
    }
    await p.close();
  }
  await Promise.all(Array.from({ length: 4 }, worker));
  results.sort((a, b) => a.slug.localeCompare(b.slug));
  const totals = {
    sites: results.length,
    positions: results.length * 24,
    horizontalOverflow: results.flatMap((s) => s.overflow).length,
    scrollable: results.flatMap((s) => s.tall).length,
    pixelSamples: results.reduce((a, s) => a + s.distinctSamples, 0),
  };
  writeFileSync(
    "evidence/lens-audit.json",
    JSON.stringify(
      {
        method:
          "Chrome reduced motion keyboard navigation through 24 stops per project, alternating 390x844 and 1280x800, verify WebGL, title, URL, nonblank 48x30 pixel samples and overflow.",
        browser: b.version(),
        totals,
        errors,
        results,
      },
      null,
      2,
    ) + "\n",
  );
  console.log(totals);
  assert.deepEqual(errors, []);
  assert.equal(totals.sites, 500);
  assert.equal(totals.horizontalOverflow, 0);
} finally {
  await b.close();
}
