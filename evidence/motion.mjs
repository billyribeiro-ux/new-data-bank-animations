import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch({ channel: "chrome", args: ["--enable-unsafe-swiftshader"] });
const results = [],
  errors = [];
async function run(width, height) {
  const page = await browser.newPage({ viewport: { width, height } });
  page.setDefaultTimeout(12000);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (e) => {
    if (e.type() === "error") errors.push(e.text());
  });
  await page.addInitScript(() => {
    const request = window.requestAnimationFrame.bind(window),
      cancel = window.cancelAnimationFrame.bind(window);
    const pending = new Set();
    window.stats = { pending, cls: 0, gl: [] };
    window.requestAnimationFrame = (cb) => {
      const id = request((t) => {
        pending.delete(id);
        cb(t);
      });
      pending.add(id);
      return id;
    };
    window.cancelAnimationFrame = (id) => {
      pending.delete(id);
      cancel(id);
    };
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) if (!e.hadRecentInput) window.stats.cls += e.value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto("http://127.0.0.1:4480/");
  for (let i = 0; i < 9; i++) {
    if (i) {
      await page.click("button.sites");
      await page
        .locator(".posters a")
        .nth(i % 8)
        .click();
      await page.waitForURL(
        (u) =>
          u.pathname ===
          ["/", "/sector/", "/pelagic/", "/north/", "/offset/", "/vesper/", "/flux/", "/pace/"][
            i % 8
          ],
      );
    }
    await page.waitForTimeout(1160);
    const sample = await page.evaluate(() => {
      let webgl = null;
      const canvas = document.querySelector(".sculpture canvas");
      if (canvas) {
        const gl = canvas.getContext("webgl2");
        window.stats.gl.push(gl);
        const copy = document.createElement("canvas");
        copy.width = copy.height = 64;
        const ctx = copy.getContext("2d");
        ctx.drawImage(canvas, 0, 0, 64, 64);
        const pixels = ctx.getImageData(0, 0, 64, 64).data;
        const levels = new Set(pixels.filter((_, j) => j % 4 === 1));
        webgl = {
          coverage:
            (canvas.offsetWidth * canvas.offsetHeight) /
            (canvas.parentElement.offsetWidth * canvas.parentElement.offsetHeight),
          levels: levels.size,
          error: gl.getError(),
        };
      }
      return {
        site: location.pathname,
        initialProgress: Math.abs(
          Number(document.querySelector(".panel").style.getPropertyValue("--offset")),
        ),
        cls: window.stats.cls,
        pending: window.stats.pending.size,
        liveGL: window.stats.gl.filter((gl) => !gl.isContextLost()).length,
        webgl,
      };
    });
    const row = { width, ...sample };
    results.push(row);
    if (i === 8) break;
    const before = await page.screenshot();
    await page.keyboard.press("ArrowDown");
    await page.waitForTimeout(825);
    const middle = await page.screenshot();
    await page.waitForFunction(
      () => document.querySelectorAll(".panel")[1]?.style.getPropertyValue("--offset") === "0",
    );
    const end = await page.screenshot();
    row.changed = !before.equals(middle) && !end.equals(middle) && !before.equals(end);
  }
  await page.close();
}
try {
  await Promise.all([run(390, 844), run(768, 1024), run(1440, 900)]);
} finally {
  await browser.close();
}
console.log({ browser: browser.version(), results, errors });
fs.writeFileSync(
  "evidence/motion.json",
  JSON.stringify({ browser: browser.version(), results, errors }, null, 2) + "\n",
);
assert.equal(results.filter((s) => s.changed).length, 24);
assert.equal(errors.length, 0);
for (const s of results) {
  assert.equal(s.initialProgress, 0);
  assert.ok(s.cls <= 0.05);
  assert.ok(s.pending <= Number(["/pelagic/", "/flux/"].includes(s.site)));
  assert.equal(s.liveGL, Number(s.site === "/flux/"));
  if (s.site !== "/") assert.equal(s.changed, true);
  if (s.webgl) assert.ok(s.webgl.coverage >= 0.6 && s.webgl.levels > 20 && s.webgl.error === 0);
}
