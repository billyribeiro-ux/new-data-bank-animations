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
  await p.goto("http://127.0.0.1:4492/atlas/");
  const out = await p.evaluate(async () => {
    const { renderer } = await import("/src/lib/relief/renderer.ts");
    const c = document.createElement("canvas"),
      sheet = document.createElement("canvas");
    c.width = 750;
    c.height = 500;
    sheet.width = 1360;
    sheet.height = 1135;
    const g = renderer(c),
      ctx = sheet.getContext("2d"),
      arr = [];
    for (let i = 0; i < 200; i++) {
      g.render({
        id: Math.floor(i / 10) * 500000 + ((i * 13711 + 10252) % 500000),
        seed: i,
        grade: (Math.floor(i / 10) * 3 + i) % 10,
        phase: 0.42,
      });
      if (i % 10 === 0) ctx.drawImage(c, ((i / 10) % 4) * 340, Math.floor(i / 40) * 227, 340, 227);
      arr.push(c.toDataURL("image/webp", 0.87).split(",")[1]);
    }
    const error = c.getContext("webgl2").getError();
    g.destroy();
    return { arr, error, grid: sheet.toDataURL("image/jpeg", 0.92).split(",")[1] };
  });
  console.log(errors, out.error, new Set(out.arr).size);
  assert.equal(out.error + errors.length, 0);
  assert.equal(new Set(out.arr).size, 200);
  fs.writeFileSync("evidence/relief-art.jpg", Buffer.from(out.grid, "base64"));
  fs.mkdirSync("static/relief", { recursive: true });
  out.arr.forEach((s, i) =>
    fs.writeFileSync("static/relief/" + i + ".webp", Buffer.from(s, "base64")),
  );
} finally {
  await b.close();
}
