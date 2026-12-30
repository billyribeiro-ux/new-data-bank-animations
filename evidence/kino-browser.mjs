import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { chromium } from "playwright-core";
import { root, model } from "./kino-model.mjs";
const { featured, program, url } = model;
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage();
  const errors = [],
    motion = [],
    overflow = [];
  p.on("pageerror", (e) => errors.push(e.message.slice(0, 100)));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 120));
  });
  p.setDefaultTimeout(6000);
  const snap = (name) => p.screenshot({ path: "evidence/kino-" + name + ".jpg", quality: 85 });
  const size = (phone) =>
    p.setViewportSize(phone ? { width: 390, height: 844 } : { width: 1360, height: 810 });
  await size(false);
  await p.goto(root);
  await p.locator(".ki-hero canvas[data-time]").waitFor();
  await p.waitForTimeout(1550);
  await snap("index");
  function sample(c) {
    const im = document.createElement("canvas");
    im.width = im.height = 80;
    const ctx = im.getContext("2d");
    ctx.drawImage(c, 0, 0, 80, 80);
    const data = ctx.getImageData(0, 0, 80, 80).data;
    let h = 0,
      lit = 0;
    for (let i = 0; i < data.length; i++) {
      h = (Math.imul(31, h) + data[i]) >>> 0;
      if (i % 4 === 0 && data[i] > 45) lit++;
    }
    return { hash: h, lit, renderer: "canvas" };
  }
  for (const s of featured) {
    const k = s.work;
    await size(k % 2);
    if (!k) await p.goto(root + "#tour/0");
    else await p.keyboard.press("ArrowRight");
    const c = p.locator('.ki-scene[data-role="' + k + '"] canvas[data-time]').first();
    await c.waitFor();
    const a = await c.evaluate(sample);
    await p.waitForTimeout(175);
    const b = await c.evaluate(sample);
    assert(a.lit > 20 && b.lit > 20 && a.hash !== b.hash, JSON.stringify({ k, a, b }));
    motion.push({ k, renderer: a.renderer, frames: [a.hash, b.hash], pixels: [a.lit, b.lit] });
    if ([0, 11, 25, 37, 46, 52, 64, 79, 83, 98, 104, 119, 122, 135, 147].includes(k)) {
      await p.waitForTimeout(1350);
      await snap(k);
    }
  }
  assert.equal(new Set(motion.map((m) => m.frames[0])).size, 150);
  console.log("150 motion samples passed");
  await p.emulateMedia({ reducedMotion: "reduce" });
  let chapters = 0;
  for (const s of featured) {
    await size(s.work % 2);
    await p.goto(root + url(s.id));
    await p.locator('.ki-scene[data-role="150"]').waitFor();
    const order = program(s.id);
    const issues = await p.evaluate(async (list) => {
      const issues = [];
      for (const [i, k] of list.entries()) {
        if (i) {
          document.body.dispatchEvent(
            new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }),
          );
          await Promise.resolve();
          await Promise.resolve();
          if (i % 20 === 0) await new Promise((resolve) => setTimeout(resolve, 1));
        }
        const el = document.querySelector(".ki-scene");
        if (+el.dataset.role !== k || !el.innerText.trim())
          throw Error(location.hash + " missing " + k);
        for (const box of document.querySelectorAll(".ki-copy,.ki-row,h1,h2,blockquote")) {
          if (box.scrollWidth > box.clientWidth + 3)
            issues.push([
              location.hash,
              k,
              box.className || box.tagName,
              box.scrollWidth - box.clientWidth,
            ]);
        }
      }
      return issues;
    }, order);
    if (issues.length && !overflow.length) console.log("first overflow", issues.slice(0, 4));
    overflow.push(...issues);
    if (s.work % 15 === 0) console.log(s.work);
    chapters += order.length;
  }
  await p.goto(root + url(model.total - 1));
  await p.locator('.ki-scene[data-role="150"]').waitFor();
  await p.keyboard.press("End");
  await p.locator('.ki-scene[data-role="164"]').waitFor();
  console.log({
    chapters,
    overflow: overflow.length,
    examples: overflow.slice(0, 12),
    errors: errors.slice(0, 2),
  });
  assert.equal(errors.length, 0);
  assert.equal(overflow.length, 0);
  writeFileSync(
    "evidence/kino-browser.json",
    JSON.stringify({ featured: featured.length, chapters, overflow, errors, motion }, null, 2) +
      "\n",
  );
} finally {
  await browser.close();
}
