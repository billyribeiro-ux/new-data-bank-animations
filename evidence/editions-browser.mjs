import { chromium, firefox, webkit } from "playwright-core";
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { link, route, csv, csvHeader, filter } from "../src/lib/editions/catalog.ts";
const batch = process.argv[2];
assert(["paper", "volume"].includes(batch));
const host = process.env.EDITION_ROOT || "http://127.0.0.1:" + (batch === "paper" ? 4514 : 4515);
const { collection: c } = await import("../src/lib/editions/" + batch + ".ts");
const file = "evidence/" + batch + "-",
  reports = [],
  desktop = { width: 1440, height: 900 },
  phone = { width: 390, height: 844 };
async function run(engine) {
  const main = engine === chromium,
    b = await engine.launch(main ? { channel: "chrome" } : {});
  const errors = [],
    report = { engine: engine.name(), version: b.version(), errors, live: [], editions: [] };
  try {
    const p = await b.newPage({ viewport: desktop });
    p.setDefaultTimeout(10000);
    p.on("pageerror", (e) => errors.push(e.message.slice(0, 90)));
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    const open = async (path) => {
      const res = await p.goto(host + path);
      assert.equal(res.status(), 200);
      await p.locator(".ed[data-ready=true]").waitFor();
    };
    const canvas = p.locator("canvas[data-rendered=true]");
    const chapter = (n) => p.locator('.ed-story[data-chapter="' + n + '"]').waitFor();
    const download = async (locator) => {
      const [d] = await Promise.all([p.waitForEvent("download"), locator.click()]);
      return readFileSync(await d.path());
    };
    const gallery = "/" + batch + "/",
      lead = route(c, 0);
    if (main) {
      await open(gallery);
      await p.waitForTimeout(600);
      await p.screenshot({ path: file + "index.jpg", quality: 88 });
      assert.equal(await p.locator(".ed-poster").count(), 12);
      await p.getByLabel("Next page").first().click();
      await p.locator('input[aria-label="Search"]').fill(lead.slug);
      await p.locator('button[aria-label="Save ' + lead.slug + '"]').click();
      await p.getByLabel("Scene", { exact: true }).selectOption({ index: 48 });
      await p.waitForURL(/section=48/);
      await p.reload();
      await p.locator(".ed-home[data-ready=true]").waitFor();
      assert.equal(await p.locator(".ed-poster").getAttribute("href"), link(lead, 47));
      assert.equal(await p.locator(".ed-line button[aria-pressed=true]").count(), 1);
      await p.getByText("48 scenes", { exact: false }).last().click();
      assert.equal(await p.locator("dialog[open] .ed-item").count(), 48);
      await p.keyboard.press("Escape");
      await p.locator(".ed-poster").click();
      await chapter(48);
      await p.locator("nav a").click();
      await p.locator(".ed-story:not(.ed-solo)[data-chapter='48']").waitFor();
      report.gallery = "pagination, search, saved state, scene filter, dialog, solo and return";
    }
    for (let i = 0; i < (main ? 3 : 1); i++) {
      const e = route(c, [0, 23642, 98999][i]);
      await p.setViewportSize(i === 1 ? phone : desktop);
      await open(link(e));
      await p.locator("canvas[data-rendered=true],.ed-fallback").waitFor();
      const live = await canvas.count();
      if (main) assert(live);
      const pixels = () =>
        p.locator(".ed-art canvas").evaluate((el) => {
          const small = document.createElement("canvas");
          small.width = small.height = 96;
          small.getContext("2d").drawImage(el, 0, 0, 96, 96);
          return small.toDataURL();
        });
      if (live) {
        const before = await pixels();
        await p.waitForTimeout(360);
        assert.notEqual(await pixels(), before);
        await p.getByLabel("Pause motion").click();
        await p.waitForTimeout(150);
        const frozen = await pixels();
        await p.waitForTimeout(260);
        assert.equal(await pixels(), frozen);
        await p.getByLabel("Resume motion").click();
      }
      if (main)
        await p.screenshot({
          path: file + ["desktop", "mobile", "alternate"][i] + ".jpg",
          quality: 86,
        });
      await p.mouse.move(330, 220);
      await p.mouse.wheel(0, 190);
      await p.waitForFunction(() => scrollY > 10);
      await p.mouse.wheel(0, -260);
      await p.waitForFunction(() => scrollY < 2);
      await p.waitForTimeout(350);
      await chapter(1);
      await p.getByLabel("Next section").click();
      await p.waitForURL(/chapter=2$/);
      await chapter(2);
      report.live.push({
        slug: e.slug,
        renderer: live ? "animated, paused and resumed" : "fallback",
        wheelReversed: true,
      });
    }
    console.log(engine.name(), report.live);
    if (main) {
      await p.emulateMedia({ reducedMotion: "reduce" });
      const ids = filter(c, -1, -1, -1, -1, -1, "", null).slice(0, 12);
      for (const [i, id] of ids.entries()) {
        const e = route(c, id);
        await p.setViewportSize(i % 2 ? phone : desktop);
        await open(link(e));
        await canvas.waitFor();
        const checks = await p.evaluate(async (chapters) => {
          const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
          const root = document.querySelector(".ed-story"),
            art = root.querySelector("canvas");
          let changed = 0;
          for (const ch of chapters) {
            if (ch.index)
              document.body.dispatchEvent(
                new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }),
              );
            const ok = () =>
              Number(root.dataset.chapter) === ch.index + 1 &&
              Number(art.dataset.world) === ch.world &&
              Math.abs(Number(art.dataset.progress) - ch.beat) < 0.01;
            for (let i = 0; i < 100 && !ok(); i++) await frame();
            if (
              !ok() ||
              !root.querySelector("nav").innerText ||
              !root.querySelector(".ed-beat" + ch.beat)
            )
              throw Error(
                "Unexpected chapter " +
                  JSON.stringify(ch) +
                  " " +
                  JSON.stringify({ ...root.dataset, ...art.dataset }),
              );
            if (document.documentElement.scrollWidth > innerWidth + 2) throw Error("Page overflow");
            if (ch.beat === 2) {
              const input = root.querySelector("input");
              input.value = 79;
              input.dispatchEvent(new Event("input", { bubbles: true }));
              await frame();
              if (!root.querySelector("label").textContent.includes("79%"))
                throw Error("Control " + ch.index);
              changed++;
            }
          }
          return changed;
        }, e.chapters);
        assert.equal(checks, 12);
        report.editions.push({
          id,
          slug: e.slug,
          width: p.viewportSize().width,
          chapters: 48,
          settings: checks,
        });
        console.log(e.slug, checks);
        if (i === 0) {
          await p.getByText("☆ Collect").click();
          const png = await download(p.getByText("Save PNG", { exact: false }));
          assert.equal(png.subarray(1, 4).toString(), "PNG");
          assert(png.length > 5000);
          const saved = JSON.parse((await download(p.getByText("Collection ↓"))).toString());
          assert.equal(saved.saved[0].setting, 79);
          await p.locator("header button").last().click();
          const text = await download(p.locator("dialog button").first());
          assert.equal(text.toString(), csvHeader + csv(c, e, host));
          await p.keyboard.press("Escape");
          await p.getByText("Replay").click();
          await chapter(1);
          report.downloads = { pngBytes: png.length, settings: saved.saved.length, csvRows: 48 };
        }
        await open(link(e, i * 4 + 2));
        await chapter(i * 4 + 3);
        await canvas.waitFor();
        assert.equal(await p.locator("input").inputValue(), "79");
      }
      await p.goto(host + link(lead) + "?solo=49");
      await p.getByText(/Unknown section/).waitFor();
      if (batch === "volume") {
        await p.addInitScript(() => {
          const method = HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext = function (name, ...args) {
            return name.startsWith("webgl") ? null : method.call(this, name, ...args);
          };
        });
        await open(link(lead));
        await p.waitForFunction(() => document.querySelector(".ed-fallback")?.naturalWidth > 0);
        await p.keyboard.press("End");
        await chapter(48);
        report.noWebGL = "static artwork and navigation";
      }
    }
    assert.deepEqual(errors, []);
    reports.push(report);
  } finally {
    await b.close();
  }
}
for (const engine of [chromium, webkit, firefox]) await run(engine);
writeFileSync(file + "browser.json", JSON.stringify({ batch, host, reports }, null, 2) + "\n");
