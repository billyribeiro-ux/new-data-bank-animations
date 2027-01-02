// Controlled comparison of the drawing routine, independent of animation time,
// scroll position, CSS transforms, pointer and the surrounding text.
import { chromium } from "playwright-core";
import { readFileSync, writeFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { sites } from "../../../src/lib/atlas50/book.ts";
const base = process.env.BASE || "http://127.0.0.1:4524/atlas50/";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await p.goto(base + "backstretch/");
  await p.waitForSelector("[data-ready]");
  await p.evaluate(() => document.fonts.ready);
  const race = await p.evaluate(async () => {
    const main = document.querySelector(".race"),
      step = document.querySelector("section").getBoundingClientRect().height;
    const thumb = document.createElement("canvas");
    thumb.width = 96;
    thumb.height = 60;
    const c = thumb.getContext("2d");
    let previous = "",
      frames = 0,
      changes = 0,
      uncovered = 0;
    for (let i = 0; i <= 76; i++) {
      window.scrollTo(0, (i * step) / 4);
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      );
      c.drawImage(main, 0, 0, 96, 60);
      const frame = thumb.toDataURL();
      if (previous && frame !== previous) changes++;
      if (!document.querySelector(".shot")) uncovered++;
      previous = frame;
      frames++;
    }
    return { frames, changes, uncovered, step, screens: document.body.scrollHeight / innerHeight };
  });
  const code = stripTypeScriptTypes(
    readFileSync(new URL("../../../src/lib/atlas50/paint.ts", import.meta.url), "utf8"),
  ).replace("export function draw", "function draw");
  await p.addScriptTag({ content: code + "\nwindow.paintFrame=draw;" });
  const rows = await p.evaluate(async (sites) => {
    const c = document.createElement("canvas");
    c.width = c.height = 720;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    const same = (a, b) => {
      for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
      return true;
    };
    const results = [];
    for (const site of sites.slice(1)) {
      const img = new Image();
      if (site.image) {
        img.src = "/atlas50/" + site.image + ".webp";
        await img.decode();
      }
      const states = [];
      for (const x of [0.31, 0.73]) {
        const frames = [];
        for (let k = 0; k < 5; k++) {
          window.paintFrame(ctx, site, img, x, 0.46, 1.25, k, []);
          const frame = new Uint32Array(ctx.getImageData(0, 0, 720, 720).data.buffer);
          if (!frames.some((f) => same(f, frame))) frames.push(frame);
        }
        states.push(frames.length);
      }
      results.push({ id: site.id, unique: states });
    }
    return results;
  }, sites);
  writeFileSync(
    new URL("frames.json", import.meta.url),
    JSON.stringify({ race, rows }, null, 2) + "\n",
  );
  console.log(
    race,
    rows.filter((o) => Math.max(...o.unique) === 1).map((o) => o.id),
  );
} finally {
  await browser.close();
}
