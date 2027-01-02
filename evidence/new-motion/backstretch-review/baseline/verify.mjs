// Read-only probe of the shared Atlas template. Run from the project root.
// Stdout is JSON so a rerun cannot overwrite historical evidence by default.
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { execFileSync } from "node:child_process";
import { sites } from "../../../../src/lib/atlas50/book.ts";

const base = "http://127.0.0.1:4524/atlas50/";
const sizes = [
  [1280, 800],
  [390, 844],
];
const entries = sites.filter((site) => site.id > 13);
const source = stripTypeScriptTypes(readFileSync("src/lib/atlas50/paint.ts", "utf8"));
const browser = await chromium.launch({ channel: "chrome" });
const errors = [];
const page = await browser.newPage();
page.setDefaultTimeout(10000);
page.on("pageerror", (e) => errors.push(String(e)));
page.on("response", (r) => {
  if (r.status() >= 400) errors.push([r.url(), r.status()]);
});
const inputs = [0.31, 0.73, 0.5];
try {
  const layout = [];
  const slider = [];
  const response = await page.goto(base + "audit.html");
  const auditMatchesFile = (await response.body()).equals(
    readFileSync("static/atlas50/audit.html"),
  );
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    const rows = [];
    for (const site of entries) {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.goto(base + site.slug + "/");
      await page.waitForSelector(".atlas[data-ready] #s1 canvas[width='720']");
      if (site.image) {
        await page.waitForFunction(
          (url) => performance.getEntriesByName(url).some((r) => r.decodedBodySize > 0),
          base + site.image + ".webp",
        );
      }
      const row = await page.evaluate(async () => {
        await document.fonts.ready;
        const root = document.querySelector(".atlas");
        const selectors = [...root.querySelectorAll("main>section.beat")];
        const shape = selectors.every(
          (el, i) =>
            el.classList.contains("act" + Math.floor(i / 4)) &&
            el.classList.contains("b" + (i % 4)) &&
            !!el.querySelector(".stage>.art>canvas") &&
            !!el.querySelector(".stage>.copy") &&
            !!el.querySelector("input[type=range]") === (i % 4 === 3),
        );
        const webp = performance
          .getEntriesByType("resource")
          .filter((r) => r.name.endsWith(".webp"))
          .map((r) => new URL(r.name).pathname);
        const top = document.scrollingElement;
        window.scrollTo({ top: top.scrollHeight, behavior: "instant" });
        return {
          shape,
          webp,
          doc: top.scrollHeight,
          travel: scrollY,
          beat: selectors[0].getBoundingClientRect().height,
          labels: selectors.map((el) => el.getAttribute("aria-label")),
          context: !!selectors[0].querySelector("canvas").getContext("2d"),
          design: root.classList[1],
          wipes: [
            ...new Set(selectors.map((el) => [...el.classList].find((c) => c.startsWith("route")))),
          ],
        };
      });
      assert.deepEqual(row.labels, site.acts.flat());
      assert.equal(row.labels.length, 20);
      assert.deepEqual(row.webp, site.image ? ["/atlas50/" + site.image + ".webp"] : []);
      assert.ok(row.shape && row.context);
      assert.equal(row.travel, row.doc - height);
      rows.push(row);
      if (width === 1280) {
        // Reload in reduced mode to remove Lenis. Keep chapter-specific time,
        // but remove wall-clock animation during each comparison.
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.reload();
        await page.waitForSelector(".atlas[data-ready]");
        if (site.image) {
          await page.waitForFunction(
            (url) => performance.getEntriesByName(url).length > 0,
            base + site.image + ".webp",
          );
        }
        const counts = await page.evaluate(async () => {
          const frames = async () => {
            for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame);
          };
          const result = [];
          for (const input of document.querySelectorAll("input[type=range]")) {
            const block = input.closest("section");
            block.scrollIntoView();
            await frames();
            const c = block.querySelector("canvas");
            if (c.width !== 720) throw Error("Canvas not ready");
            const ctx = c.getContext("2d");
            const at = async (n) => {
              input.value = String(n);
              input.dispatchEvent(new Event("input"));
              await frames();
              return new Uint32Array(ctx.getImageData(0, 0, c.width, c.height).data.buffer);
            };
            for (let i = 0; i < 3; i++) await at(50);
            const start = await at(0);
            function diff(data) {
              let count = 0;
              for (let i = 0; i < data.length; i++) if (start[i] !== data[i]) count++;
              return count;
            }
            result.push([diff(await at(37)), diff(await at(100))]);
          }
          return { result, hash: location.hash };
        });
        assert.equal(counts.result.length, 5);
        slider.push({ id: site.id, ...counts });
      }
    }
    const unique = (fn) => [...new Set(rows.flatMap(fn))];
    layout.push({
      width,
      height,
      checked: rows.length,
      documentPx: unique((r) => r.doc),
      scrollPx: unique((r) => r.travel),
      beatPx: unique((r) => r.beat),
      designs: unique((r) => r.design),
      wipeClasses: unique((r) => r.wipes).sort(),
      singleImage: rows.filter((r) => r.webp.length === 1).length,
      distinctImages: unique((r) => r.webp).length,
      proceduralIds: entries.filter((_, i) => !rows[i].webp.length).map((r) => r.id),
    });
  }
  await page.goto(base + "backstretch/");
  await page.waitForSelector(".relay[data-ready]");
  const chapterDrawings = await page.evaluate(
    async ({ source, entries, inputs }) => {
      await document.fonts.load('900 52px "Barlow Condensed"');
      const url = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
      const { draw } = await import(url);
      URL.revokeObjectURL(url);
      const table = [];
      for (const site of entries) {
        const img = new Image();
        if (site.image) {
          img.src = "/atlas50/" + site.image + ".webp";
          await img.decode();
        }
        function count(x, omitText) {
          const outputs = [];
          for (const k of [4, 2, 0, 1, 3]) {
            // Independent backing store for each trial. Never reuse a canvas.
            const canvas = document.createElement("canvas");
            canvas.width = canvas.height = 720;
            const ctx = canvas.getContext("2d", { willReadFrequently: true });
            if (omitText) ctx.fillText = () => {};
            draw(ctx, site, img, x, 0.46, 1.25, k, []);
            const pixels = new Uint32Array(ctx.getImageData(0, 0, 720, 720).data.buffer);
            const identical = outputs.some((prev) => {
              for (let i = pixels.length - 1; i >= 0; i--) if (prev[i] !== pixels[i]) return false;
              return true;
            });
            if (!identical) outputs.push(pixels);
          }
          return outputs.length;
        }
        const distinct = inputs.map((x) => count(x, false));
        const noText = inputs.map((x) => count(x, true));
        table.push({ id: site.id, distinct, noText });
      }
      return table;
    },
    { source, entries, inputs },
  );
  const groups = Object.create(null);
  for (const { id, distinct, noText } of chapterDrawings) {
    const key = distinct.join("/") + " → " + noText.join("/");
    (groups[key] ??= []).push(id);
  }
  const all = slider.flatMap((r) => r.result);
  const roundZero = (n) => +((n * 100) / (720 * 720)).toFixed(3) === 0;
  console.log(
    JSON.stringify(
      {
        commit: execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
        base,
        node: process.version,
        browser: browser.version(),
        auditMatchesFile,
        layout,
        slider: {
          total: all.length,
          changedFromZeroAt37: all.filter(([m]) => m > 0).length,
          noChangeAt100: all.filter(([, b]) => b === 0).length,
          noChangeAt100Rounded: all.filter(([, b]) => roundZero(b)).length,
          almostEqualEndpointsById: Object.fromEntries(
            slider
              .filter((r) => r.result.some(([, b]) => b < 10))
              .map((r) => [r.id, r.result.map(([, b]) => b)]),
          ),
          nonemptyHashAfterNativeScrolling: slider.filter((r) => r.hash).map((r) => r.id),
        },
        drawing: {
          inputs,
          y: 0.46,
          t: 1.25,
          trail: [],
          groupsByUniqueCountWithTextThenWithout: groups,
          allFiveIdenticalAtBothHistoricalInputs: chapterDrawings.filter(
            (r) => r.distinct[0] === 1 && r.distinct[1] === 1,
          ).length,
          allFiveIdenticalAtAllInputsWithTextSuppressed: chapterDrawings.filter((r) =>
            r.noText.every((n) => n === 1),
          ).length,
        },
        errors,
      },
      null,
      2,
    ),
  );
} finally {
  await browser.close();
}
