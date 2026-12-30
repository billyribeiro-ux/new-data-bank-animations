import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { chromium } from "playwright-core";
import { root, model } from "./kino-model.mjs";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [],
    masks = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(5000);
  await p.goto(root + model.url(0));
  await p.locator(".ki-stage canvas[data-time]").waitFor();
  for (const dir of [1, -1]) {
    const types = new Set();
    for (let step = 0; step < 10; step++) {
      const i = dir > 0 ? step : 9 - step;
      await p.keyboard.press(dir === 1 ? "ArrowRight" : "ArrowLeft");
      await p.locator(".ki-track").nth(1).waitFor();
      const sample = await p.evaluate(() => {
        const target = document.querySelectorAll(".ki-track")[1];
        const mask = target.getAnimations().find((a) => a.effect.getKeyframes().length === 21);
        if (!mask) throw Error("Missing animation");
        const frames = mask.effect.getKeyframes();
        if (!frames.every((f) => CSS.supports("clip-path", f.clipPath)))
          throw Error("Unsupported cut");
        mask.pause();
        mask.currentTime = 1100;
        const computed = getComputedStyle(target).clipPath;
        mask.finish();
        return computed;
      });
      assert(sample && sample !== "none");
      types.add(sample);
      await p.locator('.ki-stage[aria-busy="false"]').waitFor();
      assert.equal(p.url(), root + model.url(0, dir > 0 ? i + 1 : i));
      masks.push({ cut: model.cuts[(i * 3) % 10], dir, sample });
    }
    assert.equal(types.size, 10);
  }
  await p.getByRole("button", { name: "Pause motion", exact: true }).click();
  await p.keyboard.press("ArrowRight");
  await p.locator('.ki-scene[data-role="0"] canvas[data-time]').waitFor();
  const c = p.locator(".ki-scene canvas");
  const t = await c.getAttribute("data-time");
  await p.waitForTimeout(240);
  assert.equal(await c.getAttribute("data-time"), t);
  await p.keyboard.press("End");
  await p.locator('.ki-scene[data-role="164"]').waitFor();
  assert.equal(p.url(), root + model.url(0, 179));
  await p.goto(root + "#s890999999999");
  await p.locator('nav a[href="#k4949999999-179"]').waitFor();
  assert.deepEqual(errors, []);
  writeFileSync(
    "evidence/kino-cuts.json",
    JSON.stringify(
      {
        method:
          "Sample each animated clip at 1.1 seconds then finish through Web Animations. Verify address, reverse path, pause and final solo address.",
        masks,
        errors,
      },
      null,
      2,
    ) + "\n",
  );
  console.log(masks.length, "cuts passed");
} finally {
  await b.close();
}
