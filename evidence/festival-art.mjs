import { build } from "vite";
import { chromium } from "playwright-core";
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { subjects } from "../src/lib/festival/catalog.ts";
const key = process.argv[2],
  mode = key === "illustrate" ? "2D" : "3D";
assert(["illustrate", "model"].includes(key));
const [bundle] = await build({
  configFile: false,
  publicDir: false,
  build: {
    write: false,
    lib: { entry: "src/lib/festival/" + key + ".ts", formats: ["iife"], name: "art" },
  },
});
const b = await chromium.launch({ channel: "chrome" }),
  report = [];
try {
  const page = await b.newPage({ viewport: { width: 1300, height: 1300 } });
  await page.addScriptTag({ content: bundle.output[0].code });
  await page.evaluate((k) => {
    document.body.style.cssText = "display:grid;grid-template-columns:repeat(10,1fr);margin:0";
    window.cv = document.createElement("canvas");
    window.render = window.art[k](window.cv);
  }, key);
  for (const site of subjects.filter((s) => s.medium === mode)) {
    const { data, probes } = await page.evaluate((site) => {
      const cv = window.cv,
        render = window.render;
      function frame(t, p, level, size) {
        render.draw({ w: size, h: size, x: 0, y: 0, t, p, level, site });
        const temp = document.createElement("canvas");
        temp.width = temp.height = 80;
        const ctx = temp.getContext("2d");
        ctx.drawImage(cv, 0, 0, 80, 80);
        const pix = ctx.getImageData(0, 0, 80, 80).data;
        let hash = 0,
          count = 0;
        for (let n = 0; n < pix.length; n++) {
          hash = (Math.imul(hash, 31) + pix[n]) | 0;
          if (n % 4 === 3 && pix[n] > 120) count++;
        }
        return [hash, count];
      }
      const probes = [
        frame(0, 0, 0.5, 400),
        frame(1.8, 0, 0.5, 400),
        frame(0, 3, 0.5, 400),
        frame(0, 0, 1, 400),
      ];
      frame(0, 0, 0.5, 640);
      const data = cv.toDataURL("image/webp", 0.91);
      const image = document.createElement("img");
      image.src = data;
      image.width = 130;
      image.style.background = site.colors[0];
      document.body.append(image);
      return { data, probes };
    }, site);
    const buf = Buffer.from(data.split(",")[1], "base64");
    writeFileSync("static/festival/" + site.slug + ".webp", buf);
    report.push({
      slug: site.slug,
      sha256: createHash("sha256").update(buf).digest("hex"),
      probes,
    });
    if (probes.some((x) => x[1] < 75) || new Set(probes.map((x) => x[0])).size !== 4)
      console.log(site.slug, probes);
  }
  await page.screenshot({ path: "evidence/festival-" + mode + ".jpg", quality: 87 });
  writeFileSync(
    "evidence/festival-" + mode + ".json",
    JSON.stringify(
      { browser: b.version(), order: ["initial", "elapsed", "scroll", "control"], report },
      null,
      2,
    ) + "\n",
  );
  console.log(mode, report.length);
  assert.equal(new Set(report.map((x) => x.sha256)).size, 100);
} finally {
  await b.close();
}
