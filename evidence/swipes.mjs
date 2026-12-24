import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--enable-unsafe-swiftshader"],
});
const slugs = [
  "kiri",
  "dune",
  "rivet",
  "breakers",
  "clay",
  "loom",
  "leaf",
  "grove",
  "orbitals",
  "plume",
  "kinetic",
  "matter",
  "tint",
  "petal",
  "trace",
  "signal",
  "gridline",
  "metro",
  "parcel",
  "tempo",
  "desk",
  "courts",
  "garden",
  "pressroom",
];
const base = "http://127.0.0.1:4480/";
const errors = [];
const report = [];
async function run(start, width = 390, height = 844) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width === 390 });
  page.setDefaultTimeout(5500);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (e) => {
    if (e.type() === "error") errors.push(e.text());
  });
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  const session = await page.context().newCDPSession(page);
  async function swipe(forward) {
    const sign = forward ? 1 : -1;
    const send = (type, y) =>
      session.send("Input.dispatchTouchEvent", { type, touchPoints: y ? [{ x: 120, y }] : [] });
    await send("touchStart", 422 + 100 * sign);
    for (let i = 1; i <= 12; i++) {
      await send("touchMove", 422 + sign * (100 - i * 18));
      await page.waitForTimeout(20);
    }
    await page.waitForTimeout(130);
    await send("touchEnd");
  }
  const at = async (i) =>
    page.waitForFunction(
      (n) =>
        Math.abs(scrollY / innerHeight - n) < 0.005 &&
        document.querySelectorAll(".panel")[n]?.inert === false,
      i,
    );

  for (const slug of slugs.slice(start, start + 8)) {
    try {
      await page.goto(base + (slug ? slug + "/" : ""));
      await page.waitForSelector(".intro", { state: "hidden" });
      await at(0);
      await swipe(true);
      await at(1);
      await page.waitForTimeout(150);
      await swipe(false);
      await at(0);
      report.push({ width, slug, backAtStart: true });
      console.log("OK", slug);
    } catch (e) {
      console.log(
        "failed",
        slug,
        width,
        await page.evaluate(() => [
          scrollY,
          document.querySelector(".panel:not([inert])")?.getAttribute("aria-label"),
        ]),
        e.message.slice(0, 200),
      );
    }
  }
  await page.close();
}
try {
  await Promise.all([run(0), run(8), run(16)]);
} finally {
  await browser.close();
}
console.log("Errors", errors);
fs.writeFileSync("evidence/swipes.json", JSON.stringify({ report, errors }, null, 2));
assert.equal(errors.length, 0);
assert.equal(report.length, 24);
