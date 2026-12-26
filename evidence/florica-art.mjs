import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage();
  await p.goto("http://127.0.0.1:4494/atlas/");
  const out = await p.evaluate(async () => {
    const { paint } = await import("/src/lib/florica/bloom.ts");
    const { works, sample } = await import("/src/lib/florica/catalog.ts");
    const { shot } = await import("/src/lib/florica/motion.ts");
    const cv = document.createElement("canvas"),
      sheet = document.createElement("canvas");
    cv.width = 768;
    cv.height = 480;
    sheet.width = 1440;
    sheet.height = 1350;
    const ctx = cv.getContext("2d");
    const arr = works.map((flower, i) => {
      paint(ctx, { id: shot(sample(i), 0), seed: flower.variant, time: 0.46, tilt: 0, chapter: 0 });
      if (i % 10 === 0)
        sheet
          .getContext("2d")
          .drawImage(cv, ((i / 10) % 4) * 360, Math.floor(i / 40) * 225, 360, 225);
      return cv.toDataURL("image/webp", 0.88).split(",")[1];
    });
    return { arr, sheet: sheet.toDataURL("image/jpeg", 0.94).split(",")[1] };
  });
  assert.equal(new Set(out.arr).size, 240);
  fs.mkdirSync("static/florica", { recursive: true });
  out.arr.forEach((data, i) =>
    fs.writeFileSync("static/florica/" + i + ".webp", Buffer.from(data, "base64")),
  );
  fs.writeFileSync("evidence/florica-art.jpg", Buffer.from(out.sheet, "base64"));
} finally {
  await b.close();
}
