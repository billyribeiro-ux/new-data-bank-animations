import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
const base = "http://127.0.0.1:4480/relief/";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const dirs = fs
  .readdirSync(
    process.argv.includes("--prerendered")
      ? ".svelte-kit/output/prerendered/pages/relief"
      : "build/relief",
  )
  .filter((s) => /^\d{6}-/.test(s))
  .sort();
assert.equal(dirs.length, 180000);
const sample = Array.from(
  { length: 200 },
  (_, i) => dirs[i * 900 + ((i * 11) % 30) * 30 + ((i * 13) % 30)],
);
const errors = [];
function observe(p) {
  p.setDefaultTimeout(14000);
  p.on("pageerror", (error) => errors.push(error.message));
  p.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  p.on("response", (res) => {
    if (res.status() >= 400) errors.push(res.url());
  });
}
async function play([width, height]) {
  const p = await browser.newPage({ viewport: { width, height }, hasTouch: width < 1000 });
  observe(p);
  await p.goto(base);
  await p.waitForSelector(".bill img");
  const report = await p.evaluate(async (ids) => {
    const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
    const link = document.createElement("a");
    document.body.appendChild(link);
    const tiny = document.createElement("canvas");
    tiny.width = 64;
    tiny.height = 64;
    const ctx = tiny.getContext("2d", { willReadFrequently: true });
    function snapshot(node) {
      ctx.drawImage(node, 0, 0, 64, 64);
      const data = ctx.getImageData(0, 0, 64, 64).data;
      let key = 1;
      for (let i = 0; i < data.length; i += 4)
        key = Math.imul(key ^ (data[i] * 65536 + data[i + 1] * 256 + data[i + 2]), 16777619);
      return key;
    }
    let moving = 0,
      disposed = 0;
    let last;
    const covers = new Set();
    for (const id of ids) {
      link.href = "/relief/" + id + "/";
      link.click();
      let canvas;
      const start = performance.now();
      do {
        await frame();
        canvas = document.querySelector(
          '[data-guide="' + id + '"] canvas[data-rendered="WebGL 2"]',
        );
        if (performance.now() - start > 12000) throw Error("Missing WebGL frame for " + id);
      } while (!canvas);
      if (last?.isContextLost()) disposed++;
      last = canvas.getContext("webgl2");
      const first = snapshot(canvas);
      covers.add(first);
      for (let n = 0; n < 6; n++) {
        await frame();
        if (snapshot(canvas) !== first) {
          moving++;
          break;
        }
      }
    }
    link.href = "/relief/";
    link.click();
    for (let i = 0; i < 300 && !last.isContextLost(); i++) await frame();
    if (last.isContextLost()) disposed++;
    return { moving, disposed, covers: covers.size };
  }, sample);
  await p.close();
  return { width, height, ...report };
}
async function swipes(fallback) {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  observe(p);
  if (fallback)
    await p.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        return type === "webgl2" ? null : get.call(this, type, ...args);
      };
    });
  await p.goto(base + dirs[179999] + "/");
  const mode = fallback ? "Engraving" : "WebGL 2";
  await p.waitForSelector('canvas[data-rendered="' + mode + '"]');
  const session = await p.context().newCDPSession(p);
  const send = (type, y) =>
    session.send("Input.dispatchTouchEvent", { type, touchPoints: y ? [{ x: 135, y }] : [] });
  const times = [];
  for (const sign of [1, -1]) {
    const before = Date.now();
    await send("touchStart", 422 + 100 * sign);
    for (let i = 1; i <= 12; i++) {
      await send("touchMove", 422 + sign * (100 - i * 18));
      await p.waitForTimeout(20);
    }
    await p.waitForTimeout(140);
    await send("touchEnd");
    await p.waitForFunction(
      (i) =>
        document
          .querySelector('section[data-scene="' + i + '"]')
          .style.getPropertyValue("--offset")
          .trim() === "0",
      sign === 1 ? 1 : 0,
    );
    times.push(Date.now() - before);
  }
  await p.close();
  return { mode, times };
}
try {
  const views = await Promise.all(
    [
      [390, 844],
      [768, 1024],
      [1440, 900],
    ].map(play),
  );
  const mobile = [await swipes(false), await swipes(true)];
  const result = {
    browser: browser.version(),
    method:
      "One live edition of every place at each size, with 64px canvas samples, plus touch simulation on the last route with and without WebGL 2.",
    views,
    mobile,
    errors,
  };
  console.log(result);
  fs.writeFileSync("evidence/relief-playback.json", JSON.stringify(result, null, 2) + "\n");
  for (const v of views) {
    assert.equal(v.moving, 200);
    assert.equal(v.disposed, 200);
    assert.equal(v.covers, 200);
  }
  assert.equal(errors.length, 0);
} finally {
  await browser.close();
}
