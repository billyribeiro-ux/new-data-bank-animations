import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
const base = process.env.BASE || "http://127.0.0.1:4524/";
const errors = [];
try {
  const p = await b.newPage({ viewport: { width: 1360, height: 830 } });
  p.setDefaultTimeout(8000);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  const wait = (t) => p.waitForTimeout(t);
  const shot = async (n) => {
    if (process.env.SHOTS)
      await p.screenshot({ path: process.env.SHOTS + "/" + n + ".jpg", quality: 80 });
  };
  for (const [width, height] of [
    [1360, 830],
    [1079, 1000],
    [390, 844],
  ]) {
    await p.setViewportSize({ width, height });
    await p.goto(base + "velodrome/#proof");
    await wait(800);
    await p.evaluate(() => scrollTo(0, innerHeight * 2.7));
    await wait(300);
    const gap = await p.evaluate(
      () =>
        document.querySelector(".proof figure").getBoundingClientRect().top -
        document.querySelector(".proofword").getBoundingClientRect().bottom,
    );
    console.log("MILANO gap", width, gap);
    assert(gap > 0);
    if (width === 1079) await shot("fixed");
  }
  await p.setViewportSize({ width: 1360, height: 830 });
  const url = base + "blackwater/";
  await p.goto(url);
  await p.waitForSelector("canvas[data-engine]");
  await wait(350);
  console.log("Engine", await p.locator("canvas").getAttribute("data-engine"));
  await shot("cover");
  await p.mouse.move(940, 460);
  await p.mouse.move(800, 415, { steps: 5 });
  assert.equal(await p.locator("main section").count(), 25);
  const go = async (n) => {
    await p.locator("#leaf-" + n).evaluate((e) => e.scrollIntoView());
    await wait(230);
  };
  for (let n = 0; n < 2; n++) {
    await go(5);
    await go(1);
    await go(2);
    assert.equal(await p.locator("#leaf-2 h2").innerText(), "The Tidal Field");
  }
  await p.locator("header button").click();
  await p.locator(".ix div").nth(3).locator("a").first().click();
  await wait(1650);
  assert.equal(new URL(p.url()).hash, "#leaf-4");
  await p.getByText("Patina", { exact: true }).click();
  assert.match(await p.locator("#leaf-5").innerText(), /patina/i);
  await go(11);
  await p.locator("#leaf-11 input").press("ArrowRight");
  assert.equal(await p.locator(".stitches circle").count(), 7);
  await go(14);
  await p.locator(".flip").click();
  assert.equal(await p.locator(".flip").getAttribute("aria-expanded"), "true");
  await go(22);
  await p.locator("#leaf-22 button").last().click();
  await p.locator("#leaf-23 input").fill("Casey");
  await go(24);
  assert.equal(await p.locator("#leaf-24 h2").innerText(), "Casey");
  assert.match(await p.locator("#leaf-24 .stamp").innerText(), /studio/i);
  const [download] = await Promise.all([
    p.waitForEvent("download"),
    p.locator("#leaf-24 button").click(),
  ]);
  assert.equal(download.suggestedFilename(), "blackwater-ex-libris.png");
  await p.setViewportSize({ width: 390, height: 844 });
  await go(1);
  await wait(400);
  await shot("mobile");
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.waitForSelector(".blackwater.paused");
  assert.equal(await p.locator("canvas").count(), 0);
  for (let n = 1; n <= 25; n++) {
    await p.goto(url + "?solo=" + n);
    await p.waitForSelector(".blackwater.single");
    await p.evaluate(() => document.fonts.ready);
    assert.equal(await p.locator("section:visible").count(), 1);
    assert(await p.locator("#leaf-" + n).isVisible());
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 390);
  }
  await p.emulateMedia({ reducedMotion: "no-preference" });
  await p.addInitScript(() => Object.defineProperty(navigator, "gpu", { value: undefined }));
  await p.goto(url);
  await p.waitForSelector("canvas[data-engine=glsl]");
  await wait(350);
  await shot("fallback");
  assert.deepEqual(errors, []);
  console.log(
    "25 solos, reduced motion, WebGL2 fallback, navigation, pigment, stitches, opening and bookplate download passed",
  );
} finally {
  await b.close();
}
