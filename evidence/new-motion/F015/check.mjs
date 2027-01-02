import { chromium } from "playwright-core";
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
const dir = fileURLToPath(new URL(".", import.meta.url));
const output = process.env.OUT || dir;
mkdirSync(output, { recursive: true });
const url = (process.env.BASE || "http://127.0.0.1:4519/") + "atlas50/return-address/";
const browser = await chromium.launch({ channel: "chrome" });
const report = {
  browser: browser.version(),
  url,
  errors: [],
  notes: [],
  views: [],
  solo: [],
  checks: [],
};
function watch(p) {
  p.setDefaultTimeout(5500);
  p.on("pageerror", (e) => report.errors.push(String(e)));
  p.on("response", (r) => {
    if (r.status() >= 400) report.errors.push([r.status(), r.url()]);
  });
  p.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning")
      report.notes.push([m.type(), m.text().slice(0, 350)]);
  });
}
async function jump(p, i) {
  await p.evaluate(
    (i) => document.querySelector("#s" + i).scrollIntoView({ behavior: "instant" }),
    i,
  );
  await p.waitForSelector('.postal[data-stop="' + i + '"]');
}
async function shot(p, file) {
  await p.screenshot({ path: output + "/" + file + ".jpg", type: "jpeg", quality: 85 });
}
const sizes = [
  [1440, 900],
  [1920, 1080],
  [1280, 800],
  [1024, 768],
  [768, 1024],
  [430, 932],
  [390, 844],
  [375, 812],
  [320, 568],
  [844, 390],
];
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(page);
  await page.goto(url);
  await page.waitForSelector(".postal[data-ready]");
  assert.equal(await page.locator("section").count(), 20);
  assert.equal(await page.locator(".reading").count(), 0);
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    const v = { width, height, issues: [] };
    report.views.push(v);
    const issues = await page.evaluate(async () => {
      const wait = () => new Promise(requestAnimationFrame);
      const result = [];
      const box = (s) => document.querySelector(s).getBoundingClientRect();
      for (const [j, s] of [...document.querySelectorAll(".rail section")].entries()) {
        s.scrollIntoView({ behavior: "instant" });
        await wait();
        await wait();
        await wait();
        const copy = box(".copy"),
          nav = box("nav"),
          bar = box("header");
        const mismatch = Number(document.querySelector(".postal").dataset.stop) !== j + 1;
        const over = document.documentElement.scrollWidth - innerWidth;
        if (
          copy.top < bar.bottom - 1 ||
          copy.bottom > nav.top + 1 ||
          over > 1 ||
          mismatch ||
          nav.left < -1 ||
          nav.right > innerWidth + 1 ||
          document.querySelector("nav").scrollWidth > nav.width + 1
        )
          result.push({
            s: j + 1,
            head: Math.round(copy.top - bar.bottom),
            foot: Math.round(nav.top - copy.bottom),
            over,
            mismatch,
            nav: document.querySelector("nav").scrollWidth - nav.width,
          });
      }
      return result;
    });
    v.issues.push(...issues);
    console.log(width, height, JSON.stringify(issues).slice(0, 700));
    if (width === 1440 || width === 390) {
      for (const i of [1, 6, 9, 11, 15, 20]) {
        await jump(page, i);
        await shot(page, (width === 1440 ? "wide" : "phone") + "-" + i);
      }
    }
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  await jump(page, 1);
  await page.mouse.wheel(0, 387);
  await page.waitForFunction(() => scrollY > 90);
  await page.keyboard.press("ArrowRight");
  const stop = Number(await page.locator(".postal").getAttribute("data-stop"));
  assert.ok(stop >= 2);
  await page.getByRole("button", { name: /Index/ }).click();
  assert.equal(await page.locator("dialog a").count(), 40);
  await page.locator("dialog .row a").nth(10).click();
  await page.waitForSelector('.postal[data-stop="6"]');
  await page.getByRole("button", { name: /Port Alder/ }).click();
  await page.getByRole("button", { name: /Next stop/ }).click();
  await page.waitForSelector('.postal[data-stop="7"]');
  await page.goBack();
  await page.waitForSelector('.postal[data-stop="6"]');
  await page.goForward();
  await page.waitForSelector('.postal[data-stop="7"]');
  await jump(page, 9);
  await page.waitForFunction(() => location.hash === "#s9");
  await page.reload();
  await page.waitForSelector('.postal[data-ready][data-stop="9"]');
  assert.equal(await page.locator(".copy h2").innerText(), "Box B");
  await jump(page, 20);
  await page.waitForSelector(".ticket");
  assert.match(await page.locator(".copy p").innerText(), /Port Alder/);
  const download = page.waitForEvent("download");
  await page.locator(".ticket").click();
  assert.equal((await download).suggestedFilename(), "night-mail-B.svg");
  await page.locator("footer button").last().click();
  await page.waitForSelector('.postal[data-stop="1"]');
  report.checks.push(
    "wheel, arrow navigation, route, index, reload, back/forward, receipt, replay",
  );
  report.pacing = await page.evaluate(async () => {
    const times = [];
    window.shifts = [];
    new PerformanceObserver((l) =>
      l.getEntries().forEach((e) => {
        if (!e.hadRecentInput) window.shifts.push(e.value);
      }),
    ).observe({ type: "layout-shift", buffered: true });
    let prev = 0;
    const scroll = Array.from(document.querySelectorAll("section")).map(
      (el) => el.getBoundingClientRect().top + scrollY,
    );
    for (let i = 0; i <= 144; i++) {
      const t = 19 * (1 - Math.abs(i / 72 - 1));
      const n = Math.floor(t);
      scrollTo(0, scroll[n] + (t - n) * ((scroll[n + 1] ?? scroll[n]) - scroll[n]));
      const now = await new Promise(requestAnimationFrame);
      if (i > 0) times.push(now - prev);
      prev = now;
    }
    times.sort((a, b) => a - b);
    return {
      frames: times.length,
      p50Ms: +times[72].toFixed(2),
      p95Ms: +times[136].toFixed(2),
      slowestMs: +times.at(-1).toFixed(2),
      layoutShiftSum: window.shifts.reduce((a, b) => a + b, 0),
    };
  });
  report.checks.push("accelerated reverse journey");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForSelector(".postal.reading[data-ready]");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator("#s6 button").first().click();
  assert.match(await page.locator("#s20 p").innerText(), /Muir Island/);
  await shot(page, "reading");
  for (let i = 1; i <= 20; i++) {
    await page.goto(url + "?solo=" + i, { waitUntil: "domcontentloaded" });
    await page.waitForSelector(".postal.reading[data-ready] #s" + i);
    assert.equal(await page.locator("section").count(), 1);
    report.solo.push(await page.locator("section").getAttribute("aria-label"));
  }
  report.checks.push("all solo links in reduced motion");
  const phone = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  watch(phone);
  await phone.goto(url + "?solo=6");
  await phone.waitForSelector(".postal[data-ready]");
  await phone.getByRole("button", { name: /Port Alder/ }).tap();
  await phone.locator("nav a").tap();
  await phone.waitForSelector('.postal[data-ready][data-stop="6"]');
  await phone.getByRole("button", { name: "Airfield" }).tap();
  await phone.waitForSelector('.postal[data-stop="17"]');
  await phone.evaluate(() =>
    document
      .querySelector("canvas")
      .getContext("webgl2")
      .getExtension("WEBGL_lose_context")
      .loseContext(),
  );
  await phone.waitForSelector(".postal.reading");
  assert.match(await phone.locator("#s20 p").innerText(), /Port Alder/);
  report.checks.push("touch emulation, solo to story, WebGL context loss, retained choice");
} catch (e) {
  report.errors.push(String(e));
  console.log(e);
  process.exitCode = 1;
} finally {
  writeFileSync(output + "/results.json", JSON.stringify(report, null, 2) + "\n");
  await browser.close();
  console.log(report.checks, report.pacing, report.errors, report.notes.slice(0, 2));
  if (report.errors.length || report.views.some((x) => x.issues.length)) process.exitCode = 1;
}
