import { chromium } from "playwright-core";
import { writeFileSync } from "node:fs";
import { sites as subjects, link as url } from "../src/lib/duet/catalog.ts";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" }),
  results = [];
try {
  const p = await b.newPage({ viewport: { width: 1210, height: 794 } });
  p.setDefaultTimeout(9000);
  for (const site of [subjects[0], subjects[1001]]) {
    await p.goto("http://127.0.0.1:4518" + url(site));
    await p.waitForSelector("canvas[data-live=true]");
    const cuts = await p.evaluate(async () => {
      const el = document.querySelector(".du-film"),
        distance = (el.offsetHeight - innerHeight) / 639;
      const tick = () => new Promise((done) => requestAnimationFrame(done));
      window.dispatchEvent(new Event("touchstart"));
      const samples = [];
      for (let act = 0; act < 80; act++) {
        const poses = [];
        for (const fraction of [0, 0.31, 0.5, 0.68, 1, 0.68, 0.5, 0.31, 0]) {
          const pos = act * 8 + 3 + fraction;
          scrollTo(0, pos * distance);
          await tick();
          await tick();
          const veil = document.querySelector(".du-veil");

          const css = veil && getComputedStyle(veil);
          poses.push({
            at: Number(el.dataset.pos),
            cover: !!veil,
            cut: veil ? veil.dataset.mask + "-" + veil.dataset.motion : null,
            mask: css?.clipPath,
            matrix: css?.transform,
          });
        }
        samples.push(poses);
      }
      window.dispatchEvent(new Event("touchend"));
      return samples;
    });
    for (const seq of cuts) {
      assert.deepEqual(
        seq.map((x) => x.cover),
        [false, true, true, true, false, true, true, true, false],
      );
      assert.equal(seq[0].at + 1, seq[4].at);
      assert(seq[1].mask && seq[1].mask !== "none");
      assert(seq[1].matrix && seq[1].matrix !== "none");
      assert.notEqual(seq[1].matrix, seq[2].matrix);
      assert.deepEqual(seq, seq.toReversed());
    }
    assert.equal(new Set(cuts.map((s) => s[2].cut)).size, 80);
    assert.equal(new Set(cuts.map((s) => s[1].mask + s[1].matrix)).size, 80);
    results.push({
      slug: site.slug,
      distinctComputedStyles: 80,
      gestures: cuts.length,
      samples: cuts.flat().length,
    });
  }
  writeFileSync(
    "evidence/duet-motion.json",
    JSON.stringify(
      {
        browser: b.version(),
        method:
          "Nine samples per held synthetic gesture. Compared CSS mask and veil transform, reveal and chapter in both directions across a transition in each act.",
        results,
      },
      null,
      2,
    ) + "\n",
  );
} finally {
  await b.close();
}
