import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const url = "http://127.0.0.1:4480/";
const errors = [],
  issues = [],
  results = [];
const entry = await browser.newPage();
await entry.goto(url);
const sites = await entry
  .locator(".posters a")
  .evaluateAll((nodes) => nodes.map((el) => el.pathname));
assert.equal(sites.length, 200);
await entry.close();
async function run(width, height, start) {
  const page = await browser.newPage({
    viewport: { width, height },
    reducedMotion: "reduce",
    hasTouch: width < 1000,
  });
  page.setDefaultTimeout(7500);
  page.on("pageerror", (e) => errors.push([page.url(), e.message]));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push([page.url(), m.text().slice(0, 120)]);
  });
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push([page.url(), r.url()]);
  });
  for (let i = start; i < sites.length; i += 2) {
    const path = sites[i];
    await page.goto(new URL(path, url).href);
    await page.waitForSelector(".showcase .landing");
    await page.waitForFunction(() => document.querySelector(".stage.quiet"));
    await page.evaluate(() => document.fonts.ready);
    const counts = await page.evaluate(async () => {
      const frames = Array.from(document.querySelectorAll(".showcase .panel"));
      const next = () => new Promise((resolve) => requestAnimationFrame(resolve));
      const problems = [];
      const nav = Array.from(document.querySelectorAll("footer nav button"));
      let viewCount = 0;
      for (let j = 0; j < frames.length; j++) {
        const frame = frames[j];
        if (j) nav[j].click();
        for (let t = 0; t < 20 && frame.inert; t++) await next();
        await next();
        if (frame.inert) throw Error("unreachable " + j);
        if (j === 3) frame.querySelector(".pick").click();
        if (j >= 5 && j <= 7) frame.querySelectorAll(".pick")[1].click();
        await next();
        const art = frame.querySelector(".scene-art canvas,.option-art canvas");
        if (art) {
          for (let t = 0; t < 100 && !art.dataset.painted; t++) await next();
          if (!art.dataset.painted) problems.push([j, "unpainted"]);
          else viewCount++;
        }
        const rectangle = frame.getBoundingClientRect();
        const visible = [
          ...frame.querySelectorAll("h1,h2,p,button,a,.capline,.scene-art,.option-art"),
        ];
        for (const node of visible) {
          const b = node.getBoundingClientRect(),
            control = node.matches("button,a");
          if (
            b.x < -0.5 ||
            b.right > innerWidth + 0.5 ||
            b.top < -0.5 ||
            b.bottom > innerHeight + 0.5 ||
            (control && (b.width < 43.9 || b.height < 43.9)) ||
            b.height < 1 ||
            (node.matches("h1,h2,button") && node.scrollWidth - node.clientWidth > 2)
          )
            problems.push([
              j,
              node.className || node.tagName,
              node.textContent.trim().slice(0, 22),
              ...[b.x, b.y, b.width, b.height].map(Math.round),
            ]);
        }
        const bounds = frame.querySelector(".frame");
        if (
          bounds.scrollWidth - bounds.clientWidth > 1 ||
          bounds.scrollHeight > rectangle.height + 1
        )
          problems.push([j, "overflow", bounds.scrollWidth, bounds.scrollHeight]);
        if (j === 8 && !frame.querySelector(".export")) throw Error("missing save");
      }
      if (!frames[9].querySelector('[role="contentinfo"]')) throw Error("missing footer");
      return { problems, viewCount, frames: frames.length };
    });
    if (counts.problems.length) issues.push([width, path, counts.problems]);
    if (width === 390) {
      await page.locator(".jump button").nth(8).click();
      const [file] = await Promise.all([
        page.waitForEvent("download"),
        page.locator(".export").click(),
      ]);
      const content = fs.readFileSync(await file.path(), "utf8");
      assert.ok(content.length > 24 && !/undefined|NaN|Infinity/.test(content), path);
      assert.ok(file.suggestedFilename().startsWith(path.slice(1, -1) + "."), path);
      const [artwork] = await Promise.all([
        page.waitForEvent("download"),
        page.locator(".svg-save").click(),
      ]);
      const svg = fs.readFileSync(await artwork.path(), "utf8");
      assert.ok(
        svg.includes("<svg") && svg.includes("800 800") && !/undefined|NaN|Infinity/.test(svg),
        path,
      );
      await page.locator("footer .continue").click();
      await page.waitForSelector(".directory");
      await page.locator(".endrow button").first().click();
      await page.waitForSelector(".landing");
    }
    results.push({ width, path, chapters: counts.frames, painted: counts.viewCount });
    if (results.length % 70 === 0) console.log("checked", results.length, "issues", issues.length);
  }
  await page.close();
}
try {
  await Promise.all(
    [
      [390, 844],
      [768, 1024],
      [1440, 900],
    ].flatMap(([w, h]) => [run(w, h, 32), run(w, h, 33)]),
  );
} finally {
  await browser.close();
}
const report = {
  browser: browser.version(),
  sites: sites.length,
  summary: [390, 768, 1440].map((width) => {
    const rows = results.filter((r) => r.width === width);
    return {
      width,
      sites: new Set(rows.map((r) => r.path)).size,
      chapters: rows.reduce((a, r) => a + r.chapters, 0),
      painted: rows.reduce((a, r) => a + r.painted, 0),
    };
  }),
  mobileDownloads: results.filter((r) => r.width === 390).length * 2,
  issues,
  errors,
};
fs.writeFileSync("evidence/collection.json", JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify(report).slice(0, 1000));
assert.equal(issues.length + errors.length, 0);
assert.equal(results.length, 504);
