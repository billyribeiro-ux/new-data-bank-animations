import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { route, link, motions } from "../src/lib/editions/catalog.ts";
const b = await chromium.launch({ channel: "chrome" }),
  runs = [];
try {
  const p = await b.newPage({ viewport: { width: 1080, height: 740 } });
  p.setDefaultTimeout(6000);
  for (const batch of ["paper", "volume"]) {
    const { collection } = await import("../src/lib/editions/" + batch + ".ts");
    const host =
      process.env.EDITION_ROOT ?? "http://127.0.0.1:" + (batch === "paper" ? 4514 : 4515);
    for (let i = 0; i < motions.length; i++) {
      const e = route(collection, i * 11111);
      await p.goto(host + link(e, 3, false));
      await p
        .locator('.ed-story[data-ready=true][data-chapter="4"] canvas[data-rendered=true]')
        .waitFor();
      // Hold a gesture to inspect the cover over the actual subject swap, then reverse it.
      const samples = await p.evaluate(async (motion) => {
        const box = document.querySelector(".ed-story"),
          art = box.querySelector("canvas");
        const distance = (box.offsetHeight - innerHeight) / 47;
        const tick = () => new Promise((done) => requestAnimationFrame(done));
        window.dispatchEvent(new Event("touchstart"));
        const result = [];
        for (const progress of [3, 3.36, 3.5, 3.66, 4, 3.66, 3.5, 3.36, 3]) {
          scrollTo(0, distance * progress);
          await tick();
          await tick();
          await tick();
          const veil = document.querySelector(".ed-cut.cut" + motion);
          const style = veil
            ? getComputedStyle([3, 7].includes(motion) ? veil.lastElementChild : veil)
            : null;
          result.push({
            chapter: Number(box.dataset.chapter),
            world: Number(art.dataset.world),
            cover: veil ? Number(veil.style.getPropertyValue("--reveal")) : 0,
            transform: style?.transform ?? "none",
            clip: style?.clipPath ?? "none",
          });
        }
        window.dispatchEvent(new Event("touchend"));
        return result;
      }, i);
      const [open, first, peak, other, end] = samples;
      assert.equal(open.world, e.lead);
      assert.equal(end.world, e.order[1]);
      assert.equal(open.cover, 0);
      assert.equal(end.cover, 0);
      assert(
        first.cover > 0 &&
          first.cover < 1 &&
          peak.cover === 1 &&
          other.cover > 0 &&
          other.cover < 1,
      );
      assert(first.transform !== "none" || first.clip !== "none");
      assert.deepEqual(samples, samples.toReversed());
      runs.push({
        batch,
        host,
        slug: e.slug,
        transition: motions[i],
        worlds: [open.world, end.world],
        reveal: samples.map((x) => x.cover),
        reversible: true,
      });
      console.log(batch, e.slug, motions[i]);
    }
  }
  writeFileSync(
    "evidence/editions-transitions.json",
    JSON.stringify(
      {
        browser: b.version(),
        method:
          "Synthetic held scroll across the first subject boundary, sampled in both directions. Compared scene, canvas subject, CSS transform, clip and cover amount.",
        runs,
      },
      null,
      2,
    ) + "\n",
  );
} finally {
  await b.close();
}
