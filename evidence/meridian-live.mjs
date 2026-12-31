import { chromium, firefox, webkit } from "playwright-core";
import { edition, path } from "../src/lib/meridian/catalog.ts";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
const host = process.env.MERIDIAN_ROOT ?? "http://127.0.0.1:4512",
  results = [];
async function run(engine) {
  const primary = engine === chromium,
    b = await engine.launch(primary ? { channel: "chrome" } : {}),
    rows = [],
    errors = [];
  try {
    const p = await b.newPage({ viewport: { width: 1260, height: 800 } });
    p.setDefaultTimeout(8000);
    p.on("pageerror", (e) => errors.push(e.message.slice(0, 110)));
    if (primary) {
      await p.goto(host + "/meridian/");
      await p.waitForTimeout(700);
      await p.screenshot({ path: "evidence/meridian-index.jpg", quality: 86 });
    }
    for (let j = 0; j < 20; j++) {
      const s = edition((j * 6021 + 10) % 120000),
        width = j % 2 ? 390 : 1260;
      await p.setViewportSize({ width, height: j % 2 ? 844 : 800 });
      await p.goto(host + path(s));
      await p.locator(".ov-story[data-ready=true]").waitFor();
      const sample = () =>
        p.locator(".ov-art canvas").evaluate((el) => {
          const cv = document.createElement("canvas");
          cv.width = cv.height = 100;
          const ctx = cv.getContext("2d");
          ctx.drawImage(el, 0, 0, 100, 100);
          const data = ctx.getImageData(0, 0, 100, 100).data;
          let hash = 0,
            count = 0;
          for (let i = 3; i < data.length; i += 4) {
            if (data[i] > 60) count++;
            hash = (Math.imul(hash, 31) + data[i]) | 0;
          }
          return [hash, count];
        });
      await p.waitForTimeout(360);
      const first = await sample();
      await p.waitForTimeout(300);
      const last = await sample();
      assert(first[0] !== last[0] && Math.min(first[1], last[1]) > 30, s.slug + " canvas");
      if (primary)
        await p.screenshot({
          path: "evidence/meridian-" + s.look.name.toLowerCase() + ".jpg",
          quality: 82,
        });
      await p.mouse.move(150, 215);
      await p.mouse.wheel(0, 180);
      await p.waitForFunction(() => scrollY > 50);
      const forward = await p.evaluate(() => scrollY);
      await p.mouse.wheel(0, -240);
      await p.waitForFunction(() => scrollY < 2);
      await p.waitForTimeout(360);
      const reverse = await p.evaluate(() => scrollY);
      assert(reverse < 2);
      await p.getByLabel("Next chapter").click();
      await p.waitForFunction(
        () =>
          location.search.includes("chapter=2") &&
          document.querySelector(".ov-story").dataset.chapter === "2",
      );
      const entered = await sample();
      assert(entered[1] > 25, s.slug + " after scroll");
      rows.push({ slug: s.slug, width, first, last, forward, reverse, entered });
      console.log(engine.name(), s.slug, forward, reverse);
    }
    assert.deepEqual(errors, []);
    results.push({ engine: engine.name(), version: b.version(), rows, errors });
  } finally {
    await b.close();
  }
}
await Promise.all([chromium, firefox, webkit].map(run));
results.sort((a, b) => a.engine.localeCompare(b.engine));
writeFileSync(
  "evidence/meridian-live.json",
  JSON.stringify(
    {
      method:
        "For each motion family compare live canvas samples in Chrome, WebKit and Firefox. Apply a wheel delta then reverse it. Navigate to chapter 2 and check the canvas after the transition.",
      results,
    },
    null,
    2,
  ) + "\n",
);
