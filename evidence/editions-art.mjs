import { build } from "vite";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { entry } from "../src/lib/editions/catalog.ts";
const batch = process.argv[2];
assert(["paper", "volume"].includes(batch));
const { collection: c } = await import("../src/lib/editions/" + batch + ".ts");
const folder = "static/" + batch + "-art/";
mkdirSync(folder, { recursive: true });
const [bundle] = await build({
  configFile: false,
  publicDir: false,
  build: {
    write: false,
    lib: {
      entry: "src/lib/editions/" + (batch === "paper" ? "landscapes" : "machines") + ".ts",
      name: "art",
      formats: ["iife"],
    },
  },
});
const b = await chromium.launch({ channel: "chrome" });
const results = [];
try {
  const p = await b.newPage();
  p.on("pageerror", console.error);
  await p.addScriptTag({ content: bundle.output[0].code });
  await p.evaluate((key) => {
    window.canvas = document.createElement("canvas");
    window.app = window.art[key](window.canvas);
  }, batch);
  const hashes = new Set();
  for (let i = 0; i < 12; i++) {
    const sample = {
      card: true,
      world: i,
      entry: entry(c, i * 10000),
      position: 0,
      time: 0,
      level: 0.5,
      pan: 0,
      tilt: 0,
    };
    async function frame(fields) {
      const data = await p.evaluate(
        (args) => {
          window.app.draw(720, 520, args);
          return window.canvas.toDataURL("image/webp", 0.87);
        },
        { ...sample, ...fields },
      );
      assert(data.startsWith("data:image/webp;base64,"));
      const buf = Buffer.from(data.split(",")[1], "base64");
      assert(buf.length > 1200);
      return { buf, hash: createHash("sha256").update(buf).digest("hex") };
    }
    const posters = [];
    for (let j = 0; j < 10; j++) {
      const { buf, hash } = await frame({ entry: entry(c, i * 10000 + j * 100) });
      writeFileSync(folder + i + "-" + j + ".webp", buf);
      hashes.add(hash);
      posters.push(hash);
    }
    const probes = [posters[0]];
    for (const diff of [{ level: 0 }, { level: 1 }, { time: 1.6 }, { position: 2 }])
      probes.push((await frame(diff)).hash);
    results.push({ subject: c.subjects[i].name, posters, probes });
    console.log(i, new Set(probes).size);
  }
  assert.equal(hashes.size, 120);
  assert(results.every((x) => new Set(x.probes).size === 5));
  writeFileSync(
    "evidence/" + batch + "-art.json",
    JSON.stringify(
      {
        browser: b.version(),
        probeOrder: ["baseline", "minimum", "maximum", "elapsed", "scroll"],
        results,
      },
      null,
      2,
    ) + "\n",
  );
} finally {
  await b.close();
}
