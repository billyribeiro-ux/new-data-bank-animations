import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";
import { root, model } from "./kino-model.mjs";
const { program, url, featured } = model;
const base = process.env.KINO_ROOT ?? root;
const browser = await chromium.launch({ channel: "chrome" });
try {
  const errors = [];
  async function page(offline = false) {
    const p = await browser.newPage({ reducedMotion: "reduce", offline });
    p.setDefaultTimeout(12000);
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
  const role = (p, k) => p.locator('.ki-scene[data-role="' + k + '"]');
  await p.goto(base);
  await p.locator(".ki-hero canvas[data-time]").waitFor();
  await p.getByLabel("Subject or ID").fill("0");
  await p.getByLabel("Chapter", { exact: true }).selectOption({ label: "Lead film" });
  await p.locator(".ki-thumbnail").click();
  await role(p, 0).waitFor();
  assert.equal(p.url(), base + url(0, 1, true));
  await p.locator(".ki-star").click();
  await p.locator("nav a").click();
  await p.waitForURL(base + url(0, 1));
  await p.locator(".ki-logo").click();
  await p.getByText("Reset ↺").click();
  await p.locator(".ki-grid article button").nth(1).click();
  await p.locator(".ki-line button").nth(1).click();
  await p.keyboard.press("Escape");
  await p.locator(".ki-home header .ki-save").click();
  await p.getByLabel("Move earlier").nth(1).click();
  async function openFile(name) {
    const [download] = await Promise.all([
      p.waitForEvent("download"),
      p.getByRole("button", { name, exact: true }).click(),
    ]);
    const path = (await download.path()) + ".html";
    await download.saveAs(path);
    const o = await page(true);
    await o.goto(pathToFileURL(path).href);
    return o;
  }
  const reel = await openFile("Offline reel ↓");
  await role(reel, 11).locator("canvas[data-time]").waitFor();
  await reel.keyboard.press("ArrowRight");
  await role(reel, 0).waitFor();
  await reel.close();
  await p.keyboard.press("Escape");
  const order = program(0);
  await p.goto(base + url(0, order.indexOf(159)));
  const pad = p.locator(".ki-pad");
  await pad.waitFor();
  const area = await pad.boundingBox();
  await p.mouse.move(area.x + 55, area.y + 70);
  await p.mouse.down();
  await p.mouse.move(area.x + 300, area.y + 90, { steps: 16 });
  await p.mouse.move(area.x + 440, area.y + 270, { steps: 16 });
  await p.mouse.up();
  const ink = readFileSync(await save("Ink SVG ↓"), "utf8");
  assert(ink.includes("polyline") && ink.length > 240);
  const animated = readFileSync(await save("Animated SVG ↓"), "utf8");
  assert(animated.includes("@keyframes trace"));
  assert(animated.includes("prefers-reduced-motion"));
  await p.getByText("Chapters ☰").click();
  const solo = await openFile("Offline chapter ↓");
  await role(solo, 159).waitFor();
  assert.equal(
    await solo.locator(".ki-pad polyline").first().getAttribute("points"),
    ink.split('points="')[1].split('"')[0],
  );
  await solo.close();
  await p.keyboard.press("Escape");
  await p.goto(base + url(0, order.indexOf(162)));
  await role(p, 162).locator("canvas[data-time]").waitFor();
  const csv = readFileSync(await save("Chapter CSV ↓"), "utf8");
  assert.equal(csv.trim().split("\n").length, order.length + 1);
  for (let i = 0; i < order.length; i++)
    assert(csv.includes('"' + base + url(0, i, true) + '","' + base + url(0, i) + '"'));
  const png = readFileSync(await save("Still ↓"));
  assert.equal(png.readUInt32BE(0), 0x89504e47);
  assert(png.length > 5000);
  const site = await openFile("Offline site ↓");
  await role(site, 150).waitFor();
  await site.keyboard.press("End");
  await role(site, 164).waitFor();
  await site.close();
  await p.emulateMedia({ reducedMotion: "no-preference" });
  const s = featured[3];
  await p.goto(base + url(s.id));
  await role(p, 150).locator("canvas[data-time]").waitFor();
  await p.mouse.move(440, 410);
  const start = Date.now();
  await p.mouse.wheel(0, 105);
  await p.locator(".ki-track").nth(1).waitFor();
  await p.mouse.wheel(0, 105);
  await p.locator('.ki-stage[aria-busy="false"]').waitFor();
  const duration = Date.now() - start;
  assert.equal(p.url(), base + url(s.id, 1));
  assert(duration > 3000);
  const media = readFileSync(await save("Film ↓"));
  assert(media.length > 10000);
  const valid = await p.evaluate(async (encoded) => {
    const v = document.createElement("video");
    v.muted = true;
    const blob = new Blob([Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0))]);
    v.src = URL.createObjectURL(blob);
    return await new Promise((resolve) => {
      v.onerror = () => resolve(false);
      v.onloadeddata = () => resolve(v.videoWidth > 100 && v.videoHeight > 100);
    });
  }, media.toString("base64"));
  assert(valid);

  assert.deepEqual(errors, []);
  const result = {
    base,
    offline: [
      "reordered reel with two scenes",
      "single chapter with settings",
      "full site to credits",
    ],
    csvRows: order.length,
    pngBytes: png.length,
    inkBytes: ink.length,
    animatedSvgBytes: animated.length,
    clipBytes: media.length,
    decodedVideo: valid,
    twoWheelInputsAdvanced: 1,
    duration,
    errors,
  };
  console.log(result);
  if (base === root)
    writeFileSync("evidence/kino-flow.json", JSON.stringify(result, null, 2) + "\n");
} finally {
  await browser.close();
}
