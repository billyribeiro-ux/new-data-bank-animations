import { chromium } from "playwright-core";
import { sites, featured, address } from "../src/lib/flagships/catalog.ts";
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const b = await chromium.launch(),
  rows = [],
  errors = [];
try {
  const host = process.env.FLAGSHIP_ROOT ?? "http://127.0.0.1:4510";
  const p = await b.newPage({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });
  p.setDefaultTimeout(7000);
  p.on("pageerror", (e) => errors.push(e.message));
  await p.addInitScript(() =>
    Object.defineProperty(window, "WebGL2RenderingContext", { value: undefined }),
  );
  const session = await p.context().newCDPSession(p);
  async function swipe(a, z) {
    for (let i = 0; i <= 10; i++) {
      await session.send("Input.dispatchTouchEvent", {
        type: i ? "touchMove" : "touchStart",
        touchPoints: [{ x: 161, y: Math.round(a + ((z - a) * i) / 10) }],
      });
      await p.waitForTimeout(24);
    }
    await p.waitForTimeout(150);
    await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  }
  for (const i of featured.slice(0, 5)) {
    const s = sites[i];
    await p.goto(host + address(s));
    await p.locator(".sf[data-ready=true]").waitFor();
    await swipe(615, 340);
    await p.waitForFunction(
      () =>
        location.search.includes("chapter=2") &&
        document.querySelector(".sf").dataset.chapter === "2",
    );
    const second = await p.evaluate(() => scrollY);
    assert(second > 0);
    await swipe(340, 615);
    await p.waitForFunction(
      () =>
        !location.search && document.querySelector(".sf").dataset.chapter === "1" && scrollY < 1,
    );
    rows.push({ site: s.slug, second, first: await p.evaluate(() => scrollY) });
    console.log(s.slug, second);
  }
  assert.deepEqual(errors, []);
  writeFileSync(
    "evidence/flagships-touch.json",
    JSON.stringify(
      {
        method:
          "Chromium touch emulation, 390 × 844 at 2x with the poster fallback and motion on. Swipe to chapter two, then back to the opening. Check the URL and final scroll position in both directions.",
        rows,
        errors,
      },
      null,
      2,
    ) + "\n",
  );
} finally {
  await b.close();
}
