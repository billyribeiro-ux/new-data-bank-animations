import { chromium, webkit, firefox } from "playwright-core";
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { sites } from "../src/lib/lens/editorial/index.ts";
import { url, directory } from "../src/lib/lens/score.ts";
const host = "http://127.0.0.1:4520",
  reports = [];
for (const engine of [chromium, webkit, firefox]) {
  const chrome = engine === chromium;
  const b = await engine.launch(chrome ? { channel: "chrome" } : {});
  const errors = [],
    report = { engine: engine.name(), version: b.version(), results: [], errors };
  try {
    const p = await b.newPage({ viewport: { width: 1360, height: 840 } });
    p.setDefaultTimeout(12000);
    p.on("pageerror", (e) => errors.push([p.url(), e.message]));
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push([r.url(), r.status()]);
    });
    async function load(path) {
      await p.goto(host + path);
      await p.waitForSelector("[data-ready=true]");
      await p.evaluate(() => document.fonts.ready);
    }
    async function shot(name) {
      await p.waitForTimeout(250);
      await p.screenshot({ path: "evidence/lens-" + name + ".jpg", quality: 87 });
    }
    const at = async (i) => p.waitForSelector('[data-index="' + i + '"]');
    const btn = (name) => p.getByRole("button", { name, exact: true });
    async function download(button) {
      const [d] = await Promise.all([p.waitForEvent("download"), button.click()]);
      return readFileSync(await d.path());
    }
    if (chrome) {
      await load("/lens/");
      await shot("gallery");
      assert.equal(await p.locator("article").count(), 20);
      await btn("First 50").click();
      await p.waitForURL(/picks=1/);
      await p.locator("article button").first().click();
      await p.locator("header button[aria-pressed]").click();
      assert.equal(await p.locator("article").count(), 1);
      await p.getByLabel("Mode", { exact: true }).selectOption({ index: 7 });
      await p.locator("article a").click();
      await at(7);
      await p.waitForSelector("[data-engine=solo]");
      await p.locator("nav a").click();
      await at(7);
      await p.waitForSelector("[data-engine=lenis]");
      report.gallery = "first 50, favourites, chapter selection, solo and full";
    }
    for (const i of [0, 50]) {
      const s = sites[i];
      await load(url(s));
      await p.waitForSelector("[data-engine=lenis]");
      const canvas = p.locator("canvas");
      const kind = await p.locator("[data-kind]").getAttribute("data-kind");
      if (chrome) await shot(s.slug);
      await btn("Pause").click();
      await p.waitForTimeout(120);
      const t = await canvas.getAttribute("data-time");
      await p.waitForTimeout(180);
      assert.equal(await canvas.getAttribute("data-time"), t);
      await btn("Resume").click();
      await p.waitForTimeout(175);
      assert.notEqual(await canvas.getAttribute("data-time"), t);
      await p.mouse.move(300, 210);
      await p.mouse.wheel(0, 300);
      await p.waitForURL(/chapter=2$/);
      await at(2);
      await p.mouse.wheel(0, -300);
      await p.waitForURL(host + url(s));
      await at(1);
      await btn("Director controls").click();
      await p.locator("dialog select").first().selectOption({ index: 4 });
      if (chrome) {
        const json = JSON.parse((await download(p.getByText("Settings ↓"))).toString());
        assert.equal(json.project, s.name);
        const csv = (await download(p.getByText("Links CSV ↓"))).toString();
        assert.equal(csv, directory(s, host));
        const png = await download(p.getByText("Artwork PNG ↓"));
        assert(png.readUInt32BE(16) > 600);
      }
      await btn("Close").click();
      await btn("Chapters").click();
      assert.equal(await p.locator(".ln-entry").count(), 24);
      await p.locator(".ln-entry button").last().click();
      await p.waitForURL(/chapter=24$/);
      await at(24);
      await p.emulateMedia({ reducedMotion: "reduce" });
      await p.waitForSelector("[data-engine=native]");
      await p.locator("footer button").click();
      await at(1);
      await p.emulateMedia({ reducedMotion: "no-preference" });
      await p.waitForSelector("[data-engine=lenis]");
      report.results.push({
        slug: s.slug,
        kind,
        pause: true,
        wheelBothWays: true,
        chapterMenu: true,
        reducedMotion: true,
        exports: chrome ? "CSV, PNG, JSON" : "untested",
      });
      console.log(engine.name(), s.slug, kind);
    }
    if (chrome) {
      await p.setViewportSize({ width: 390, height: 844 });
      await load(url(sites[350]));
      await shot("mobile");
      await p.addInitScript(() => {
        const old = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (key, ...args) {
          return key.startsWith("webgl") ? null : old.call(this, key, ...args);
        };
      });
      await load(url(sites[0]));
      await p.waitForSelector("[data-kind=canvas]");
      await p.keyboard.press("End");
      await at(24);
      report.webglDisabled = true;
    }
    reports.push(report);
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
}
writeFileSync("evidence/lens-live.json", JSON.stringify({ host, reports }, null, 2) + "\n");
