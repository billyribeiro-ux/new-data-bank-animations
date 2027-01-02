/** Local observational checks. A matching section number is not a visual pass. */
import { chromium } from "playwright-core";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { gzipSync } from "node:zlib";
const url = "http://127.0.0.1:4524/atlas50/backstretch/";
const out = process.env.OUT || mkdtempSync(join(tmpdir(), "relay-tests-"));
mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: "chrome" });
const r = {
  url,
  version: b.version(),
  runtime: process.version,
  errors: [],
  timing: {},
  events: {},
  failures: [],
};
const write = () =>
  writeFileSync(join(out, "measurements.json"), JSON.stringify(r, null, 2) + "\n");
const pause = (ms) => new Promise((done) => setTimeout(done, ms));
const start = async (p, part = "") => {
  await p.goto(url + part);
  await p.waitForSelector("[data-ready]");
  await p.evaluate(() => document.fonts.ready);
  await pause(150);
};
const setup = async (width = 1280, height = 800, more = {}) => {
  const p = await b.newPage({
    viewport: { width, height },
    hasTouch: width < 900,
    isMobile: width < 900,
    ...more,
  });
  p.setDefaultTimeout(7500);
  function issue(msg) {
    (p.fault ? r.failures : r.errors).push(msg);
  }
  p.on("console", (m) => {
    if (["warning", "error"].includes(m.type())) issue(m.text().slice(0, 150));
  });
  p.on("pageerror", (err) => issue(err.message));
  p.on("requestfailed", (req) => issue([req.url(), req.failure().errorText]));
  p.on("response", (res) => {
    if (res.status() >= 400) issue([res.url(), res.status()]);
  });
  return p;
};
async function snapshot(p, name, ms = 190) {
  await pause(ms);
  r.events[name] = await p.evaluate(() => ({
    y: scrollY,
    id: location.hash,
    history: history.length,
    caption: document.querySelector("h1,h2").textContent.trim(),
    metres: document.querySelector(".readout span").textContent.trim(),
    button: document.querySelector(".play").innerText,
    active: document.activeElement.tagName + "." + document.activeElement.className,
  }));
}
async function profile(w, h, scale, seconds) {
  const p = await setup(w, h, { deviceScaleFactor: scale });
  await p.addInitScript(() => {
    window.shifts = [];
    new PerformanceObserver((list) =>
      list
        .getEntries()
        .forEach((e) => window.shifts.push([e.startTime, e.value, e.hadRecentInput])),
    ).observe({ type: "layout-shift", buffered: true });
  });
  await start(p);
  const key = w + "x" + h;
  const cdp = await p.context().newCDPSession(p);
  await pause(650);
  const initial = await p.evaluate(() => ({
    bytes: [
      performance.getEntriesByType("navigation")[0],
      ...performance.getEntriesByType("resource"),
    ].map((e) => [e.name.split("/").pop(), e.transferSize]),
    paint: performance.getEntriesByType("paint").map((e) => [e.name, e.startTime]),
    dpr: devicePixelRatio,
  }));
  const t = Date.now();
  await p.locator(".play").click();
  const times = await p.evaluate(
    (seconds) =>
      new Promise((resolve) => {
        const list = [];
        function step(now) {
          list.push([Math.round(now * 10) / 10, scrollY]);
          if (
            list.length > 2 &&
            (document.querySelector(".play").textContent.includes("Replay") ||
              now - list[0][0] > seconds * 1000)
          )
            resolve(list);
          else requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      }),
    seconds,
  );
  const intervals = times
    .slice(1)
    .map(([time], i) => time - times[i][0])
    .sort((a, b) => a - b);
  const pct = (q) => Number(intervals[Math.ceil(q * intervals.length) - 1].toFixed(2));
  r.timing[key] = {
    initial,
    elapsedMs: Date.now() - t,
    samples: times.length,
    p50: pct(0.5),
    p95: pct(0.95),
    p99: pct(0.99),
    max: pct(1),
    over25: intervals.filter((x) => x > 25).length,
    shifts: await p.evaluate(() => window.shifts),
  };
  writeFileSync(
    join(out, key + ".csv"),
    "rafMs,scrollY\n" + times.map((t) => t.join(",")).join("\n") + "\n",
  );
  await snapshot(p, key + " play end", 10);
  console.log(key, r.events[key + " play end"], pct(0.95));
  write();
  if (w === 1280) {
    // Separate instrumented replay for a Chrome timeline, excluded from the pacing sample.
    await p.locator("nav button").first().click();
    await p.evaluate(() => window.scrollTo(0, 2.7 * 528));
    await pause(500);
    const events = [];
    cdp.on("Tracing.dataCollected", (e) => events.push(...e.value));
    await cdp.send("Tracing.start", {
      categories:
        "devtools.timeline,blink.user_timing,loading,cc,disabled-by-default-devtools.timeline.frame",
      transferMode: "ReportEvents",
    });
    await p.locator(".play").click();
    await pause(4500);
    const stop = new Promise((done) => cdp.once("Tracing.tracingComplete", done));
    await cdp.send("Tracing.end");
    await stop;
    writeFileSync(
      join(out, "exchange.trace.json.gz"),
      gzipSync(JSON.stringify({ traceEvents: events })),
    );
    r.traceEvents = events.length;
  }
  await p.close();
  write();
}
async function interactions() {
  const p = await setup();
  await start(p);
  const cdp = await p.context().newCDPSession(p);
  const ev = (name, time) => snapshot(p, name, time);
  await p.locator(".play").focus();
  await p.keyboard.press("Space");
  await ev("space-start", 540);
  await p.keyboard.press("Space");
  await ev("space-pause", 540);
  await p.keyboard.press("Enter");
  await ev("enter");
  await p.locator("header button").click();
  await p.keyboard.press("Escape");
  await ev("escape");
  await p.locator("header button").click();
  await p.locator("dialog div a:first-child").nth(3).click();
  await ev("index-4");
  await p.keyboard.press("ArrowRight");
  await ev("right");
  await p.keyboard.press("ArrowLeft");
  await ev("left");
  await p.reload();
  await p.waitForSelector("[data-ready]");
  await ev("reload");
  await p.locator("nav button").nth(2).click();
  await ev("market");
  await p.setViewportSize({ width: 844, height: 390 });
  await ev("resize", 590);
  await p.setViewportSize({ width: 1280, height: 800 });
  await ev("restored", 590);
  await p.locator("nav button").first().click();
  for (let i = 0; i < 4; i++) {
    await p.locator(".speed").click();
    await ev("speed" + i, 40);
    r.events["speed" + i].speed = await p.locator(".speed").innerText();
  }
  await p.locator(".play").click();
  await ev("play", 500);
  await p.mouse.wheel(0, 120);
  await ev("interrupt-wheel", 900);
  for (let i = 0; i < 24; i++) {
    await p.mouse.wheel(0, 6);
    await pause(18);
  }
  await ev("small-deltas", 780);
  await p.mouse.wheel(0, 8200);
  await ev("fling", 350);
  await p.mouse.wheel(0, -6200);
  await ev("reverse", 1400);
  await p.keyboard.press("End");
  await ev("end", 1100);
  await p.locator("footer a").first().click();
  await ev("footer-replay");
  r.links = [];
  for (let i = 1; i <= 20; i++) {
    await start(p, "#s" + i);
    const caption = await p.locator("h1,h2").innerText();
    const title = await p.locator("#s" + i).getAttribute("aria-label");
    r.links.push([
      i,
      caption.replace(/\W/g, "").toLowerCase() === title.replace(/\W/g, "").toLowerCase(),
      await p.locator(".readout span").innerText(),
    ]);
  }
  r.heap = [];
  for (let i = 0; i < 6; i++) {
    if (i) {
      await p.goto("http://127.0.0.1:4524/atlas50/");
      await p.waitForSelector(".desk");
    }
    await start(p, "?solo=4");
    await cdp.send("HeapProfiler.collectGarbage");
    const { usedSize } = await cdp.send("Runtime.getHeapUsage");
    r.heap.push({ usedSize, ...(await cdp.send("Memory.getDOMCounters")) });
  }
  write();
  await p.close();
  const q = await setup(390, 844);
  await start(q, "#s9");
  await snapshot(q, "phone-market");
  r.buttons = await q
    .locator("nav button")
    .evaluateAll((bs) =>
      bs.map((b) => [b.getAttribute("aria-label"), b.offsetWidth, b.offsetHeight]),
    );
  await q.setViewportSize({ width: 844, height: 390 });
  await snapshot(q, "phone-rotation", 650);
  await q.setViewportSize({ width: 390, height: 844 });
  await start(q, "#s1");
  await q.locator(".play").tap();
  await snapshot(q, "touch-play", 400);
  const touch = await q.context().newCDPSession(q);
  for (const [type, y] of [
    ["touchStart", 390],
    ...Array.from({ length: 12 }, (_, i) => ["touchMove", 390 - i * 19]),
    ["touchEnd", 0],
  ]) {
    await touch.send("Input.dispatchTouchEvent", { type, touchPoints: y ? [{ x: 100, y }] : [] });
    await pause(30);
  }
  await snapshot(q, "swipe", 900);
  r.solo = {};
  for (const mode of ["no-preference", "reduce"]) {
    await q.emulateMedia({ reducedMotion: mode });
    r.solo[mode] = [];
    for (let i = 1; i <= 20; i++) {
      await start(q, "?solo=" + i);
      r.solo[mode].push(
        await q.evaluate(
          (i) => [
            i,
            document.querySelectorAll("section").length,
            !!document.querySelector("#s" + i),
            document.querySelector(".shot img")?.src.split("/").pop() || "canvas",
            document.querySelector(".play").getAttribute("href"),
          ],
          i,
        ),
      );
    }
  }
  await q.locator(".play").tap();
  await q.waitForSelector("[data-ready]");
  await snapshot(q, "open-in-story", 500);
  q.fault = true;
  await q.route("**/relay/*.webp", (req) => req.abort("failed"));
  await start(q, "?solo=4");
  await pause(600);
  r.blocked = await q.evaluate(() => [
    document.querySelector(".shot img")?.naturalWidth,
    document.querySelector(".shot img")?.alt,
  ]);
  await q.screenshot({ path: join(out, "missing.jpg"), type: "jpeg", quality: 90 });
  await q.close();
  const j = await setup(390, 844, { javaScriptEnabled: false });
  await j.goto(url + "#s10");
  await snapshot(j, "noJS");
  await j.close();
  write();
}
try {
  if (process.argv.includes("profile")) {
    await profile(1280, 800, 1, 64);
    await profile(390, 844, 3, 13);
  }
  await interactions();
} finally {
  write();
  await b.close();
}
