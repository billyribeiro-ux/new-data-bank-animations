import fs from "node:fs";
import { registerHooks } from "node:module";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const h = registerHooks({
  resolve: (s, c, f) =>
    f(s.startsWith(".") && c.parentURL?.endsWith(".ts") && !s.endsWith(".ts") ? s + ".ts" : s, c),
});
const { worlds, sample } = await import("../src/lib/wildlight/catalog.ts");
const { banks, entry } = await import("../src/lib/sections.ts");
h.deregister();
const rows = worlds.map(({ key, r }) =>
  entry(
    banks.findIndex((b) => b.key === key),
    sample(r, [80, 43, 81, 124, 74, 191][r]),
    [4, 5, 4, 3, 5, 4][r],
  ),
);
const url =
  "http://127.0.0.1:4480/sections/?bank=fells&id=" +
  rows[0].id +
  "&s=4&reel=" +
  rows.map((s) => s.key).join(",");
const browser = await chromium.launch({ channel: "chrome" }),
  errors = [];
try {
  const p = await browser.newPage({
    viewport: { width: 1200, height: 750 },
    reducedMotion: "reduce",
  });
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(url);
  await p.locator(".row").nth(5).waitFor();
  assert.equal(await p.locator(".row").count(), 6);
  await p.getByText("Play ↗", { exact: true }).click();
  const tiles = [];
  for (const [i, row] of rows.entries()) {
    if (i) await p.getByRole("button", { name: "↓", exact: true }).click();
    const frame = p.frameLocator("iframe");
    await frame
      .locator(
        'main[data-wildlight="' + row.id + '"][data-active="' + row.s + '"] section:not([inert])',
      )
      .waitFor();
    assert.equal(await frame.locator("main > section").count(), 1);
    await p.waitForFunction(() => {
      const doc = document.querySelector("iframe").contentDocument;
      return doc?.fonts.status === "loaded" && doc?.querySelector("canvas")?.width > 300;
    });
    tiles.push(
      (await p.locator("iframe").screenshot({ type: "jpeg", quality: 94 })).toString("base64"),
    );
  }
  assert.deepEqual(errors, []);
  const sheet = await p.evaluate(async (ts) => {
    const canvas = document.createElement("canvas");
    canvas.width = 1440;
    canvas.height = 1350;
    for (const [i, t] of ts.entries()) {
      const im = new Image();
      im.src = "data:image/jpeg;base64," + t;
      await im.decode();
      const w = 720,
        h = 450,
        scale = Math.min(w / im.width, h / im.height);
      canvas
        .getContext("2d")
        .drawImage(
          im,
          (i % 2) * w + (w - im.width * scale) / 2,
          Math.floor(i / 2) * h + (h - im.height * scale) / 2,
          im.width * scale,
          im.height * scale,
        );
    }
    return canvas.toDataURL("image/jpeg", 0.9).split(",")[1];
  }, tiles);
  fs.writeFileSync("evidence/wildlight-reel.jpg", Buffer.from(sheet, "base64"));
  fs.writeFileSync(
    "evidence/wildlight-reel.json",
    JSON.stringify({ url, rows, errors }, null, 2) + "\n",
  );
  console.log(url);
} finally {
  await browser.close();
}
