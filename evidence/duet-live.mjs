import { chromium, webkit, firefox } from "playwright-core";
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import {
  sites as subjects,
  link as url,
  csv as sheet,
  csvHead as heading,
} from "../src/lib/duet/catalog.ts";
const host = "http://127.0.0.1:4518",
  reports = [];
for (const engine of [chromium, webkit, firefox]) {
  const main = engine === chromium,
    b = await engine.launch(main ? { channel: "chrome" } : {});
  const errors = [],
    report = { engine: engine.name(), version: b.version(), live: [], errors };
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    p.setDefaultTimeout(10000);
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    async function open(path) {
      const r = await p.goto(host + path);
      assert.equal(r.status(), 200);
      await p.waitForSelector("[data-ready=true]");
    }
    const download = async (locator) => {
      const [d] = await Promise.all([p.waitForEvent("download"), locator.click()]);
      return readFileSync(await d.path());
    };
    const shot = async (name) => {
      await p.evaluate(() => document.fonts.ready);
      await p.screenshot({ path: "evidence/duet-" + name + ".jpg", quality: 89 });
    };
    const live = p.locator("canvas[data-live=true]");
    const stage = (n) => p.locator('.du-film[data-pos="' + n + '"]').waitFor();
    if (main) {
      await open("/duet/");
      await p.waitForFunction(() =>
        [...document.images].slice(0, 8).every((img) => img.naturalWidth > 0),
      );
      await shot("gallery");
      assert.equal(await p.locator("article").count(), 24);
      await p.locator(".du-tabs button").last().click();
      await p.getByLabel("Search", { exact: true }).fill("groove-finder");
      await p.getByLabel("Reel", { exact: true }).first().selectOption({ index: 1 });
      await p.getByLabel("Solo scene").first().selectOption({ index: 21 });
      await p.locator("article button").click();
      await p.waitForURL(/solo=021/);
      await p.reload();
      await p.waitForSelector(".du-gallery[data-ready=true]");
      assert.equal(await p.locator("article button[aria-pressed=true]").count(), 1);
      assert.equal(await p.locator("article a").getAttribute("href"), url(subjects[1001], 20));
      await p.locator("article a").click();
      await stage(21);
      await live.waitFor();
      await p.locator("nav a").click();
      await stage(21);
      report.gallery = "medium, search, saved state, direct link and return";
    }
    for (const i of main ? [0, 1001, 336, 1999] : [0, 1001]) {
      const s = subjects[i],
        phone = main && [336, 1001].includes(i);
      await p.setViewportSize(phone ? { width: 390, height: 844 } : { width: 1440, height: 900 });
      await open(url(s));
      await live.waitFor();
      const pixels = () =>
        live.evaluate((el) => {
          const tmp = document.createElement("canvas");
          tmp.width = tmp.height = 80;
          tmp.getContext("2d").drawImage(el, 0, 0, 80, 80);
          return tmp.toDataURL();
        });
      const a = await pixels();
      await p.waitForTimeout(360);
      assert.notEqual(await pixels(), a);
      if (main) await shot(s.slug);
      await p.getByLabel("Pause", { exact: true }).click();
      await p.waitForTimeout(100);
      const still = await pixels();
      await p.waitForTimeout(220);
      assert.equal(await pixels(), still);
      await p.getByLabel("Resume", { exact: true }).click();
      await p.mouse.move(280, 165);
      await p.mouse.wheel(0, 200);
      await p.waitForFunction(() => scrollY > 10);
      await p.mouse.wheel(0, -260);
      await p.waitForFunction(() => scrollY <= 2);
      await stage(1);
      await p.getByLabel("Next", { exact: true }).click();
      await p.waitForURL(/chapter=2/);
      await stage(2);
      report.live.push({
        slug: s.slug,
        width: p.viewportSize().width,
        pause: true,
        reverse: true,
        step: true,
      });
      console.log(engine.name(), s.slug);
    }
    if (main) {
      await p.emulateMedia({ reducedMotion: "reduce" });
      for (const s of [subjects[0], subjects[1001]]) {
        await open(url(s, 20, false));
        await live.waitFor();
        await stage(21);
        const first = await live.evaluate((c) => c.toDataURL());
        await p.locator(".du-copy button").nth(1).click();
        await p.waitForTimeout(200);
        assert.notEqual(first, await live.evaluate((c) => c.toDataURL()));
        await p.getByLabel("Save scene").click();
        await p.locator("header button").nth(1).click();
        assert.equal(await p.locator("dialog .du-list").count(), 64);
        const data = await download(p.locator("dialog .du-menu button").nth(1));
        assert.equal(data.toString(), heading + sheet(s, host));
        await p.locator("dialog .du-list").nth(14).locator("button").first().click();
        await stage(15);
        await p.getByLabel("Print title").fill("Duet print");
        const png = await download(p.getByText("Save PNG", { exact: false }));
        assert.equal(png.readUInt32BE(16), 1440);
        assert.equal(png.readUInt32BE(20), 1800);
        await open(url(s, 62, false));
        await stage(63);
        const json = JSON.parse(
          (await download(p.getByText("Settings", { exact: false }))).toString(),
        );
        assert.deepEqual(json.links, [host + url(s, 20)]);
        assert.equal(json.settings.caption, "Duet print");
        await p.getByLabel("Next", { exact: true }).click();
        await stage(64);
        await p.locator("footer button").first().click();
        await stage(1);
      }
      report.exports =
        "Two 640-row CSVs, two PNG dimensions, persisted star and custom title in two JSON files";
      await p.addInitScript(() => {
        const original = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (key, ...args) {
          return key.startsWith("webgl") ? null : original.call(this, key, ...args);
        };
      });
      await open(url(subjects[1001]));
      await p.waitForSelector("[data-fallback=true]");
      await p.keyboard.press("End");
      await stage(640);
      report.fallback = "WebGL disabled";
    }
    assert.deepEqual(errors, []);
    reports.push(report);
  } finally {
    await b.close();
  }
}
writeFileSync("evidence/duet-live.json", JSON.stringify({ host, reports }, null, 2) + "\n");
