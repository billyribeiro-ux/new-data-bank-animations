import { chromium, webkit, firefox } from "playwright-core";
import { sites, featured, address } from "../src/lib/flagships/catalog.ts";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
const host = process.env.FLAGSHIP_ROOT ?? "http://127.0.0.1:4510",
  report = [];
for (const engine of [chromium, webkit, firefox]) {
  const b = await engine.launch(),
    name = engine.name(),
    errors = [];
  try {
    const page = await b.newPage({ viewport: { width: 1160, height: 720 } });
    page.on("pageerror", (e) => errors.push(e.message.slice(0, 180)));
    page.setDefaultTimeout(9000);
    const work = name === "chromium" ? featured : featured.slice(0, 5);
    if (name === "chromium") {
      await page.goto(host + "/flagships/");
      await page
        .locator(".sf-card img")
        .first()
        .evaluate((img) => img.decode());
      await page.screenshot({ path: "evidence/flagships-index.jpg", quality: 85 });
    }
    const rows = [];
    for (const [j, index] of work.entries()) {
      const site = sites[index],
        phone = j % 2;
      await page.setViewportSize(
        phone ? { width: 390, height: 844 } : { width: 1160, height: 720 },
      );
      await page.goto(host + address(site));
      const c = page.locator("canvas[data-position]");
      await c.waitFor();
      const sample = () =>
        c.evaluate((el) => {
          const c = document.createElement("canvas");
          c.width = 140;
          c.height = 84;
          const ctx = c.getContext("2d");
          ctx.drawImage(el, 0, 0, 140, 84);
          let hash = 0,
            active = 0;
          const pixels = ctx.getImageData(0, 0, 140, 84).data;
          for (let i = 0; i < pixels.length; i++) {
            hash = (Math.imul(31, hash) + pixels[i]) >>> 0;
            if (i % 4 === 3 && pixels[i] > 35) active++;
          }
          return [hash, active];
        });
      const a = await sample();
      await page.waitForTimeout(430);
      const z = await sample();
      console.log(name, site.slug, a, z);
      assert(a[1] > 15 && z[1] > 15 && a[0] !== z[0], site.slug + " motion");
      if (name === "chromium")
        await page.screenshot({ path: "evidence/flagships-" + site.slug + ".jpg", quality: 85 });
      await page.waitForTimeout(750);
      const probe = await page.evaluate(async () => {
        const delta = [];
        let t = performance.now();
        for (let i = 0; i < 14; i++) {
          const now = await new Promise(requestAnimationFrame);
          if (i > 0) delta.push(Math.round(now - t));
          t = now;
        }
        delta.sort((a, b) => a - b);
        return {
          quality: Number(document.querySelector("canvas").dataset.quality),
          medianRafMs: delta[6],
          maxRafMs: delta.at(-1),
        };
      });
      await page.mouse.move(155, 210);
      await page.mouse.wheel(0, 185);
      await page.waitForFunction(
        () => Number(document.querySelector("canvas")?.dataset.position) > 0.08,
      );
      const forward = Number(await c.getAttribute("data-position"));
      await page.mouse.wheel(0, -240);
      await page.waitForFunction(
        () => Number(document.querySelector("canvas")?.dataset.position) < 0.04,
      );
      await page.waitForTimeout(370);
      const reverse = Number(await c.getAttribute("data-position"));
      assert(reverse < 0.06, "reverse");
      await page.getByLabel("Next chapter").click();
      await page.waitForFunction(
        () =>
          document.querySelector(".sf").dataset.chapter === "2" &&
          location.search.includes("chapter=2"),
      );
      await page.waitForTimeout(80);
      const last = Number(await c.getAttribute("data-position"));
      assert(last > 0.9);
      rows.push({
        slug: site.slug,
        width: phone ? 390 : 1160,
        hashes: [a[0], z[0]],
        forward,
        reverse,
        last,
        ...probe,
      });
    }
    console.log("errors", errors.slice(0, 2));
    assert.deepEqual(errors, []);
    report.push({ name, version: b.version(), rows, errors });
  } finally {
    await b.close();
  }
}
writeFileSync(
  "evidence/flagships-live.json",
  JSON.stringify(
    {
      method:
        "WebGL artwork sampled twice, native wheel down then immediate reversal, then next chapter. Browser callback timings on this host are not device benchmarks.",
      report,
    },
    null,
    2,
  ) + "\n",
);
