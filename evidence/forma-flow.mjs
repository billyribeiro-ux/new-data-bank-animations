import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";
import { root, model } from "./forma-model.mjs";
const { obj } = await import("../src/lib/forma/geometry.ts");
const { program, edition, url, featured } = model;
const base = process.env.FORMA_ROOT ?? root;
const browser = await chromium.launch({ channel: "chrome" });
try {
  const errors = [];
  async function page(offline = false) {
    const p = await browser.newPage({ reducedMotion: "reduce", offline });
    p.setDefaultTimeout(7000);
    p.on("pageerror", (e) => errors.push(e.message.slice(0, 150)));
    return p;
  }
  const p = await page();
  async function save(name) {
    const [download] = await Promise.all([
      p.waitForEvent("download"),
      p.getByRole("button", { name, exact: true }).click(),
    ]);
    return await download.path();
  }
  const role = (p, k) => p.locator('.fo-scene[data-role="' + k + '"]');
  await p.goto(base);
  await p.locator(".fo-sculpture canvas[data-time]").waitFor();
  await p.getByLabel("Subject or ID").fill("0");
  await p.getByLabel("Chapter", { exact: true }).selectOption({ label: "Lead sculpture" });
  await p.locator(".fo-thumbnail").click();
  await role(p, 0).waitFor();
  assert.equal(p.url(), base + url(0, 1, true));
  await p.locator(".fo-star").click();
  await p.locator("nav a").click();
  await p.waitForURL(base + url(0, 1));
  await p.locator(".fo-logo").click();
  await p.getByText("Reset ↺").click();
  await p.locator(".fo-grid article button").nth(1).click();
  await p.locator(".fo-line button").nth(1).click();
  await p.keyboard.press("Escape");
  await p.locator(".fo-home header .fo-button").click();
  await p.getByLabel("Move earlier").nth(1).click();
  async function openFile(name, fallback = false) {
    const [download] = await Promise.all([
      p.waitForEvent("download"),
      p.getByRole("button", { name, exact: true }).click(),
    ]);
    const path = (await download.path()) + ".html";
    await download.saveAs(path);
    const o = await page(true);
    if (fallback)
      await o.addInitScript(() => {
        const get = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (type, ...args) {
          return type === "webgl2" ? null : get.call(this, type, ...args);
        };
      });
    await o.goto(pathToFileURL(path).href);
    return o;
  }
  const reel = await openFile("Offline reel ↓", true);
  await role(reel, 1).locator('canvas[data-renderer="canvas"]').waitFor();
  await reel.keyboard.press("ArrowRight");
  await role(reel, 0).waitFor();
  await reel.close();
  await p.keyboard.press("Escape");
  const order = program(0);
  await p.goto(base + url(0, order.indexOf(56)));
  await p.getByLabel("Bend").press("Home");
  await p.getByLabel("Frame", { exact: true }).press("End");
  await role(p, 56).locator('canvas[data-time="1"]').waitFor();
  const mesh = readFileSync(await save("Save OBJ ↓"), "utf8");
  assert(mesh === obj(edition(0), 0, 1, 0.55), "OBJ differs from the selected frame");
  await p.getByText("Chapters ☰").click();
  const solo = await openFile("Offline chapter ↓");
  await role(solo, 56).waitFor();
  assert.equal(await solo.getByLabel("Bend").inputValue(), "0.55");
  await solo.close();
  await p.keyboard.press("Escape");
  await p.goto(base + url(0, order.indexOf(59)));
  await role(p, 59).locator("canvas[data-time]").waitFor();
  const csv = readFileSync(await save("Chapter CSV ↓"), "utf8");
  assert.equal(csv.trim().split("\n").length, order.length + 1);
  for (let i = 0; i < order.length; i++)
    assert(csv.includes('"' + base + url(0, i, true) + '","' + base + url(0, i) + '"'));
  const png = readFileSync(await save("PNG ↓"));
  assert.equal(png.readUInt32BE(0), 0x89504e47);
  assert(png.length > 5000);
  const site = await openFile("Offline site ↓");
  await role(site, 45).waitFor();
  await site.keyboard.press("End");
  await role(site, 60).waitFor();
  await site.close();
  await p.emulateMedia({ reducedMotion: "no-preference" });
  const s = featured[3];
  await p.goto(base + url(s.id));
  await role(p, 45).locator("canvas[data-renderer]").waitFor();
  await p.mouse.move(440, 410);
  const start = Date.now();
  await p.mouse.wheel(0, 105);
  await p.locator(".fo-track").nth(1).waitFor();
  await p.mouse.wheel(0, 105);
  await p.locator('.fo-stage[aria-busy="false"]').waitFor();
  const duration = Date.now() - start;
  assert.equal(p.url(), base + url(s.id, 1));
  assert(duration > 2000);
  assert.deepEqual(errors, []);
  const result = {
    base,
    offline: [
      "reordered reel with Canvas fallback",
      "single chapter with settings",
      "full site to credits",
    ],
    csvRows: order.length,
    pngBytes: png.length,
    matchedOBJBytes: mesh.length,
    twoWheelInputsAdvanced: 1,
    duration,
    errors,
  };
  console.log(result);
  if (base === root)
    writeFileSync("evidence/forma-flow.json", JSON.stringify(result, null, 2) + "\n");
} finally {
  await browser.close();
}
