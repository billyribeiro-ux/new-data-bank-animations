import { chromium } from "playwright-core";
import { writeFileSync } from "node:fs";
import { subjects, url } from "../src/lib/festival/catalog.ts";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" }),
  results = [];
try {
  const p = await b.newPage({ viewport: { width: 1210, height: 794 } });
  p.setDefaultTimeout(9000);
  for (const site of [subjects[0], subjects[100]]) {
    await p.goto("http://127.0.0.1:4516" + url(site));
    await p.waitForSelector("canvas[data-live=true]");
    const cuts = await p.evaluate(async () => {
      const el = document.querySelector(".ft-film"),
        distance = (el.offsetHeight - innerHeight) / 63;
      const tick = () => new Promise((done) => requestAnimationFrame(done));
      window.dispatchEvent(new Event("touchstart"));
      const samples = [];
      for (let act = 0; act < 8; act++) {
        const poses = [];
        for (const fraction of [0, 0.31, 0.5, 0.68, 1, 0.68, 0.5, 0.31, 0]) {
          const pos = act * 8 + 3 + fraction;
          scrollTo(0, pos * distance);
          await tick();
          await tick();
          await tick();
          const veil = document.querySelector(".ft-veil");
          const fractionShown = Number(veil?.style.getPropertyValue("--v") || 0);
          const css = veil && getComputedStyle(veil);
          poses.push({
            at: Number(el.dataset.at),
            cover: fractionShown,
            cut: veil?.classList[1],
            mask: css?.clipPath,
            matrix: css?.transform,
            bars: veil ? getComputedStyle(veil.firstElementChild).transform : null,
          });
        }
        samples.push(poses);
      }
      window.dispatchEvent(new Event("touchend"));
      return samples;
    });
    for (const seq of cuts) {
      assert.equal(seq[0].cover, 0);
      assert.equal(seq[2].cover, 1);
      assert.equal(seq[4].cover, 0);
      assert.equal(seq[0].at + 1, seq[4].at);
      assert(seq[1].cover > 0 && seq[1].cover < 1);
      assert([seq[1].mask, seq[1].matrix, seq[1].bars].some((x) => x && x !== "none"));
      assert.deepEqual(seq, seq.toReversed());
    }
    assert.equal(new Set(cuts.map((s) => s[2].cut)).size, 8);
    results.push({
      slug: site.slug,
      cuts: cuts.map((seq) => ({ class: seq[2].cut, reveal: seq.map((x) => x.cover) })),
    });
  }
  writeFileSync(
    "evidence/festival-motion.json",
    JSON.stringify(
      {
        browser: b.version(),
        method:
          "Nine samples per held synthetic gesture. Compared CSS mask, bar and veil transform, reveal and chapter in both directions across a transition in each act.",
        results,
      },
      null,
      2,
    ) + "\n",
  );
} finally {
  await b.close();
}
