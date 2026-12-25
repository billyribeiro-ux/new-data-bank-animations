import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const base = "http://127.0.0.1:4480/";
const sheet = await browser.newPage();
const errors = [];
await sheet.goto(base);
const links = await sheet
  .locator(".posters a")
  .evaluateAll((rows) => rows.map((a) => a.pathname).slice(32));
assert.equal(links.length, 168);
await sheet.goto("about:blank");
await sheet.evaluate(() => {
  const grid = document.createElement("canvas");
  grid.width = 2400;
  grid.height = 1750;
  window.grid = grid;
});
async function run(start) {
  const p = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(6000);
  p.on("pageerror", (e) => errors.push(e.message));
  for (let i = start; i < links.length; i += 4) {
    await p.goto(new URL(links[i], base).href);
    await p.waitForSelector(".stage.quiet .landing :is([data-painted],img)");
    await p.evaluate(async () => {
      await document.fonts.ready;
      await document.querySelector(".landing img")?.decode();
    });
    const data = await p.screenshot({ type: "jpeg", quality: 84 });
    await sheet.evaluate(
      async ([index, raw]) => {
        const im = new Image();
        im.src = "data:image/jpeg;base64," + raw;
        await im.decode();
        const ctx = window.grid.getContext("2d");
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(im, (index % 12) * 200, Math.floor(index / 12) * 125, 200, 125);
      },
      [i, data.toString("base64")],
    );
  }
  await p.close();
}
try {
  await Promise.all([0, 1, 2, 3].map(run));
  const data = await sheet.evaluate(() => window.grid.toDataURL("image/jpeg", 0.94).split(",")[1]);
  fs.writeFileSync("evidence/covers.jpg", Buffer.from(data, "base64"));
  console.log(links.length, errors.length);
  assert.equal(errors.length, 0);
} finally {
  await browser.close();
}
