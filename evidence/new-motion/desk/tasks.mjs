import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
const browser = await chromium.launch({ channel: "chrome" });
const base = process.env.BASE || "http://127.0.0.1:4526/";
const out = "evidence/new-motion/";
const report = { chrome: browser.version(), errors: [], tasks: [] };
const mark = (task) => {
  console.log(task);
  report.tasks.push(task);
};
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 800 }, hasTouch: true });
  p.setDefaultTimeout(5000);
  p.on("pageerror", (e) => report.errors.push(e.message));
  const go = async (path) => {
    await p.goto(base + path);
    await p.waitForSelector("[data-ready=yes]");
    await p.evaluate(() => document.fonts.ready);
  };
  const see = async (i) => {
    await p.evaluate((i) => document.getElementById("s" + i).scrollIntoView(), i);
    await p.waitForTimeout(250);
  };
  const click = (sel) => p.locator(sel).click();
  await go("carbon/");
  await click(".desk .do");
  await p.locator(".objects button").last().tap();
  await click(".tag");
  assert.match(await p.innerText(".tag"), /eleven/);
  await see(7);
  await p.waitForFunction(() => document.querySelector(".leaf b").style.opacity === "0");
  await p.fill("input[type=text]", "Green rangefinder");
  const pressure = p.locator("input[type=range]");
  await pressure.focus();
  await p.keyboard.press("Home");
  assert.match(await p.innerText("#s9"), /Too faint/);
  await p.screenshot({ path: out + "F063/light.jpg", quality: 82 });
  await p.keyboard.press("End");
  await p.screenshot({ path: out + "F063/heavy.jpg", quality: 82 });
  assert.equal(await p.locator(".leaf b").last().innerText(), "GREEN RANGEFINDER");
  await p.reload();
  await p.waitForSelector("[data-ready=yes]");
  assert.equal(await p.inputValue("input[type=text]"), "Green rangefinder");
  await p.fill("input[type=text]", "Rangefinder No. 11");
  assert.equal(await p.locator(".leaf b").last().innerText(), "RANGEFINDER NO. 11");
  mark("Camera, tag, typing, pressure, reload and three reactive copies");
  await p.locator(".cards button").first().click();
  assert.equal(await p.locator("#s11 button").count(), 0);
  assert.equal(await p.locator(".punch button:enabled").count(), 0);
  await p.locator(".cards button").last().click();
  await click("#s11 button");
  await p.locator(".punch button").first().click();
  assert.match(await p.innerText("#s13"), /Wrong service/);
  await p.locator(".punch button").nth(3).tap();
  await see(14);
  assert.match(await p.innerText(".receipt"), /Released/);
  await p.screenshot({ path: out + "F063/release.jpg", quality: 84 });
  const pdf = await p.pdf({ format: "A4" });
  const pages = (pdf.toString("latin1").match(/\/Type\s*\/Page\b/g) || []).length;
  assert.equal(pages, 1);
  await click("#s15 .do");
  assert.match(await p.innerText(".receipt"), /In store/);
  mark("Wrong owner, locked route, wrong platform, release, single-page print and reset");
  await see(7);
  await p.waitForFunction(() => document.querySelector(".leaf b").style.opacity === "0");
  await p.evaluate(() =>
    document
      .querySelector(".leaves canvas")
      .getContext("webgl2")
      .getExtension("WEBGL_lose_context")
      .loseContext(),
  );
  await p.waitForFunction(() => Number(document.querySelector(".leaf b").style.opacity) === 1);
  mark("WebGL context loss restores readable DOM copies");
  await go("backstretch-pass/");
  const current = async (n) =>
    p.waitForFunction((i) => document.querySelector("main").dataset.shot === String(i), n);
  await click(".play");
  await p.waitForTimeout(390);
  await p.mouse.wheel(0, 130);
  await p.waitForFunction(() =>
    document.querySelector(".play").innerText.toLowerCase().includes("play"),
  );
  const start = await p.evaluate(() => scrollY);
  await p.waitForTimeout(210);
  assert.equal(await p.evaluate(() => scrollY), start);
  await p.keyboard.press("End");
  await current(6);
  await p.keyboard.press("Home");
  await current(1);
  await p.locator(".rail button").nth(3).click();
  await current(4);
  await p.locator(".rail button").nth(5).click();
  await current(6);
  await p.goBack();
  await current(4);
  await p.goForward();
  await current(6);
  await p.keyboard.press("ArrowLeft");
  await current(5);
  await p.reload();
  await current(5);
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForTimeout(180);
  await current(5);
  await p.locator(".phases button").first().tap();
  await current(3);
  mark("Interrupted playback, keyboard, history traversal, phone resize and touch selection");
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.waitForSelector(".quiet");
  assert.equal(await p.locator("main section").count(), 6);
  assert.equal(await p.locator(".reel").count(), 0);
  await p.emulateMedia({ reducedMotion: "no-preference" });
  await p.waitForSelector(".reel");
  await p.goto("about:blank");
  await p.route("**/pass/grip.webp", (r) => r.abort());
  await go("backstretch-pass/#s4");
  await p.waitForSelector(".missing button");
  await p.unroute("**/pass/grip.webp");
  await click(".missing button");
  await p.waitForFunction(() => document.querySelector(".window img")?.naturalWidth > 0);
  mark("Reduced motion, blocked grip and successful photo retry");
  await p.setViewportSize({ width: 1280, height: 800 });
  await go("backstretch-pass/");
  const cdp = await p.context().newCDPSession(p);
  const events = [];
  cdp.on("Tracing.dataCollected", (q) => events.push(...q.value));
  await cdp.send("Tracing.start", {
    categories: "devtools.timeline,blink.user_timing",
    transferMode: "ReportEvents",
  });
  report.roundTrip = await p.evaluate(async () => {
    const interval = [],
      meetings = [];
    let last = 0;
    for (let i = 0; i <= 240; i++) {
      const t = await new Promise(requestAnimationFrame);
      if (last) interval.push(t - last);
      last = t;
      const amount = 1 - Math.abs(i - 120) / 120;
      scrollTo(0, amount * (document.documentElement.scrollHeight - innerHeight));
      const live = document.querySelector(".phases .live");
      if (live && !live.disabled)
        meetings.push([
          live.textContent.trim(),
          getComputedStyle(document.querySelector(".reel")).getPropertyValue("--strip").trim(),
        ]);
    }
    interval.sort((a, b) => a - b);
    return {
      samples: interval.length,
      p50: interval[119],
      p95: interval[227],
      max: interval.at(-1),
      matches: [...new Set(meetings.map((x) => x.join("=")))],
    };
  });
  const finished = new Promise((r) => cdp.once("Tracing.tracingComplete", r));
  await cdp.send("Tracing.end");
  await finished;
  writeFileSync(out + "F013/round-trip.json.gz", gzipSync(JSON.stringify({ traceEvents: events })));
  assert.deepEqual(report.roundTrip.matches, ["Reach=0", "Contact=1", "Release=2"]);
  mark("Scroll reversal keeps all three grip captions on the matching row");
  assert.equal(report.errors.length, 0);
} finally {
  writeFileSync(out + "desk/tasks.json", JSON.stringify(report, null, 2));
  await browser.close();
}
