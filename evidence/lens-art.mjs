import { build } from "vite";
import { chromium } from "playwright-core";
import { sites } from "../src/lib/lens/editorial/index.ts";
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const frames = process.argv.includes("--openings")
  ? {}
  : JSON.parse(readFileSync("evidence/lens-frames.json")).frames;
const [bundle] = await build({
  configFile: false,
  publicDir: false,
  build: {
    write: false,
    lib: { entry: "src/lib/lens/art/index.ts", name: "LensArt", formats: ["iife"] },
  },
});
mkdirSync("static/lens", { recursive: true });
const b = await chromium.launch({ channel: "chrome" }),
  results = [],
  errors = [];
try {
  const p = await b.newPage({ viewport: { width: 1440, height: 1020 } });
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 300));
  });
  await p.addScriptTag({ content: bundle.output[0].code });
  await p.evaluate(() => {
    document.body.style.cssText =
      "background:black;margin:0;display:grid;grid-template-columns:repeat(4,360px)";
    window.cv = document.createElement("canvas");
  });
  // A shared WebGL context can retain state between films. Replay the two
  // selection passes in their original order, each on a fresh canvas. Keep
  // the separate opening/probe pass in catalogue order for comparability.
  const posters = new Map();
  const selected = sites.filter((s) => frames[s.slug]).sort((a, b) => a.variant - b.variant);
  const refined = selected.filter(
    ({ slug }) => frames[slug].time === (frames[slug].chapter - 1) * 2.5,
  );
  for (const pass of [selected, refined]) {
    await p.evaluate(() => {
      window.selection = document.createElement("canvas");
    });
    for (const s of pass) {
      const poster = await p.evaluate(
        ({ s, frame }) => {
          const canvas = window.selection,
            art = window.LensArt.mountArt(canvas, s);
          if (art.kind !== "webgl") throw Error("WebGL unavailable");
          const mini = document.createElement("canvas");
          mini.width = 96;
          mini.height = 54;
          const ctx = mini.getContext("2d", { willReadFrequently: true });
          for (const [p, t] of [
            [0, 0],
            [frame.chapter - 1, frame.time],
          ]) {
            art.draw({ p, t, x: 0, y: 0, velocity: 0, width: 960, height: 544, quiet: false });
            ctx.drawImage(canvas, 0, 0, 96, 54);
            ctx.getImageData(0, 0, 96, 54);
          }
          const result = canvas.toDataURL("image/webp", 0.86);
          art.dispose();
          return result;
        },
        { s, frame: frames[s.slug] },
      );
      posters.set(s.slug, poster);
    }
  }
  for (const s of sites) {
    const posterFrame = frames[s.slug];
    const r = await p.evaluate(
      ({ s, selectedPoster }) => {
        const canvas = window.cv,
          api = window.LensArt,
          art = api.mountArt(canvas, s);
        const mini = document.createElement("canvas");
        mini.width = 90;
        mini.height = 50;
        const c = mini.getContext("2d", { willReadFrequently: true });
        function draw(p, t, velocity = 0) {
          art.draw({ p, t, x: 0, y: 0, velocity, width: 960, height: 544, quiet: false });
          c.drawImage(canvas, 0, 0, 90, 50);
          const data = c.getImageData(0, 0, 90, 50).data;
          let hash = 0,
            lo = 256,
            hi = 0;
          for (let i = 0; i < data.length; i += 4) {
            const v = data[i] + data[i + 1] + data[i + 2];
            hash = (Math.imul(hash, 31) + v) | 0;
            lo = Math.min(lo, v);
            hi = Math.max(hi, v);
          }
          if (hi - lo < 30) throw Error(s.slug + " blank");
          return hash;
        }
        const a = draw(0, 0);
        const poster = selectedPoster ?? canvas.toDataURL("image/webp", 0.86);
        if (s.variant === 0) {
          const img = new Image(360, 204);
          img.src = poster;
          document.body.append(img);
        }
        const probes = [a, draw(0, 1.37), draw(7.25, 2, 0.82), draw(23, 4.3)];
        art.dispose();
        return {
          poster,
          probes,
          kind: art.kind,
          camera: api.cameraName(s),
          shader: api.shaderName(s),
          components: api.finishIds(s),
        };
      },
      { s, selectedPoster: posters.get(s.slug) },
    );
    const { poster, ...stats } = r;
    assert.equal(stats.kind, "webgl");
    assert(new Set(stats.probes).size >= 3, s.slug);
    const data = Buffer.from(poster.split(",")[1], "base64");
    writeFileSync("static/lens/" + s.slug + ".webp", data);
    results.push({
      slug: s.slug,
      ...stats,
      posterFrame,
      sha256: createHash("sha256").update(data).digest("hex"),
    });
    if (results.length % 25 === 0) console.log(results.length, errors.slice(-1));
  }
  await p.screenshot({ path: "evidence/lens-contact.jpg", quality: 90 });
  assert.deepEqual(errors, []);
  const metrics = {
    cameras: new Set(results.map((s) => s.camera)).size,
    components: new Set(results.flatMap((r) => r.components.map((c, i) => i + "-" + c))).size,
    uniquePosters: new Set(results.map((r) => r.sha256)).size,
  };
  assert.deepEqual(metrics, { cameras: 50, components: 100, uniquePosters: 500 });
  console.log(metrics);
  writeFileSync(
    "evidence/lens-art.json",
    JSON.stringify(
      {
        chrome: b.version(),
        metrics,
        probes: "Initial, elapsed, in motion at position 7.25, end. 90x50 pixel signatures.",
        results,
      },
      null,
      2,
    ) + "\n",
  );
} finally {
  await b.close();
}
