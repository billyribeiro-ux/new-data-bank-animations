import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome", headless: true });
const errors = [];
try {
  const p = await b.newPage();
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await p.goto("http://127.0.0.1:4493/atlas/");
  const out = await p.evaluate(async () => {
    const { renderer } = await import("/src/lib/pleat/renderer.ts");
    const c = document.createElement("canvas"),
      sheet = document.createElement("canvas");
    const { shot } = await import("/src/lib/pleat/motion.ts");
    const { edition, sample } = await import("/src/lib/pleat/collection.ts");
    c.width = 500;
    c.height = 500;
    sheet.width = 1400;
    sheet.height = 600;
    const g = renderer(c),
      ctx = sheet.getContext("2d"),
      arr = [];
    for (let i = 0; i < 210; i++) {
      const s = edition(sample(i));
      g.draw({
        id: shot(s.id, 0),
        variant: i % 10,
        time: 0.32,
        scale: 20,
        zoom: 0.97,
        pitch: 0,
        ink: s.ink,
      });
      if (i % 10 === 0) {
        ctx.fillStyle = "#191916";
        const x = ((i / 10) % 7) * 200,
          y = Math.floor(i / 70) * 200;
        ctx.fillRect(x, y, 200, 200);
        ctx.drawImage(c, x, y, 200, 200);
      }
      arr.push(c.toDataURL("image/webp", 0.87).split(",")[1]);
    }
    const error = c.getContext("webgl2").getError();
    g.destroy();
    return { arr, error, grid: sheet.toDataURL("image/jpeg", 0.92).split(",")[1] };
  });
  console.log(errors, out.error, new Set(out.arr).size);
  assert.equal(out.error + errors.length, 0);
  assert.equal(new Set(out.arr).size, 210);
  fs.writeFileSync("evidence/pleat-art.jpg", Buffer.from(out.grid, "base64"));
  fs.mkdirSync("static/pleat", { recursive: true });
  out.arr.forEach((s, i) =>
    fs.writeFileSync("static/pleat/" + i + ".webp", Buffer.from(s, "base64")),
  );
} finally {
  await b.close();
}
