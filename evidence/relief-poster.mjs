import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const base = "http://127.0.0.1:4480/relief/";
const errors = [];
try {
  const p = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(base + "000001-vesper-ice-first-light-location-scout/");
  await p.waitForSelector("canvas[data-rendered]");
  const scene = p.locator("section:not([inert])");
  const jump = async (i) => {
    await p.locator("nav select").selectOption(String(i));
    await p.waitForSelector('section[data-scene="' + i + '"]:not([inert])');
  };
  const output = async () => {
    await jump(11);
    const [file] = await Promise.all([p.waitForEvent("download"), scene.locator(".solid").click()]);
    return fs.readFileSync(await file.path()).toString("base64");
  };
  const a = await output();
  await jump(4);
  await scene.getByText("Use for cover").click();
  const b = await output();
  await jump(9);
  await scene
    .locator("textarea")
    .fill("A bright seam of ice splits the blue shadow below the pass.");
  const c = await output();
  const proof = await p.evaluate(
    async (frames) => {
      const samples = [];
      const thumb = document.createElement("canvas");
      thumb.width = 720;
      thumb.height = 1020;
      const canvas = document.createElement("canvas");
      canvas.width = 1440;
      canvas.height = 2040;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      for (const data of frames) {
        const img = new Image();
        img.src = "data:image/png;base64," + data;
        await img.decode();
        ctx.drawImage(img, 0, 0);
        samples.push(new Uint32Array(ctx.getImageData(0, 0, 1440, 2040).data.buffer));
        thumb.getContext("2d").drawImage(img, 0, 0, 720, 1020);
      }
      function count(x, y, lo, hi) {
        let changed = 0;
        for (let i = lo * 1440; i < hi * 1440; i++) if (samples[x][i] !== samples[y][i]) changed++;
        return changed;
      }
      return {
        jpeg: thumb.toDataURL("image/jpeg", 0.92).split(",")[1],
        coverDelta: count(0, 1, 0, 940),
        noteDelta: count(1, 2, 1810, 2040),
        coverAfterNote: count(1, 2, 0, 940),
      };
    },
    [a, b, c],
  );
  const { jpeg, ...metrics } = proof;
  assert.ok(metrics.coverDelta > 10000 && metrics.noteDelta > 1000);
  assert.equal(metrics.coverAfterNote, 0);
  assert.equal(errors.length, 0);
  fs.writeFileSync("evidence/relief-poster.jpg", Buffer.from(jpeg, "base64"));
  fs.writeFileSync(
    "evidence/relief-poster.json",
    JSON.stringify(
      {
        browser: browser.version(),
        method:
          "Three PNG exports. Compare the top 940 rows after changing the chosen landmark, then the bottom 230 rows after changing only the note.",
        metrics,
        errors,
      },
      null,
      2,
    ) + "\n",
  );
  console.log(metrics);
} finally {
  await browser.close();
}
