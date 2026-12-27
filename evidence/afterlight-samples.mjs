import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-accelerated-2d-canvas"],
});
const seen = new Set(),
  errors = [];
async function sampleStudio(r) {
  const p = await browser.newPage();
  p.on("pageerror", (e) => errors.push(e.message));
  await p.route("**/test-canvas", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: "<!doctype html><title>Renderer check</title>",
    }),
  );
  await p.goto("http://127.0.0.1:4494/test-canvas");
  const { hashes, studio, stationary } = await p.evaluate(async (r) => {
    const { paint } = await import("/src/lib/afterlight/render.ts");
    const { shot } = await import("/src/lib/afterlight/motion.ts");
    const { worlds, sample, address, index, link, read } =
      await import("/src/lib/afterlight/catalog.ts");
    const canvas = document.createElement("canvas");
    canvas.width = 160;
    canvas.height = 100;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const room = worlds[r],
      hashes = [],
      pair = new Uint8Array(128000);
    let stationary = 0;
    for (const [d, work] of room.works.entries()) {
      const params = address(sample(r, d));
      for (let move = 0; move < 120; move++) {
        params[8] = Math.floor(move / 10);
        params[9] = move % 10;
        const id = index(d, params);
        if (read(r, d, new URLSearchParams(link(r, id).split("?")[1])) !== id)
          throw Error("Bad address " + id);
        const frame = {
          id: shot(r, id, 0),
          tilt: 0,
          chapter: 0,
          seed: work.v,
          side: r % 2 ? -1 : 1,
        };
        for (const [i, time] of [0.46, 2.12].entries()) {
          paint(ctx, { ...frame, time });
          pair.set(ctx.getImageData(0, 0, 160, 100).data, i * 64000);
        }
        if (pair.subarray(0, 64000).every((x, i) => x === pair[i + 64000])) stationary++;
        const hash = await crypto.subtle.digest("SHA-256", pair);
        hashes.push(new Uint8Array(hash).toHex());
      }
    }
    return { hashes, studio: room.name, stationary };
  }, r);
  await p.close();
  for (const h of hashes) seen.add(h);
  const result = {
    studio,
    studies: 240,
    compared: hashes.length,
    different: new Set(hashes).size,
    stationary,
    digest: createHash("sha256").update(hashes.join("")).digest("hex"),
  };
  console.log(result);
  return result;
}
try {
  const results = await Promise.all(Array.from({ length: 6 }, (_, r) => sampleStudio(r)));
  assert.deepEqual(errors, []);
  assert.equal(seen.size, 172800);
  for (const result of results) {
    assert.equal(result.compared, 28800);
    assert.equal(result.stationary, 0);
  }
  const report = {
    browser: browser.version(),
    method:
      "For each gallery study, keep its default controls except for all 12 camera and 10 weather combinations. Round-trip the query and render two opening frames at times 0.46 and 2.12 with the studio renderer on a 160 × 100 software canvas. Check for stationary pairs. Count distinct SHA-256 values of the concatenated RGBA frames. Each studio digest hashes its ordered lowercase hex hashes in work and move order. Different pixels do not measure perceived similarity.",
    distinctPairs: seen.size,
    results,
    errors,
  };
  fs.writeFileSync("evidence/afterlight-samples.json", JSON.stringify(report, null, 2) + "\n");
} finally {
  await browser.close();
}
