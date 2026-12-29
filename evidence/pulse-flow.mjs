import { model, root } from "./pulse-model.mjs";
import { chromium } from "playwright-core";
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import os from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
const { link, featured, program, edition, total } = model,
  base = process.env.PULSE_URL || root;
const errors = [],
  durations = [],
  files = [],
  requests = [];
const browser = await chromium.launch({ channel: "chrome" });
const dir = fs.mkdtempSync(join(os.tmpdir(), "pulse-"));
try {
  const p = await browser.newPage({
    viewport: { width: 1280, height: 798 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(5500);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 120));
  });
  const file = async (name, locator) => {
    const wait = p.waitForEvent("download");
    await locator.click();
    const d = await wait;
    const path = join(dir, name);
    await d.saveAs(path);
    files.push({ name, bytes: fs.statSync(path).size });
    return path;
  };
  const role = (k) => p.locator('[data-role="' + k + '"]').waitFor();
  const button = (name) => p.getByRole("button", { name, exact: true });
  const a = featured[0],
    b = featured[1];
  await p.goto(base);
  await p.waitForFunction(() => {
    const canvas = document.querySelector(".px-mainart canvas");
    return canvas && canvas.width > 300;
  });
  await p.getByLabel("Search editions").fill("hollow dawn atlas");
  await p.getByLabel("Lead motion").selectOption({ label: "Halo" });
  await p.getByLabel("Section", { exact: true }).selectOption({ label: "Lead motion" });
  assert.equal(await p.locator(".px-grid article").count(), 1);
  await p.locator(".px-preview").click();
  await role(0);
  assert(p.url().includes("/solo/04"));
  await button("Save chapter").click();
  await p.locator("nav a").click();
  await p.locator("nav a").filter({ hasText: "Solo" }).waitFor();
  assert.equal(p.url(), base + link(a, 3));
  await p.locator(".px-logo").click();
  await button("Reset ↺").click();
  await p.locator(".px-grid article button").nth(1).click();
  await p.locator(".px-line button").nth(3).click();
  await p.keyboard.press("Escape");
  await p.locator(".px-home header .px-btn").click();
  await button("Move earlier").last().click();
  const reel = await file("reel.html", button("Offline reel ↓"));
  await button("Play reel ↗").click();
  await role(1);
  await p.keyboard.press("ArrowRight");
  await role(0);
  console.log("Reel ok");
  await p.goto(base + link(a, program(a).indexOf(64)));
  await role(64);
  await p.getByLabel("Tempo", { exact: true }).press("End");
  await p.getByLabel("Amplitude").press("Home");
  const png = await file("frame.png", button("Save frame ↓"));
  assert.equal(fs.readFileSync(png).toString("ascii", 1, 4), "PNG");
  await p.goto(base + link(a, program(a).indexOf(60)));
  await role(60);
  const input = p.locator(".px-range input");
  const svg = await p.locator(".px-print").innerHTML();
  await input.press("End");
  assert.notEqual(svg, await p.locator(".px-print").innerHTML());
  await p.goto(base + link(a, program(a).indexOf(65)));
  await role(65);
  await p.locator("textarea").fill("One frame <b>study</b>");
  await p.locator(".px-copy button").click();
  await role(66);
  const csv = await file("sections.csv", button("Section CSV ↓"));
  assert.equal(fs.readFileSync(csv, "utf8").trim().split("\n").length, a.length + 1);
  const vector = await file("motion.svg", button("Motion SVG ↓"));
  assert(fs.readFileSync(vector, "utf8").includes("@keyframes"));
  const site = await file("site.html", button("Offline site ↓"));
  await p.goto(base + link(b, 3));
  await role(1);
  const scene = await file("scene.html", button("Loop ↓"));
  console.log("Exports ok");
  const last = edition(total - 1);
  await p.goto(base + link(last));
  await role(50);
  await p.locator(".px-stage").evaluate((el) => {
    for (const [type, y] of [
      ["touchstart", 540],
      ["touchend", 100],
    ]) {
      const point = new Touch({ identifier: 0, target: el, clientX: 150, clientY: y });
      el.dispatchEvent(
        new TouchEvent(type, {
          touches: type === "touchstart" ? [point] : [],
          changedTouches: [point],
          bubbles: true,
        }),
      );
    }
  });
  await role(program(last)[1]);
  await p.keyboard.press("End");
  await role(67);
  await p.context().setOffline(true);
  const offline = await browser.newPage({ offline: true, reducedMotion: "reduce" });
  offline.setDefaultTimeout(4800);
  offline.on("request", (r) => {
    if (r.url().startsWith("http")) requests.push(r.url());
  });
  offline.on("pageerror", (e) => errors.push(e.message));
  for (const [path, k] of [
    [site, 50],
    [scene, 1],
    [reel, 1],
  ]) {
    await offline.goto(pathToFileURL(path).href);
    await offline.locator('[data-role="' + k + '"]').waitFor();
    if (path === site) {
      await offline.locator(".px-wide").filter({ hasText: "Motion desk" }).click();
      await offline.locator('[data-role="64"]').waitFor();
      assert.equal(await offline.getByLabel("Tempo", { exact: true }).inputValue(), "2");
      await offline.keyboard.press("End");
      await offline.keyboard.press("ArrowUp");
      await offline.keyboard.press("ArrowUp");
      await offline.locator("textarea").waitFor();
      assert.equal(await offline.locator("textarea").inputValue(), "One frame <b>study</b>");
    }
  }
  await offline.keyboard.press("ArrowRight");
  await offline.locator('[data-role="0"]').waitFor();
  await offline.close();
  assert.equal(requests.length, 0);
  console.log("Offline passed");
  await p.context().setOffline(false);
  if (!process.env.PULSE_URL) {
    await p.emulateMedia({ reducedMotion: "no-preference" });
    for (const s of featured.slice(0, 10)) {
      await p.goto(base + link(s));
      await p.locator('[data-piece="' + s.lead + '"]').waitFor();
      await p.mouse.move(440, 445);
      const start = Date.now();
      await p.mouse.wheel(0, 105);
      await p.locator(".px-track").nth(1).waitFor();
      await p.mouse.wheel(0, 115);
      await p.locator(".px-stage[aria-busy=false]").waitFor();
      const elapsed = Date.now() - start;
      assert(elapsed >= 2500 && elapsed < 5100);
      assert.equal(p.url(), base + link(s, 1));
      durations.push({ name: s.name, milliseconds: elapsed });
      console.log(s.name, elapsed);
    }
    const report = {
      method:
        "Filter and open a single chapter. Save, reorder and play a reel. Edit a print and tempo, download a PNG, animated SVG, section CSV, site, chapter and reel. Open the HTML files with networking disabled and verify saved state. Swipe and reach the footer of the last edition. Send pairs of wheel events to ten featured sites and check they each advance once.",
      base,
      files,
      requests,
      errors,
      durations,
    };
    fs.writeFileSync("evidence/pulse-flow.json", JSON.stringify(report, null, 2) + "\n");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  fs.rmSync(dir, { recursive: true, force: true });
}
