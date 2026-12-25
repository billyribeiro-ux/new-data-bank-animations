import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import fs from "node:fs";
const b = await chromium.launch({ channel: "chrome", headless: true });
const errors = [];
try {
  const p = await b.newPage();
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await p.goto("http://127.0.0.1:4491/atlas/");
  const result = await p.evaluate(async () => {
    const { projector } = await import("/src/lib/cinema/projector.ts");
    const { motion, select, pages } = await import("/src/lib/cinema/catalog.ts");
    const { stories } = await import("/src/lib/cinema/stories.ts");
    const { cuts, total } = await import("/src/lib/cinema/motion.ts");
    const canvas = document.createElement("canvas"),
      device = projector(canvas);
    const grid = document.createElement("canvas");
    grid.width = 1250;
    grid.height = 1200;
    const ctx = grid.getContext("2d");
    canvas.width = 600;
    canvas.height = 750;
    const plates = [];
    for (let i = 0; i < stories.length; i++) {
      const id = i * 200 + (Math.floor(i / 2) % 10) * 20 + ((i * 13) % 20);
      device.render({
        id: motion(id, 0),
        color: select(id).palette,
        world: stories[i].g,
        time: 0.75,
      });
      plates.push(canvas.toDataURL("image/webp", 0.86).split(",")[1]);
      if (i % 5 === 0)
        ctx.drawImage(canvas, ((i / 5) % 8) * 156, Math.floor(i / 40) * 240, 156, 195);
    }
    device.destroy();
    return {
      plates,
      grid: grid.toDataURL("image/jpeg", 0.89).split(",")[1],
      mode: device.mode,
      pages,
      cuts,
      total,
    };
  });
  const { plates, grid, ...summary } = result;
  console.log(summary, errors);
  assert.equal(summary.mode, "WebGL 2");
  assert.equal(plates.length, 200);
  assert.equal(errors.length, 0);
  fs.writeFileSync("evidence/plates.jpg", Buffer.from(grid, "base64"));
  fs.mkdirSync("static/cinema", { recursive: true });
  plates.forEach((data, i) =>
    fs.writeFileSync("static/cinema/" + i + ".webp", Buffer.from(data, "base64")),
  );
} finally {
  await b.close();
}
