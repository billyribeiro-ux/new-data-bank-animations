import { model, root } from "./pulse-model.mjs";
import { chromium } from "playwright-core";
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { zipSync, strToU8, unzipSync } from "fflate";
const { featured, program, row, link, title } = model;
const player = fs.readFileSync("static/pulse.html");
const csv = [
  row(["Site", "Chapter", "Title", "Standalone URL", "In sequence URL"]),
  ...featured.flatMap((s) =>
    program(s).map((k, i) =>
      row([s.name, i + 1, title(s, k), root + link(s, i, true), root + link(s, i)]),
    ),
  ),
].join("");
const archive = zipSync(
  { "pulse.html": player, "featured.csv": strToU8(csv) },
  { level: 8, mtime: new Date(2026, 11, 29, 12) },
);
const out = "build/offline/pulse.zip";
fs.mkdirSync("build/offline", { recursive: true });
fs.writeFileSync(out, archive);
const copy = unzipSync(archive);
assert.deepEqual(Buffer.from(copy["pulse.html"]), player);
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
const b = await chromium.launch({ channel: "chrome" });
const errors = [],
  visits = [];
try {
  const p = await b.newPage({
    offline: true,
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(4200);
  p.on("pageerror", (error) => errors.push(error.message));
  p.on("request", (r) => {
    if (r.url().startsWith("http")) errors.push(r.url());
  });
  await p.goto(pathToFileURL("static/pulse.html").href);
  await p.getByText("Reel 50 ↗").click();
  for (let n = 0; n < 50; n++) {
    const el = p.locator('[data-role="' + n + '"] canvas');
    await el.waitFor();
    assert.equal(await el.getAttribute("data-piece"), String(n));
    visits.push(featured[n].name);
    if (n === 7) await p.locator(".px-star").click();
    await p.keyboard.press("ArrowRight");
  }
  await p.locator('[data-role="0"]').waitFor();
  await p.keyboard.press("ArrowLeft");
  await p.locator('[data-role="49"]').waitFor();
  await p.locator("nav a").click();
  await p.locator("nav a").filter({ hasText: "Solo" }).waitFor();
  assert(p.url().endsWith(link(featured.at(-1), 3)));
  assert.deepEqual(errors, []);
  const report = {
    method:
      "Bundle the self-contained gallery and the 50 featured chapter lists. Verify the packed player against source, then open with networking disabled in Chrome. Traverse 50 motion scenes, save a scene, wrap in both directions and jump to its full edition.",
    visits,
    errors,
    bytes: archive.length,
    playerSha256: hash(player),
    zipSha256: hash(archive),
  };
  fs.writeFileSync("evidence/pulse-reel.json", JSON.stringify(report, null, 2) + "\n");
  console.log("Checked offline reel", visits.length, "archive", archive.length);
} finally {
  await b.close();
}
