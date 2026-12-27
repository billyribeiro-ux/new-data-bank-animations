import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";

const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-accelerated-2d-canvas"],
});

try {
  const result = await Promise.all(
    Array.from({ length: 6 }, async (_, r) => {
      const p = await browser.newPage();
      await p.route("**/test-canvas", (q) =>
        q.fulfill({ body: "<canvas></canvas>", contentType: "text/html" }),
      );
      await p.goto("http://127.0.0.1:4494/test-canvas");
      return p.evaluate(async (r) => {
        const { axes, encode, decode, shot } = await import("/src/lib/wildlight/motion.ts");
        const { paint } = await import("/src/lib/wildlight/render.ts");
        const { worlds, sample } = await import("/src/lib/wildlight/catalog.ts");
        const cv = document.createElement("canvas");
        cv.width = 400;
        cv.height = 250;
        const ctx = cv.getContext("2d", { willReadFrequently: true });
        const baseline = decode(shot(r, sample(r, 0), 0)),
          checks = [];
        for (let j = 1; j < axes.length; j++) {
          const seen = new Set();
          for (let digit = 0; digit < axes[j].length; digit++) {
            const a = [...baseline];
            a[j] = digit;
            paint(ctx, { id: encode(a), seed: 0, time: 1.41, chapter: 0, tilt: 0 });
            const hash = await crypto.subtle.digest(
              "SHA-256",
              ctx.getImageData(0, 0, 400, 250).data,
            );
            seen.add(new Uint8Array(hash).toHex());
          }
          checks.push({ axis: j, settings: axes[j].length, images: seen.size });
        }
        return { room: worlds[r].key, checks };
      }, r);
    }),
  );
  console.log(
    result.flatMap(({ room, checks }) =>
      checks.filter((v) => v.images !== v.settings).map((v) => ({ room, ...v })),
    ),
  );
  for (const { room, checks } of result)
    for (const { axis, settings, images } of checks)
      assert.equal(
        images,
        settings,
        room + " axis " + axis + " rendered " + images + " of " + settings,
      );
  const frames = result.flatMap((r) => r.checks).reduce((n, x) => n + x.images, 0);
  fs.writeFileSync(
    "evidence/wildlight-controls.json",
    JSON.stringify(
      {
        method:
          "Hold the opening settings of the first study in each room fixed. Change one motion control at a time through its full range in Chrome at 400 × 250, time 1.41. Count distinct SHA-256 hashes within each axis.",
        browser: browser.version(),
        frames,
        result,
      },
      null,
      2,
    ) + "\n",
  );
  console.log(frames, "control frames verified");
} finally {
  await browser.close();
}
