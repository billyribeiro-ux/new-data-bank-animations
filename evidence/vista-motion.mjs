import { model } from "./vista-model.mjs";
import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
const { features, link } = model;
const browser = await chromium.launch({ channel: "chrome" });
const base = "http://127.0.0.1:4498/vista/";
const errors = [],
  runs = [];
try {
  const page = await browser.newPage({
    reducedMotion: "no-preference",
    viewport: { width: 1280, height: 780 },
  });
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("console", (msg) => {
    if (["error", "warning"].includes(msg.type())) errors.push(msg.text().slice(0, 180));
  });
  await page.goto(base);
  for (const s of features) {
    await page.goto(base + link(s));
    await page.locator(".vname").filter({ hasText: s.topic.name }).waitFor({ timeout: 4000 });
    await page.mouse.move(520, 410);
    const start = Date.now();
    await page.mouse.wheel(0, 115);
    await page.waitForSelector(".vtrack:nth-child(2)", { timeout: 3400 });
    await page.mouse.wheel(0, 115);
    const mask = await page.evaluate(
      () =>
        document.querySelector(".vtrack:nth-child(2)").getAnimations()[0].effect.getKeyframes()[0]
          .clipPath,
    );
    await page.waitForSelector(".vstage[aria-busy=false]", { timeout: 5500 });
    const elapsed = Date.now() - start;
    assert(elapsed >= 2500 && elapsed < 4900);
    assert.equal(page.url(), base + link(s, 1));
    runs.push({ site: s.name, mask, elapsed });
    console.log(s.name, elapsed);
  }
  assert.equal(new Set(runs.map((r) => r.mask)).size, 14);
  assert.equal(errors.length, 0, JSON.stringify(errors));
  fs.writeFileSync(
    "evidence/vista-motion.json",
    JSON.stringify(
      {
        method:
          "In Chrome, send two wheel events in rapid succession with motion enabled. Verify one advance, distinct starting masks and elapsed time to unlock.",
        base,
        runs,
        errors,
      },
      null,
      2,
    ) + "\n",
  );
} finally {
  await browser.close();
}
