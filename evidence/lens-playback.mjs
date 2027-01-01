import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { chromium } from "playwright-core";

const host = process.env.LENS_ORIGIN || "http://127.0.0.1:4520";
const browser = await chromium.launch({ channel: "chrome" });
const errors = [];
const report = { host, chrome: browser.version(), errors };
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
    reducedMotion: "no-preference",
    hasTouch: true,
  });
  page.setDefaultTimeout(10000);
  page.on("pageerror", (error) => errors.push(error.message));
  const button = (name) => page.getByRole("button", { name, exact: true });
  async function load(path) {
    await page.goto(host + "/lens/" + path, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("[data-ready=true]");
    await page.evaluate(() => document.fonts.ready);
  }
  async function settled(n) {
    await page.waitForFunction((n) => {
      const root = document.querySelector(".ln-film");
      return (
        +root.dataset.index === n &&
        +root.querySelector("canvas").dataset.p === n - 1 &&
        Math.abs(scrollY - ((root.offsetHeight - innerHeight) * (n - 1)) / 23) <= 1 &&
        location.search === (n === 1 ? "" : "?chapter=" + n)
      );
    }, n);
  }
  const snapshot = () =>
    page.evaluate(() => {
      const canvas = document.querySelector("canvas");
      return {
        scrollY,
        p: +canvas.dataset.p,
        time: +canvas.dataset.time,
        url: location.href,
        layer: canvas.parentElement.style.cssText,
        wipe: document.querySelector(".ln-wipe").style.cssText,
        copy: document.querySelector("main").style.cssText,
      };
    });
  await load("night-ferry/");
  await button("Next").click();
  await page.waitForFunction(() => {
    const p = +document.querySelector("canvas").dataset.p;
    if (p < 0.22 || p >= 0.45) return false;
    document.querySelector("button[aria-label=Pause]").click();
    return true;
  });
  const frozen = await snapshot();
  assert(frozen.p > 0 && frozen.p < 0.5);
  const raster = () => page.locator("canvas").evaluate((node) => node.toDataURL());
  const image = await raster();
  await page.mouse.wheel(0, 1200);
  await page.keyboard.press("End");
  await button("Chapters").click();
  await page.keyboard.press("Escape");
  await page.waitForTimeout(550);
  assert.deepEqual(await snapshot(), frozen);
  assert.equal((await raster()) === image, true, "paused raster changed");
  await button("Resume").click();
  await page.waitForFunction((p) => +document.querySelector("canvas").dataset.p > p, frozen.p);
  const resumed = await snapshot();
  assert(resumed.p < 0.85, "playback caught up with wall time instead of resuming");
  await settled(2);
  report.pause = { frozen, resumed };
  // Keep button focus to check parity with keyboard-only playback.
  await page.keyboard.press("ArrowRight");
  await settled(3);
  await page.keyboard.press("PageUp");
  await settled(2);
  await page.locator(":focus").evaluate((node) => node.blur());
  await page.keyboard.press("Shift+Space");
  await settled(1);
  report.keyboard = ["ArrowRight", "PageUp", "Shift+Space"];
  async function jump(action, from, to) {
    await page.evaluate(() => {
      const root = document.querySelector(".ln-film");
      const state = (window.jump = { chapters: [+root.dataset.index], frames: 0, covered: false });
      const watcher = new MutationObserver(() => state.chapters.push(+root.dataset.index));
      watcher.observe(root, { attributes: true, attributeFilter: ["data-index"] });
      function tick() {
        const p = +root.querySelector("canvas").dataset.p;
        if (!Number.isInteger(p)) state.frames++;
        if (root.querySelector(".ln-layer").style.opacity === "0") state.covered = true;
        state.frame = requestAnimationFrame(tick);
      }
      state.watcher = watcher;
      tick();
    });
    await action();
    await settled(to);
    const result = await page.evaluate(() => {
      const { watcher, frame, ...result } = window.jump;
      watcher.disconnect();
      cancelAnimationFrame(frame);
      return result;
    });
    assert.deepEqual(result.chapters, [from, to]);
    assert(result.frames > 4 && result.covered, "expected a covered, animated jump");
    return result;
  }
  report.jumps = [
    await jump(
      async () => {
        await button("Chapters").click();
        await page.locator(".ln-entry button").last().click();
      },
      1,
      24,
    ),
    await jump(() => page.keyboard.press("Home"), 24, 1),
  ];

  await page.mouse.move(900, 360);
  await page.mouse.wheel(0, 1300);
  await page.waitForFunction(() => +document.querySelector("canvas").dataset.p > 0.19);
  await page.mouse.wheel(0, -800);
  await settled(1);
  // A stale snap timer must not take the wheel back after the reversal.
  await page.waitForTimeout(400);
  assert.equal((await snapshot()).p, 0);
  await page.mouse.wheel(0, 300);
  await settled(2);
  await page.mouse.wheel(0, -300);
  await settled(1);
  report.wheel = ["inertial reversal", "advance", "return"];

  await page.keyboard.press("End");
  await page.waitForFunction(() => +document.querySelector("canvas").dataset.p > 0.14);
  await page.keyboard.press("Home");
  await settled(1);
  report.jumpReversal = "End interrupted by Home";

  const cdp = await page.context().newCDPSession(page);
  async function swipe(start, distance) {
    const point = (type, y) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: y === undefined ? [] : [{ x: 920, y }],
      });
    await point("touchStart", start);
    for (let i = 1; i <= 8; i++) {
      await point("touchMove", start + (distance * i) / 8);
      await page.waitForTimeout(20);
    }
    await page.waitForTimeout(150);
    await point("touchEnd");
  }
  await swipe(560, -220);
  await settled(2);
  await swipe(320, 220);
  await settled(1);
  await cdp.detach();
  report.touch = ["advance", "return"];

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForSelector("[data-engine=native]");
  await page.keyboard.press("End");
  await settled(24);
  await page.keyboard.press("ArrowLeft");
  await settled(23);
  let gate = Promise.withResolvers();
  await page.route("**/lens/reels/*.mp4", async (route) => {
    await gate.promise;
    await route.continue();
  });
  async function sought(chapter) {
    await page.waitForFunction((chapter) => {
      const video = document.querySelector("video");
      const target = ((chapter - 1) * (video.duration - 0.04)) / 23;
      return video.readyState >= 2 && !video.seeking && Math.abs(video.currentTime - target) < 0.02;
    }, chapter);
    return page.locator("video").evaluate((v) => v.currentTime);
  }
  try {
    await load("splice-house/?chapter=8");
    await settled(8);
    assert.equal(await page.locator("video").evaluate((v) => v.readyState), 0);
  } finally {
    gate.resolve();
  }
  report.reducedMedia = { chapter8: await sought(8) };
  await page.keyboard.press("End");
  await settled(24);
  await page.keyboard.press("PageUp");
  await settled(23);
  report.reducedMedia.chapter23 = await sought(23);
  // While paused, an explicit chapter button seeks without advancing time.
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.waitForSelector("[data-engine=lenis]");
  await button("Pause").click();
  const before = await snapshot();
  await button("Chapter 7").click();
  await settled(7);
  const time = await sought(7);
  await page.mouse.wheel(0, 500);
  await page.waitForTimeout(325);
  const after = await snapshot();
  assert.equal(after.time, before.time);
  assert.equal(after.p, 6);
  assert.equal(after.scrollY, 4800);
  await button("Resume").click();
  await page.waitForFunction((t) => +document.querySelector("canvas").dataset.time > t, after.time);
  report.pausedMedia = { chapter7: time, elapsed: after.time - before.time };
  await page.emulateMedia({ reducedMotion: "reduce" });
  gate = Promise.withResolvers();
  try {
    await load("splice-house/?solo=24");
    await page.waitForSelector('[data-engine="solo"][data-index="24"]');
    await page.waitForTimeout(850);
    assert.equal(await page.locator("video").evaluate((v) => v.readyState), 0);
  } finally {
    gate.resolve();
  }
  report.reducedMedia.delayedSolo24 = await sought(24);
  assert.deepEqual(errors, []);
  console.log(JSON.stringify(report, null, 2));
  writeFileSync("evidence/lens-playback.json", JSON.stringify(report, null, 2) + "\n");
} finally {
  await browser.close();
}
