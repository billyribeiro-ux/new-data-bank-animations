import { model, root } from "./pulse-model.mjs";
import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
const { link, program, featured } = model,
  base = process.env.PULSE_URL || root;
const browser = await chromium.launch({ channel: "chrome" });
const errors = [],
  overflow = [],
  visits = [],
  motions = [];
try {
  const p = await browser.newPage({
    reducedMotion: "no-preference",
    viewport: { width: 1360, height: 832 },
    offline: base.startsWith("file:"),
  });
  p.setDefaultTimeout(4500);
  p.on("pageerror", (e) => errors.push(e.message.slice(0, 220)));
  p.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning") errors.push(m.text().slice(0, 180));
  });
  const shot = async (name) => {
    if (process.env.PULSE_URL) return;
    await p.screenshot({ path: "evidence/pulse-" + name + ".jpg", quality: 87 });
  };
  await p.goto(base);
  await p.locator(".px-mainart").waitFor();
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(450);
  await shot("index");
  const fingerprint = () =>
    p.locator(".px-stage .px-art canvas").evaluate((c) => {
      const small = document.createElement("canvas");
      small.width = small.height = 88;
      const ctx = small.getContext("2d");
      ctx.drawImage(c, 0, 0, 88, 88);
      const data = ctx.getImageData(0, 0, 88, 88).data;
      let hash = 5381,
        lit = 0;
      for (let i = 0; i < data.length; i += 4) {
        const rgb = data[i] * 65536 + data[i + 1] * 256 + data[i + 2];
        hash = Math.imul(hash, 33) ^ rgb;
        if (data[i] + data[i + 1] + data[i + 2] > 96) lit++;
      }
      return { hash: hash >>> 0, pixels: lit };
    });
  for (const site of featured) {
    const phone = site.lead % 2 === 1;
    await p.setViewportSize(phone ? { width: 390, height: 844 } : { width: 1360, height: 832 });
    await p.goto(base + link(site));
    await p.locator('.px-stage canvas[data-piece="' + site.lead + '"]').waitFor();
    await p.waitForTimeout(105);
    const first = await fingerprint();
    await p.waitForTimeout(225);
    const later = await fingerprint();
    assert(
      first.hash !== later.hash && later.pixels > 15,
      site.name + JSON.stringify([first, later]),
    );
    motions.push({ name: site.name, first, later });
    if ([0, 1, 6, 10, 16, 19, 26, 30, 35, 46].includes(site.lead)) await shot("piece-" + site.lead);
  }
  console.log("50 frames changed");
  await p.emulateMedia({ reducedMotion: "reduce" });
  for (const site of featured) {
    const order = program(site),
      phone = site.lead % 2 === 0;
    await p.setViewportSize(phone ? { width: 390, height: 844 } : { width: 1360, height: 832 });
    await p.goto(base + link(site));
    await p.locator('.px-stage canvas[data-piece="' + site.lead + '"]').waitFor();
    const result = await p.evaluate(async (order) => {
      const issues = [],
        seen = [];
      for (const [index, k] of order.entries()) {
        if (index) {
          window.document.body.dispatchEvent(
            new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }),
          );
          await new Promise((resolve) => setTimeout(resolve, 1));
        }
        const chapter = document.querySelector(".px-chapter");
        const key = Number(chapter?.dataset.role);
        if (key !== k || !chapter.innerText.trim() || /undefined|NaN/.test(chapter.textContent))
          throw Error("Incorrect chapter " + [index, key, k, location.hash]);
        const boxes = document.querySelectorAll(
          ".px-row,.px-copy,.px-poster,h1,h2,blockquote,.px-sheet",
        );
        for (const el of boxes) {
          const box = el.getBoundingClientRect();
          if (!box.width) continue;
          if (el.scrollWidth > el.clientWidth + 3 || box.left < -3 || box.right > innerWidth + 3)
            issues.push([key, el.className || el.tagName, el.scrollWidth, el.clientWidth]);
        }
        seen.push(key);
      }
      return { seen, issues };
    }, order);
    assert.deepEqual(result.seen, order);
    if (result.issues.length) overflow.push({ site: site.name, issues: result.issues });
    visits.push({ site: site.name, phone, chapters: order.length });
    if (site.lead % 10 === 9)
      console.log(
        visits.length,
        "visits",
        overflow.length,
        "layout problems",
        errors.length,
        "errors",
      );
  }
  const report = {
    method:
      "Run every featured studio in Chrome. Check that two sampled frames of every lead differ and contain visible pixels. Switch to reduced motion and walk through each complete programme via keyboard, checking the expected order, text and horizontal fit. Alternate 390 and 1360 pixel viewports between the two passes.",
    base,
    chapters: visits.reduce((n, s) => n + s.chapters, 0),
    motions,
    visits,
    errors,
    overflow,
  };
  if (!process.env.PULSE_URL)
    fs.writeFileSync("evidence/pulse-browser.json", JSON.stringify(report, null, 2) + "\n");
  console.log(
    report.chapters,
    "chapters",
    JSON.stringify(overflow.slice(0, 2)).slice(0, 400),
    errors.slice(0, 2),
  );
  assert.equal(errors.length + overflow.length, 0);
} finally {
  await browser.close();
}
