import { chromium } from "playwright-core";
import { edition, path } from "../src/lib/meridian/catalog.ts";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
const host = process.env.MERIDIAN_ROOT ?? "http://127.0.0.1:4512";
const b = await chromium.launch({ channel: "chrome" }),
  errors = [];
try {
  const p = await b.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
    isMobile: true,
    hasTouch: true,
  });
  p.setDefaultTimeout(7000);
  p.on("pageerror", (e) => errors.push(e.message));
  async function download(btn) {
    const [d] = await Promise.all([p.waitForEvent("download"), btn.click()]);
    return readFileSync(await d.path());
  }
  const s = edition(119999);
  async function open(key) {
    const c = s.chapters.find((c) => c.key === key);
    await p.goto(host + path(s, c.index));
    await p.locator(".ov-solo[data-ready=true][data-key=" + key + "]").waitFor();
  }
  await p.goto(host + "/meridian/?theme=60&scene=lab-fold");
  await p.locator(".md-gallery[data-ready=true]").waitFor();
  await p.getByText("2,000 results").first().waitFor();
  await p.getByLabel("Next page").first().click();
  await p.waitForFunction(() => location.search.includes("page=2"));
  await p.reload();
  await p.locator(".md-gallery[data-ready=true]").waitFor();
  assert.equal(await p.getByLabel("Page", { exact: true }).first().inputValue(), "2");
  await p.getByText("Reset ↺").click();
  await p.waitForTimeout(500);
  await p.getByLabel("Programme").selectOption({ index: 10 });
  await p.getByLabel("Programme").selectOption({ index: 0 });
  await p.getByLabel("Search projects").fill(s.slug);
  await p.waitForFunction(() => document.querySelectorAll(".ov-tile").length === 1);
  await p.getByLabel("Save " + s.slug).click();
  await p.reload();
  await p.getByText("Saved · 1").click();
  await p.waitForFunction(() => document.querySelectorAll(".ov-tile").length === 1);
  await p.getByLabel("Section", { exact: true }).selectOption("draw");
  assert.equal(await p.locator(".ov-tile").getAttribute("href"), path(s, 37));
  await p.getByText("48 scenes ＋").click();
  assert.equal(await p.locator(".ov-item").count(), 48);
  const csv = (await download(p.locator("dialog button").first())).toString();
  assert.equal(csv.trim().split("\n").length, 49);
  await p.locator(".ov-item").nth(37).locator("a").last().click();
  await p.locator(".ov-solo[data-ready=true][data-key=draw]").waitFor();
  const svg = p.locator(".ov-pad");
  await svg.scrollIntoViewIfNeeded();
  const r = await svg.boundingBox();
  await p.mouse.move(r.x + 18, r.y + 18);
  await p.mouse.down();
  await p.mouse.move(r.x + r.width * 0.6, r.y + r.height * 0.64, { steps: 12 });
  await p.mouse.up();
  const ink = (await download(p.getByText("Animated SVG ↓"))).toString();
  assert(ink.includes("<polyline") && ink.includes("@keyframes"));
  await p.locator("nav a").click();
  await p.locator(".ov-story[data-ready=true][data-key=draw]:not(.ov-solo)").waitFor();
  await p.waitForTimeout(330);
  assert.equal(new URL(p.url()).search, "?chapter=38");
  assert.equal(await p.locator(".ov-pad polyline").count(), 2);
  console.log("gallery, CSV, drawing, return");
  const plates = [];
  for (const c of s.chapters.filter((x) => x.key.startsWith("lab-"))) {
    await open(c.key);
    const form = p.locator(".sf-scroll"),
      slider = form.locator("input");
    if (await slider.count()) await slider.press("End");
    else await form.locator("button").first().click();
    const bytes = await download(p.getByText("Save SVG ↓"));
    assert(bytes.toString().includes('viewBox="0 0 480 240"'));
    const valid = await p.evaluate(
      (text) =>
        !new DOMParser().parseFromString(text, "image/svg+xml").querySelector("parsererror"),
      bytes.toString(),
    );
    assert(valid, c.key);
    if (c.key === "lab-fold") {
      await p.reload();
      await p.locator(".ov-solo[data-ready=true]").waitFor();
      assert.equal(await slider.inputValue(), "100");
      await p.screenshot({ path: "evidence/meridian-fold.jpg", quality: 85 });
    }
    plates.push({ key: c.key, bytes: bytes.length });
  }
  console.log("validated SVG", plates.length);
  await open("poster");
  const png = await download(p.getByText("Save PNG ↓"));
  assert.equal(png.readUInt32BE(16), 1500);
  assert.equal(png.readUInt32BE(20), 1900);
  await open("list");
  await p.locator(".ov-option").first().click();
  await p.locator(".ov-option").nth(1).click();
  assert(await p.locator(".ov-option").last().isDisabled());
  await open("date");
  await p.locator("input").fill("2027-04-07");
  await open("party");
  await p.getByLabel("Visitors").press("End");
  await open("pass");
  await p.locator(".ov-option").last().click();
  await open("notes");
  await p.locator("textarea").fill("Keep the final study");
  await open("brief");
  const brief = JSON.parse((await download(p.getByText("Save itinerary ↓"))).toString());
  assert.equal(brief.note, "Keep the final study");
  assert.equal(brief.people, 12);
  assert.equal(brief.route.length, 1);
  assert.equal(brief.estimateUSD, (s.program.price + 22) * 12);
  assert.equal(brief.day, "2027-04-07");
  console.log("poster and itinerary", brief.estimateUSD);
  await p.goto(host + path(s) + "?solo=49");
  await p.getByText("This scene number is unavailable.").waitFor();
  const session = await p.context().newCDPSession(p);
  async function swipe(start, finish) {
    for (let i = 0; i <= 10; i++) {
      await session.send("Input.dispatchTouchEvent", {
        type: i ? "touchMove" : "touchStart",
        touchPoints: [{ x: 143, y: start + ((finish - start) * i) / 10 }],
      });
      await p.waitForTimeout(24);
    }
    await p.waitForTimeout(150);
    await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  }
  await p.emulateMedia({ reducedMotion: "no-preference" });
  await p.goto(host + path(s));
  await p.locator("[data-ready=true]").waitFor();
  await swipe(615, 350);
  await p.waitForFunction(() => location.search === "?chapter=2");
  const second = await p.evaluate(() => scrollY);
  await swipe(350, 615);
  await p.waitForFunction(() => !location.search && scrollY < 1);
  assert.deepEqual(errors, []);
  writeFileSync(
    "evidence/meridian-flow.json",
    JSON.stringify(
      {
        method:
          "Mobile Chrome emulation. Filter, save, export CSV, draw and return from solo, verify all 18 plate exports, SVG, PNG and itinerary downloads and swipe each way.",
        slug: s.slug,
        csvRows: 48,
        plates,
        svgBytes: ink.length,
        pngBytes: png.length,
        brief,
        second,
        back: await p.evaluate(() => scrollY),
        errors,
      },
      null,
      2,
    ) + "\n",
  );
} finally {
  await b.close();
}
