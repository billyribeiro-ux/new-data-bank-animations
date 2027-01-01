import { chromium, firefox, webkit } from "playwright-core";
import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import assert from "node:assert/strict";
import { features } from "./lens-features-data.mjs";
const host = process.env.LENS_HOST ?? "http://127.0.0.1:4520",
  reports = [];
const covers = process.argv.includes("--covers");
for (const engine of covers ? [chromium] : [chromium, firefox, webkit]) {
  const chrome = engine === chromium;
  const b = await engine.launch(chrome ? { channel: "chrome" } : {});
  const errors = [],
    tests = [];
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  p.setDefaultTimeout(11000);
  p.on("pageerror", (e) => errors.push([p.url(), e.message]));
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push([r.url(), r.status()]);
  });
  const load = async (path) => {
    await p.goto(host + path, { waitUntil: "domcontentloaded" });
    await p.waitForSelector("[data-ready=true]");
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(240);
  };
  async function fits() {
    const sizes = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
    assert(sizes[0] <= sizes[1] + 1, p.url() + " overflow " + sizes);
  }
  async function download(selector) {
    const [file] = await Promise.all([p.waitForEvent("download"), p.locator(selector).click()]);
    return readFileSync(await file.path());
  }
  try {
    for (const feature of features) {
      const { slug, route, sections } = feature;
      const report = { slug, sections: [], checks: [] };
      await p.setViewportSize({ width: 1280, height: 800 });
      await p.emulateMedia({ reducedMotion: "no-preference" });
      await load(route);
      await fits();
      if (covers) {
        mkdirSync("static/lens/features", { recursive: true });
        await p.screenshot({ path: "static/lens/features/" + slug + ".jpg", quality: 86 });
        continue;
      }
      if (slug === "breakwater") {
        const canvas = p.locator("#shore canvas");
        const pixels = () => canvas.evaluate((c) => c.toDataURL("image/jpeg", 0.35));
        await p.locator(".wood .pause").click();
        const paused = await pixels();
        await p.waitForTimeout(220);
        assert.equal((await pixels()) === paused, true);
        await p.locator(".wood .pause").click();
        await p.waitForTimeout(230);
        assert.notEqual((await pixels()) === paused, true);
        await p.locator(".wood header nav button").last().click();
        await p.waitForFunction(
          () => document.querySelector("#workshop").getBoundingClientRect().top < innerHeight * 0.3,
        );
        await p.waitForTimeout(460);
        await p.locator(".well").nth(1).click();
        await p.locator(".shop input").press("End");
        const proof = p.locator("#workshop canvas");
        const shot = () => proof.evaluate((c) => c.toDataURL("image/jpeg", 0.25));
        const states = new Set();
        for (let i = 0; i < 3; i++) {
          await p.locator(".shop .block").nth(i).click();
          states.add(await shot());
        }
        assert.equal(states.size, 3);
        if (chrome) {
          const image = await download(".wood .pull");
          assert.deepEqual([image.readUInt32BE(16), image.readUInt32BE(20)], [1800, 1350]);
          report.checks.push("PNG 1800×1350");
        }
        report.checks.push(
          "frozen pixels",
          "resume",
          "navigate",
          "ink choice",
          "sunset",
          "three print layers",
        );
      } else {
        const main = p.locator("main[data-chapter]");
        report.renderer = await main.getAttribute("data-renderer");
        if (slug === "atlas" && chrome) assert.equal(report.renderer, "webgl");
        await p.evaluate(() => {
          window.sequence = [1];
          const el = document.querySelector("main[data-chapter]");
          new MutationObserver(() => window.sequence.push(+el.dataset.chapter)).observe(el, {
            attributes: true,
            attributeFilter: ["data-chapter"],
          });
        });
        await p.keyboard.press("End");
        await p.waitForSelector('[data-chapter="6"]');
        await p.waitForTimeout(1000);
        report.jump = await p.evaluate(() => window.sequence);
        assert.deepEqual(report.jump, [1, 6]);
        await p.keyboard.press("Home");
        await p.waitForSelector('[data-chapter="1"]');
        await p.waitForTimeout(1000);
        await p.keyboard.press("ArrowDown");
        await p.waitForFunction(() => scrollY > 45);
        await p.locator('button[aria-label="Pause motion"]').click();
        await p.waitForSelector('main[data-paused="true"]');
        await p.waitForTimeout(100);
        const y = await p.evaluate(() => scrollY);
        await p.mouse.wheel(0, 360);
        await p.waitForTimeout(400);
        assert.equal(await p.evaluate(() => scrollY), y);
        await p.locator('button[aria-label="Resume motion"]').click();
        await p.waitForSelector('[data-chapter="2"]');
        report.checks.push("End", "Home", "pause during movement", "wheel while paused", "resume");
        if (slug === "atlas") {
          await p.locator(".solaria .chapters").click();
          await p.locator("dialog nav button").nth(4).click();
          await p.waitForSelector('[data-chapter="5"]');
          await p.locator(".rate").click();
          await p.keyboard.press("ArrowRight");
          await p.mouse.move(880, 410);
          await p.mouse.down();
          await p.mouse.move(1060, 420, { steps: 6 });
          await p.mouse.up();
          report.checks.push("chapter menu", "speed control", "rotation input");
        }
      }
      await p.setViewportSize({ width: 390, height: 844 });
      await p.emulateMedia({ reducedMotion: "reduce" });
      for (const entry of sections) {
        await load(entry.url);
        await fits();
        if (slug !== "breakwater")
          assert.equal(
            await p.locator("main[data-chapter]").getAttribute("data-chapter"),
            String(entry.position),
          );
        else
          assert(
            await p
              .locator("#" + entry.anchor)
              .evaluate(
                (el) =>
                  el.getBoundingClientRect().top < innerHeight &&
                  el.getBoundingClientRect().bottom > 0,
              ),
            entry.url,
          );
        if (chrome && entry.position === 1)
          await p.screenshot({ path: "evidence/lens-" + slug + "-mobile.jpg", quality: 86 });
        if (chrome && slug === "axis" && entry.position === 5) {
          await p.getByLabel("Preview text").fill("River");
          await p.locator('input[type="range"]').first().press("Home");
          const file = await download(".deck .designer");
          assert.match(file.toString(), /font-variation-settings:.*wght.*100/);
          assert.match(file.toString(), /font\/woff2;base64/);
          report.checks.push("CSS with embedded WOFF2");
        }
        report.sections.push(entry.name);
      }
      console.log(engine.name(), slug, report);
      tests.push(report);
    }
    assert.deepEqual(errors, []);
    reports.push({ engine: engine.name(), version: b.version(), tests, errors });
  } finally {
    await b.close();
  }
}
if (!covers)
  writeFileSync(
    "evidence/lens-features.json",
    JSON.stringify(
      {
        method:
          "Desktop 1280×800 interactions and 390×844 reduced-motion section links in three engines. Chrome verifies both downloaded files. Mobile sizes are emulated.",
        reports,
      },
      null,
      2,
    ) + "\n",
  );
