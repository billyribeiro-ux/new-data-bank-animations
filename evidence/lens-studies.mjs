import { chromium } from "playwright-core";
import { writeFileSync } from "node:fs";
import { recipes, kinds } from "../src/lib/lens/catalog.ts";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" }),
  results = [],
  errors = [],
  origin = process.env.LENS_ORIGIN || "http://127.0.0.1:4520";
try {
  const p = await b.newPage({ viewport: { width: 1260, height: 800 }, reducedMotion: "reduce" });
  p.setDefaultTimeout(12000);
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(origin + "/lens/studio/");
  await p.waitForSelector("[data-ready=true]");
  const box = p.getByLabel("Collection", { exact: true }),
    sample = p.getByLabel("Sample", { exact: true });
  for (const kind of kinds) {
    await box.selectOption(kind);
    const list = recipes.filter((r) => r.kind === kind);
    assert.equal(await sample.locator("option").count(), list.length);
    const stats = await p.evaluate(async (list) => {
      const sel = document.querySelector("[aria-label=Sample]"),
        wait = () => new Promise((done) => requestAnimationFrame(done));
      const el = document.querySelector("[data-sample]"),
        canvas = el.querySelector("canvas");
      const image = document.createElement("canvas");
      image.width = 48;
      image.height = 32;
      const c = image.getContext("2d", { willReadFrequently: true }),
        found = new Set();
      for (const r of list) {
        sel.value = r.key;
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        await wait();
        await wait();
        if (el.dataset.sample !== r.key || !location.search.endsWith(r.key))
          throw Error("Invalid sample " + r.key);
        if (r.kind === "Transition") {
          const mask = getComputedStyle(document.querySelector(".plate"));
          if (mask.clipPath === "none") throw Error("Invalid CSS " + r.key);
          found.add(mask.clipPath + mask.transform);
        }
        c.drawImage(canvas, 0, 0, 48, 32);
        if (new Set(c.getImageData(0, 0, 48, 32).data).size < 6) throw Error("Blank " + r.key);
      }
      return { checked: list.length, computedTransitions: found.size };
    }, list);
    console.log(kind, stats);
    if (kind === "Transition") {
      assert.equal(stats.computedTransitions, 250);
      await p.screenshot({ path: "evidence/lens-studio.jpg", quality: 90 });
    }
    await p.getByLabel("Previous sample").click();
    await p.waitForURL("**/?sample=" + list.at(-2).key);
    results.push({ kind, ...stats });
  }
  assert.deepEqual(errors, []);
  writeFileSync(
    "evidence/lens-studies.json",
    JSON.stringify({ browser: b.version(), origin, results, errors }, null, 2) + "\n",
  );
} finally {
  await b.close();
}
