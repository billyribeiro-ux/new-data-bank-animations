import { build } from "vite";
import { chromium } from "playwright-core";
import { sites } from "../src/lib/duet/catalog.ts";
import { writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const [bundle] = await build({
  configFile: false,
  publicDir: false,
  build: {
    write: false,
    lib: { entry: "src/lib/duet/probe.ts", name: "probe", formats: ["iife"] },
  },
});
const b = await chromium.launch({ channel: "chrome" }),
  results = [];
try {
  for (const medium of ["2D", "3D"]) {
    const page = await b.newPage({ viewport: { width: 1200, height: 1200 } });
    page.on("pageerror", console.error);
    await page.addScriptTag({ content: bundle.output[0].code });
    await page.evaluate((m) => {
      document.body.style.cssText = "display:grid;grid-template-columns:repeat(10,120px);margin:0";
      window.cv = document.createElement("canvas");
      window.app = window.probe.render(window.cv, m === "3D");
    }, medium);
    for (const s of sites.filter((x) => x.medium === medium)) {
      const result = await page.evaluate((s) => {
        const cv = window.cv,
          tmp = document.createElement("canvas");
        tmp.width = tmp.height = 56;
        const ctx = tmp.getContext("2d", { willReadFrequently: true });
        function frame(t, p, level) {
          window.app.draw({ s, w: 440, t, p, x: 0, y: 0, level, finish: 0, balance: 0.5 });
          ctx.clearRect(0, 0, 56, 56);
          ctx.drawImage(cv, 0, 0, 56, 56);
          const data = ctx.getImageData(0, 0, 56, 56).data;
          let hash = 0,
            samples = 0;
          for (let j = 0; j < data.length; j++) {
            hash = (Math.imul(hash, 31) + data[j]) | 0;
            if (j % 4 === 3 && data[j] > 100) samples++;
          }
          if (samples < 60) throw Error(s.slug + " is blank");
          return hash;
        }
        const base = frame(0, 0, 0.5),
          data = cv.toDataURL("image/webp", 0.85);
        if (Math.floor(s.id / 10) % 10 === s.studio) {
          const img = document.createElement("img");
          img.src = data;
          img.width = 120;
          img.style.background = s.colors[0];
          document.body.append(img);
        }
        return { data, probes: [base, frame(1.6, 0, 0.5), frame(0, 2, 0.5), frame(0, 0, 1)] };
      }, s);
      const buf = Buffer.from(result.data.split(",")[1], "base64");
      assert.equal(new Set(result.probes).size, 4, s.slug);
      const dir = "static/duet/" + s.group;
      mkdirSync(dir, { recursive: true });
      writeFileSync(dir + "/" + s.slug + ".webp", buf);
      results.push({
        id: s.id,
        sha256: createHash("sha256").update(buf).digest("hex"),
        probes: result.probes,
      });
      if (results.length % 100 === 0) console.log(results.length);
    }
    await page.screenshot({ path: "evidence/duet-" + medium + ".jpg", quality: 89 });
    await page.close();
  }
  assert.equal(new Set(results.map((x) => x.sha256)).size, 2000);
  writeFileSync(
    "evidence/duet-art.json",
    JSON.stringify(
      { browser: b.version(), order: ["initial", "elapsed", "scroll", "control"], results },
      null,
      2,
    ) + "\n",
  );
} finally {
  await b.close();
}
