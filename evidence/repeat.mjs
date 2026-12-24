import assert from "node:assert/strict";
import { chromium } from "playwright-core";
for (const args of [[], ["--disable-accelerated-2d-canvas"]]) {
  const browser = await chromium.launch({ channel: "chrome", headless: true, args });
  try {
    const p = await browser.newPage({
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
    });
    await p.goto("http://127.0.0.1:4480/motion/#cyclone-vanes");
    await p.waitForSelector('canvas[data-frame="743"]');
    const data = await p.evaluate(() => {
      const el = document.querySelector("canvas[data-frame]"),
        slider = document.querySelector(".player input");
      const small = document.createElement("canvas");
      small.width = 168;
      small.height = 96;
      const ctx = small.getContext("2d", { willReadFrequently: true }),
        deltas = [];
      function get(t) {
        slider.value = String(t);
        slider.dispatchEvent(new Event("input", { bubbles: true }));
        ctx.drawImage(el, 0, 0, 168, 96);
        return ctx.getImageData(0, 0, 168, 96).data;
      }
      const sample = get(0.12);
      for (let i = 0; i < 100; i++) {
        get(0.41);
        get(0.77);
        const a = get(0.12);
        deltas.push(a.reduce((n, v, j) => n + (Math.abs(v - sample[j]) > 4 ? 1 : 0), 0));
      }
      return [Math.max(...deltas), deltas.filter((n) => n === 0).length];
    });
    console.log(
      args.length ? "Software" : "Default",
      data[1],
      "of 100 matched",
      data[0],
      "maximum changed channels",
    );
    assert.equal(data[1], 100);
  } finally {
    await browser.close();
  }
}
