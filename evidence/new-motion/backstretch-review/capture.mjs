/** Run from repo root with Node 26, Playwright Core and Chrome. No app modifications. */
import { chromium } from "playwright-core";
import { mkdirSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const out = process.env.OUT || mkdtempSync(join(tmpdir(), "relay-"));
mkdirSync(out, { recursive: true });
const link = "http://127.0.0.1:4524/atlas50/backstretch/";
const sizes = [
  [1280, 800],
  [390, 844],
  [1920, 1080],
  [1440, 900],
  [1024, 768],
  [768, 1024],
  [430, 932],
  [375, 812],
  [320, 568],
  [844, 390],
];
const gates = [3.5, 7.5, 11.5, 15.5];
const samples = [
  ...Array.from({ length: 39 }, (_, i) => i / 2),
  0.3,
  0.55,
  0.61,
  4.27,
  4.29,
  ...gates.flatMap((g) => [g - 0.12, g + 0.12]),
  18.86,
  "footer",
].sort((a, b) => a - b);
const browser = await chromium.launch({ channel: "chrome" });
const report = { url: link, browser: browser.version(), samples, views: {}, errors: [] };
console.log(out);
const book = await browser.newPage();
async function sheet(frames, w, h, name, cols, thumb) {
  const height = Math.round((thumb * h) / w);
  await book.setViewportSize({
    width: cols * (thumb + 4),
    height: Math.ceil(frames.length / cols) * (height + 24),
  });
  await book.setContent(
    "<style>body{margin:0;background:#191919;display:grid;grid-template-columns:repeat(" +
      cols +
      ",1fr);color:#eee;font:12px/20px monospace}div{padding:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}img{display:block;width:" +
      thumb +
      "px;height:" +
      height +
      "px}</style>" +
      frames
        .map(
          ({ data, label }) =>
            '<div><img src="data:image/jpeg;base64,' +
            data.toString("base64") +
            '">' +
            label +
            "</div>",
        )
        .join(""),
  );
  await book.screenshot({ path: join(out, name + ".jpg"), type: "jpeg", quality: 90 });
}
try {
  for (const [width, height] of sizes) {
    const key = width + "x" + height;
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: width <= 900,
      isMobile: width <= 900,
    });
    page.on("pageerror", (e) => report.errors.push([key, e.message]));
    page.on("response", (r) => {
      if (r.status() >= 400) report.errors.push([key, r.status(), r.url()]);
    });
    page.on("requestfailed", (r) => report.errors.push([key, r.url(), r.failure()]));
    await page.goto(link);
    await page.waitForSelector("[data-ready]");
    await page.evaluate(() => document.fonts.ready);
    const view = (report.views[key] = await page.evaluate(() => ({
      width: innerWidth,
      height: innerHeight,
      step: document.querySelector("section").getBoundingClientRect().height,
      documentHeight: document.documentElement.scrollHeight,
      overflow: document.documentElement.scrollWidth - innerWidth,
    })));
    const photos = [];
    view.collisions = [];
    for (const p of samples) {
      const metrics = await page.evaluate(async (p) => {
        const r = (s) => document.querySelector(s).getBoundingClientRect();
        scrollTo(
          0,
          p === "footer"
            ? document.documentElement.scrollHeight
            : Math.round(p * r("section").height),
        );
        for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
        // Compare settled typography. Playback is recorded separately without this step.
        document
          .getAnimations()
          .filter((a) => a.animationName?.includes("arrive"))
          .forEach((a) => a.finish());
        await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
        const issues = [];
        if (p !== "footer" && r(".copy").top < r("header").bottom) issues.push("header");
        if (r(".copy").bottom > r(".track").top) issues.push("course");
        if (
          [...document.querySelectorAll("h1,h2,p,nav button")].some((el) => {
            const a = document.createRange();
            a.selectNodeContents(el);
            const b = a.getBoundingClientRect();
            return b.left < 0 || b.right > innerWidth;
          })
        )
          issues.push("edge");
        return { y: scrollY, issues, title: document.querySelector("h1,h2").textContent.trim() };
      }, p);
      if (metrics.issues.length) view.collisions.push([p, ...metrics.issues]);
      const data = await page.screenshot({ type: "jpeg", quality: 90 });
      photos.push({ label: p + "  /  " + metrics.y + "px  " + metrics.title, data, p });
    }
    const portrait = width < height;
    await sheet(photos, width, height, key, portrait ? 8 : 5, portrait ? 194 : 368);
    if (width === 1280 || width === 390) {
      const pick = (seq) => seq.map((p) => photos.find((f) => f.p === p));
      await sheet(
        pick([0, 0.3, 0.55, 3.38, 3.5, 3.62, 4.27, 4.29, 9, 18.5, 18.86, 19]),
        width,
        height,
        "cuts-" + width,
        3,
        portrait ? width : 610,
      );
      await page.emulateMedia({ reducedMotion: "reduce" });
      const calm = [];
      for (const id of [1, 4, 5, 9, 12, 13, 16, 17, 20]) {
        await page.goto(link + "?solo=" + id);
        await page.waitForSelector("[data-ready] #s" + id);
        await page.waitForFunction(() => document.querySelector(".shot img")?.naturalWidth > 0);
        await page.evaluate(() => document.fonts.ready);
        calm.push({
          data: await page.screenshot({ type: "jpeg", quality: 92 }),
          label: "Reduced / solo " + id,
        });
      }
      await sheet(calm, width, height, "quiet-" + width, 3, portrait ? width : 510);
    }
    console.log(key, view.step, view.collisions);
    writeFileSync(join(out, "views.json"), JSON.stringify(report, null, 2) + "\n");
    await page.close();
  }
} finally {
  await browser.close();
}
