import { chromium } from "playwright-core";
import { sites, featured, address } from "../src/lib/flagships/catalog.ts";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
const host = process.env.FLAGSHIP_ROOT ?? "http://127.0.0.1:4510";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({ reducedMotion: "reduce" });
  await p.addInitScript(() =>
    Object.defineProperty(window, "WebGL2RenderingContext", { value: undefined }),
  );
  const errors = [],
    studios = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(8500);
  async function download(button) {
    const [d] = await Promise.all([p.waitForEvent("download"), button.click()]);
    return readFileSync(await d.path(), "utf8");
  }
  async function open(s, k) {
    const j = s.chapters.findIndex((c) => c.key === k);
    assert(j >= 0, s.slug + " " + k);
    await p.goto(host + address(s, j));
    await p.locator(".sf[data-ready=true]").waitFor();
    return j;
  }
  const apex = sites[0];
  await p.goto(host + "/flagships/");
  await p.waitForTimeout(650);
  await p.getByLabel("Discipline", { exact: true }).selectOption({ index: 1 });
  await p.waitForFunction(() => document.querySelectorAll(".sf-card").length === 10);
  await p.getByLabel("Search studies").fill(apex.subject);
  await p.waitForFunction(() => document.querySelectorAll(".sf-card").length === 1);
  await p.getByLabel("Save Apex").click();
  await p.reload();
  await p.getByText("Saved · 1").click();
  await p.waitForFunction(() => document.querySelectorAll(".sf-card").length === 1);
  await p.locator(".sf-card .sf-top button").click();
  assert.equal(await p.locator(".sf-sheet .sf-item").count(), apex.chapters.length);
  const csv = await download(p.locator("dialog .sf-tools button").first());
  assert.equal(csv.trim().split("\n").length, apex.chapters.length + 1);
  assert(csv.includes(host + address(apex, 0)));
  await p.locator(".sf-sheet .sf-item").nth(2).locator("a").first().click();
  await p.locator(".sf[data-ready=true][data-chapter='3']").waitFor();
  await p.waitForTimeout(460);
  assert.equal(new URL(p.url()).searchParams.get("chapter"), "3");
  console.log("gallery and CSV");
  await open(apex, "b");
  await p.waitForFunction(() => {
    const v = document.querySelector("video");
    return v?.readyState >= 2 && v.duration === 4;
  });
  const bar = p.getByLabel("Film position");
  await bar.press("Home");
  await p.waitForFunction(() => document.querySelector("video").currentTime < 0.1);
  await bar.press("End");
  await p.waitForFunction(() => {
    const v = document.querySelector("video");
    return v.currentTime > 3.5 && !v.seeking;
  });
  const filmEnd = await p.locator("video").evaluate((v) => v.currentTime);
  console.log("film", filmEnd);
  const sketch = sites.find((s) => s.chapters.some((c) => c.key === "f"));
  await open(sketch, "f");
  const paper = p.locator(".sf-paper");
  await paper.scrollIntoViewIfNeeded();
  const { x, y, width, height } = await paper.boundingBox();
  await p.mouse.move(x + 12, y + 12);
  await p.mouse.down();
  await p.mouse.move(x + 0.75 * width, y + 0.75 * height, { steps: 10 });
  await p.mouse.up();
  const svg = await download(p.getByText("Animate SVG ↓"));
  assert(svg.includes("<polyline") && svg.includes("@keyframes"));
  console.log("animated SVG");
  for (const id of featured) {
    const s = sites[id],
      n = s.sector;
    const chapter = await open(s, "n");
    const ui = p.locator(".sf-scroll");
    if ([0, 6, 11].includes(n)) await ui.locator("input").press("End");
    else if (n === 5) await ui.locator("input[type=text]").fill("TEST");
    else if (n === 7) {
      await ui.locator("button").click();
      await ui.getByText("Tap now").click();
    } else if (n === 8) await ui.locator("input").fill("2027-04-01");
    else await ui.locator("button").first().click();
    const result = await ui.locator("[aria-live=polite]").textContent();
    assert(result.length > 0);
    await p.waitForTimeout(230);
    await p.locator(".sf nav a").click();
    await p
      .locator('.sf[data-ready=true][data-chapter="' + (chapter + 1) + '"]:not(.sf-solo)')
      .waitFor();
    assert.equal(await ui.locator("[aria-live=polite]").textContent(), result);
    await open(s, "r");
    await ui.locator("textarea").fill("Review " + s.name);
    const brief = JSON.parse(await download(ui.locator(".sf-cta")));
    assert.equal(brief.note, "Review " + s.name);
    assert.equal(brief.studio, result);
    assert.equal(brief.project, s.name);
    console.log(s.name, result);
    studios.push({ name: s.name, choice: result, estimateUSD: brief.estimateUSD });
  }
  assert.deepEqual(errors, []);
  writeFileSync(
    "evidence/flagships-flow.json",
    JSON.stringify(
      {
        browser: b.version(),
        method:
          "Chrome, reduced motion, WebGL2 disabled. Check filtering, persisted favorite, chapter CSV, film seek, pointer drawing to animated SVG, studio selections across solo and full routes and downloaded JSON notes.",
        csvRows: apex.chapters.length,
        filmEnd,
        sketch: sketch.slug,
        studios,
        errors,
      },
      null,
      2,
    ) + "\n",
  );
} finally {
  await b.close();
}
