import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage();
  await p.route("**/test-canvas", (r) =>
    r.fulfill({ contentType: "text/html", body: "<!doctype html><title>Afterlight</title>" }),
  );
  await p.goto("http://127.0.0.1:4494/test-canvas");
  const seen = new Set();
  for (let r = 0; r < 6; r++) {
    const out = await p.evaluate(async (r) => {
      const { paint } = await import("/src/lib/afterlight/render.ts");
      const { worlds, sample } = await import("/src/lib/afterlight/catalog.ts");
      const { shot } = await import("/src/lib/afterlight/motion.ts");
      const cv = document.createElement("canvas"),
        sheet = document.createElement("canvas");
      cv.width = 768;
      cv.height = 480;
      sheet.width = 1440;
      sheet.height = 1350;
      const ctx = cv.getContext("2d");
      const arr = worlds[r].works.map((work, i) => {
        paint(ctx, {
          id: shot(r, sample(r, i), 0),
          seed: work.v,
          time: 0.46,
          tilt: 0,
          chapter: 0,
        });
        if (i % 10 === 0)
          sheet
            .getContext("2d")
            .drawImage(cv, ((i / 10) % 4) * 360, Math.floor(i / 40) * 225, 360, 225);
        return cv.toDataURL("image/webp", 0.88).split(",")[1];
      });
      return { arr, sheet: sheet.toDataURL("image/jpeg", 0.94).split(",")[1] };
    }, r);
    for (const data of out.arr) seen.add(data);
    assert.equal(seen.size, (r + 1) * 240);
    fs.mkdirSync("static/afterlight", { recursive: true });
    out.arr.forEach((data, i) =>
      fs.writeFileSync("static/afterlight/" + (r * 240 + i) + ".webp", Buffer.from(data, "base64")),
    );
    fs.writeFileSync("evidence/afterlight-art-" + r + ".jpg", Buffer.from(out.sheet, "base64"));
    console.log("Rendered", seen.size);
  }
} finally {
  await b.close();
}
