import { read, save, hash } from "./relay-common.mjs";
import { chromium } from "playwright-core";
import fs from "node:fs";
import { unzipSync } from "fflate";
import assert from "node:assert/strict";
const origin = "http://127.0.0.1:4480";
const browser = await chromium.launch({ channel: "chrome" });
const errors = [],
  screens = [],
  samples = [];
const observe = (p) => p.on("pageerror", (e) => errors.push([p.url(), e.message]));
try {
  const p = await browser.newPage({ viewport: { width: 1400, height: 870 }, hasTouch: true });
  observe(p);
  const go = async (q = "") => {
    await p.goto(origin + "/relay/" + q);
    await p.waitForSelector(".stage");
  };
  const wait = async (scene) =>
    p.waitForSelector('.booth[data-scene="' + scene + '"][data-playing="false"]', {
      timeout: 10000,
    });
  await go();
  await p.waitForTimeout(550);
  await p.screenshot({ path: "evidence/relay-desktop.jpg", quality: 91 });
  await p.mouse.move(400, 330);
  const t = Date.now();
  await p.mouse.wheel(0, 420);
  await p.waitForSelector('.booth[data-playing="true"]');
  await p.waitForTimeout(1250);
  assert.equal(await p.locator(".layer").count(), 2);
  await p.screenshot({ path: "evidence/relay-cut.jpg", quality: 91 });
  await wait(2);
  const duration = Date.now() - t;
  assert(duration >= 2550 && duration < 5500);
  await p.keyboard.press("ArrowLeft");
  await wait(1);
  await p.getByRole("button", { name: /Library/ }).click();
  await p.locator('select[aria-label="Collection"]').selectOption("vitrine");
  await p.locator("input").fill("23328000");
  await p.getByRole("button", { name: /Open journey/ }).click();
  await p.waitForURL("**/*folio=23328000*");
  await wait(1);
  await p.locator('[aria-label="Chapter"]').selectOption("39");
  await wait(40);
  await p.getByRole("link", { name: /Solo section/ }).click();
  await wait(40);
  assert.equal(await p.locator('[aria-label="Next"]').count(), 0);
  const download = p.waitForEvent("download");
  await p.locator(".save").click();
  const zip = unzipSync(fs.readFileSync(await (await download).path()));
  assert.equal(Object.keys(zip).length, 42);
  assert.equal(hash(zip["player.js"]), read("relay-books").player);
  await p.getByRole("link", { name: /Full journey/ }).click();
  await wait(40);
  await p.setViewportSize({ width: 375, height: 812 });
  await go("?volume=vitrine&folio=832004&take=95");
  await p.waitForTimeout(500);
  await p.screenshot({ path: "evidence/relay-phone.jpg", quality: 91 });
  const overflow = await p.evaluate(() =>
    [...document.querySelectorAll("nav,header,.booth")].map(
      (el) => el.scrollWidth - el.clientWidth,
    ),
  );
  assert(
    overflow.every((n) => n <= 1),
    JSON.stringify(overflow),
  );
  const cdp = await p.context().newCDPSession(p);
  await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: true });
  for (const [type, y] of [
    ["touchStart", 640],
    ["touchMove", 430],
    ["touchMove", 182],
    ["touchEnd", 0],
  ]) {
    await cdp.send("Input.dispatchTouchEvent", { type, touchPoints: y ? [{ x: 175, y }] : [] });
  }
  await wait(2);
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.keyboard.press("ArrowRight");
  await wait(3);
  const still = () =>
    p
      .locator("canvas[data-index]")
      .evaluate((el) => el.toDataURL())
      .then(hash);
  const frozen = await still();
  await p.waitForTimeout(250);
  assert.equal(frozen, await still());
  await p.goto(origin + "/relay/?take=101");
  await p.getByText("outside the library", { exact: false }).waitFor();
  console.log("Playback passed");
  const q = await browser.newPage({ viewport: { width: 800, height: 570 } });
  observe(q);
  await q.addInitScript(() => {
    let now = 0;
    performance.now = () => now;
    window.freezeAt = (n) => {
      now = n;
    };
    const request = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (fn) => request(() => fn(now));
  });
  await q.goto(origin + "/relay/");
  await q.locator(".pause").click();
  for (let i = 1; i <= 100; i++) {
    const spec = await q.evaluate(async (i) => {
      const el = document.querySelector('select[aria-label="Take"]');
      const frame = () => new Promise((done) => requestAnimationFrame(done));
      el.value = String(i);
      el.dispatchEvent(new Event("change", { bubbles: true }));
      await frame();
      window.freezeAt(i * 1325);
      await frame();
      await frame();
      const layer = document.querySelector(".layer");
      return {
        take: i,
        mask: getComputedStyle(layer).clipPath,
        transform: getComputedStyle(layer.querySelector(".picture")).transform,
      };
    }, i);
    assert.notEqual(spec.mask, "none");
    const bytes = await q.screenshot({ clip: { x: 0, y: 85, width: 800, height: 380 } });
    screens.push({ ...spec, sha256: hash(bytes) });
  }
  assert.equal(new Set(screens.map((s) => s.sha256)).size, 100);
  assert.equal(new Set(screens.map((s) => s.mask)).size, 10);
  assert.equal(new Set(screens.map((s) => s.transform)).size, 10);
  await q.close();
  console.log("100 frames passed");
  await p.setViewportSize({ width: 1040, height: 720 });
  const checks = read("relay-positions").urls.filter((r) => r.chapter && !r.physical);
  for (const { url, original } of checks) {
    await p.goto(origin + url);
    const frame = p.frameLocator("iframe");
    await frame.locator("body").waitFor({ timeout: 10000, state: "attached" });
    await frame.locator("body").evaluate(async (el) => {
      for (let j = 0; j < 40 && !el.innerText.trim() && !el.querySelector("svg,img,canvas"); j++)
        await new Promise((r) => setTimeout(r, 50));
    });
    const actual = p.frames()[1].url();
    assert.equal(actual, origin + original);
    const text = await frame.locator("body").innerText();
    assert(!/^(404|500)\b/.test(text), actual);
    assert(text.trim().length > 0 || (await frame.locator("canvas,svg,img").count()) > 0);
    samples.push({ url, original });
    if (samples.length % 20 === 0) console.log(samples.length);
  }
  assert.deepEqual(errors, []);
  save("relay-browser", {
    method:
      "Local production preview in Chrome. Real wheel interval, arrow, touch, last Vitrine chapter round trip, ZIP, reduced motion and invalid input. Frozen artwork at 1,325ms for 100 stage-only screenshot hashes. First and last configured chapter of each collection checked for iframe URL and body.",
    duration,
    overflow,
    downloadMembers: Object.keys(zip).length,
    errors,
    screens,
    samples,
  });
} finally {
  await browser.close();
}
