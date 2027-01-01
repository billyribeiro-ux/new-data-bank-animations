// Start with the opening-frame catalogue (node evidence/lens-art.mjs --openings)
// and run lens-similarity.mjs before this optional reselection pass.
// Then run lens-similarity.mjs, lens-choose.mjs --refine and lens-similarity.mjs
// again. Regular poster generation uses the recorded chapter/time choices.
import { build } from "vite";
import { chromium } from "playwright-core";
import { sites } from "../src/lib/lens/editorial/index.ts";
import { writeFileSync, readFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { descriptors, correlation } from "./lens-descriptors.mjs";
const read = (what) => JSON.parse(readFileSync("evidence/lens-" + what + ".json"));
const art = read("art");
const scan = read("similarity");
const previous = process.argv.includes("--refine") ? read("frames") : undefined;
const baseline = previous?.baseline ?? {
  threshold: scan.method.threshold,
  totals: scan.totals,
  flags: scan.flags,
};
const sha = (buf) => createHash("sha256").update(buf).digest("hex");
for (const [i, s] of sites.entries()) {
  assert.equal(art.results[i].slug, s.slug);
  if (!previous) assert(!art.results[i].posterFrame);
  assert.equal(scan.results[i].sha256, sha(readFileSync("static/lens/" + s.slug + ".webp")));
}
// Keep a maximal independent set in the graph of flagged opening posters,
// giving the first gallery collection priority. Every component retains an opening.
const keep = new Set(),
  replace = [];
for (const s of sites.toSorted((a, b) => a.variant - b.variant)) {
  if (previous) {
    // Revisit the terrain group for highlight detail and the few remaining
    // flagged alternatives, keeping every previously retained opening.
    if (previous.frames[s.slug] && (s.group === 15 || scan.results[s.id].flagged)) replace.push(s);
    else keep.add(s.slug);
    continue;
  }
  if (
    scan.flags.some((f) => (f.a === s.slug && keep.has(f.b)) || (f.b === s.slug && keep.has(f.a)))
  )
    replace.push(s);
  else keep.add(s.slug);
}
const frames = previous?.frames ?? {};
const dir = mkdtempSync(join(tmpdir(), "lens-frames-"));
const [bundle] = await build({
  configFile: false,
  publicDir: false,
  build: {
    write: false,
    lib: { entry: "src/lib/lens/art/index.ts", name: "LensArt", formats: ["iife"] },
  },
});
const browser = await chromium.launch({ channel: "chrome" });
const chapters = previous
  ? Array.from({ length: 23 }, (_, i) => i + 2)
  : [3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 24];
try {
  const p = await browser.newPage();
  await p.addScriptTag({ content: bundle.output[0].code });
  const candidates = [];
  for (const s of replace) {
    const options = await p.evaluate(
      ({ s, chapters, refine }) => {
        const canvas = (window.cv ??= document.createElement("canvas"));
        const art = window.LensArt.mountArt(canvas, s);
        if (art.kind !== "webgl") throw Error("WebGL unavailable");
        const mini = document.createElement("canvas");
        mini.width = 96;
        mini.height = 54;
        const ctx = mini.getContext("2d", { willReadFrequently: true });
        const shots = chapters.map((chapter) => {
          const time = (chapter - 1) * (refine ? 2.5 : 2);
          art.draw({
            p: chapter - 1,
            t: time,
            x: 0,
            y: 0,
            velocity: 0,
            width: 960,
            height: 544,
            quiet: false,
          });
          ctx.drawImage(canvas, 0, 0, 96, 54);
          const rgb = ctx.getImageData(0, 0, 96, 54).data;
          let clipped = 0;
          for (let i = 0; i < rgb.length; i += 4)
            if (Math.min(rgb[i], rgb[i + 1], rgb[i + 2]) > 232) clipped++;
          return {
            chapter,
            time,
            clipped: clipped / (96 * 54),
            webp: canvas.toDataURL("image/webp", 0.86),
          };
        });
        art.dispose();
        return shots;
      },
      { s, chapters, refine: !!previous },
    );
    for (const { chapter, time, clipped, webp } of options) {
      const file = s.slug + "-" + chapter + ".webp";
      writeFileSync(join(dir, file), Buffer.from(webp.split(",")[1], "base64"));
      candidates.push({ s, file, chapter, time, clipped });
    }
    if (candidates.length % 120 === 0) console.log(candidates.length, "candidate frames");
  }
  const openings = descriptors("static/lens"),
    alternatives = descriptors(dir);
  const fixed = Array.from(keep, (slug) => openings.get(slug + ".webp"));
  for (const s of replace) {
    const options = candidates
      .filter((c) => c.s === s)
      .map((c) => {
        const descriptor = alternatives.get(c.file);
        const score = Math.max(...fixed.map((other) => correlation(descriptor, other)));
        return { ...c, descriptor, score };
      });
    if (previous && s.group !== 15) {
      const descriptor = openings.get(s.slug + ".webp");
      options.push({
        descriptor,
        score: Math.max(...fixed.map((other) => correlation(descriptor, other))),
      });
    }
    const best = options
      .filter((c) => !previous || s.group !== 15 || c.clipped < 0.02)
      .sort((a, b) => a.score - b.score)[0];
    assert(best, s.slug);
    fixed.push(best.descriptor);
    if (!best.file) continue;
    const { chapter, time } = best;
    frames[s.slug] = { chapter, time };
    const bytes = readFileSync(join(dir, best.file));
    writeFileSync("static/lens/" + s.slug + ".webp", bytes);
    Object.assign(art.results[s.id], { posterFrame: frames[s.slug], sha256: sha(bytes) });
  }
  const selection = {
    baseline,
    chapters: previous?.chapters ?? chapters,
    refinement: previous ? chapters : undefined,
    frames,
  };
  writeFileSync("evidence/lens-frames.json", JSON.stringify(selection, null, 2) + "\n");
  writeFileSync("evidence/lens-art.json", JSON.stringify(art, null, 2) + "\n");
  console.log("Selected", replace.length, "frames");
} finally {
  await browser.close();
  rmSync(dir, { recursive: true, force: true });
}
