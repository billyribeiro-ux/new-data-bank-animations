import { chromium } from "playwright-core";
import { model } from "./vista-model.mjs";
import { unzipSync } from "fflate";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import os from "node:os";
import assert from "node:assert/strict";
import fs from "node:fs";
const dir = fs.mkdtempSync(join(os.tmpdir(), "vista-check-"));
const zip = fs.readFileSync("build/offline/vista.zip");
const sha256 = createHash("sha256").update(zip).digest("hex");
assert.equal(sha256, JSON.parse(fs.readFileSync("evidence/vista-export.json")).sha256);
const base = pathToFileURL(join(dir, "vista/index.html")).href;
try {
  const files = unzipSync(zip);
  for (const [path, data] of Object.entries(files)) {
    assert(/^(?:[a-z]+\/\w[\w-]*\.webp|vista\/(?:app\.(js|css)|index\.html))$/.test(path), path);
    if (path.endsWith(".webp")) assert(fs.readFileSync("static/" + path).equals(data));
    const target = join(dir, path);
    fs.mkdirSync(join(target, ".."), { recursive: true });
    fs.writeFileSync(target, data);
  }
  execFileSync(process.execPath, ["evidence/vista-browser.mjs"], {
    env: { ...process.env, VISTA_URL: base },
    stdio: "inherit",
  });
  const browser = await chromium.launch({ channel: "chrome" });
  const motions = [],
    errors = [];
  try {
    const p = await browser.newPage({ offline: true, reducedMotion: "no-preference" });
    p.setDefaultTimeout(4300);
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (r) => {
      if (r.url().startsWith("http")) errors.push(r.url());
    });
    for (const s of model.features) {
      await p.goto(base + model.link(s, s.length - 2, true));
      const event = p.waitForEvent("download");
      await p.getByText("Save animated SVG", { exact: false }).click();
      const d = await event;
      assert.equal(d.suggestedFilename(), s.slug + "-loop.svg");
      const file = join(dir, d.suggestedFilename());
      await d.saveAs(file);
      await p.goto(pathToFileURL(file).href);
      await p.waitForFunction(() => document.getAnimations().some((a) => a.currentTime > 10));
      const tracks = await p.evaluate(() => document.getAnimations().length);
      await p.emulateMedia({ reducedMotion: "reduce" });
      await p.waitForFunction(() => document.getAnimations().length === 0);
      await p.emulateMedia({ reducedMotion: "no-preference" });
      motions.push({ studio: s.name, tracks });
    }
  } finally {
    await browser.close();
  }
  assert.equal(errors.length, 0, errors[0]);
  fs.writeFileSync(
    "evidence/vista-offline.json",
    JSON.stringify(
      {
        method:
          "Match artwork against static assets, run the full gallery and browser test on extracted files offline, open each of 14 downloaded animated SVGs in a separate document, check progressing animations and honour reduced motion.",
        sha256,
        entries: Object.keys(files).length,
        motions,
        errors,
      },
      null,
      2,
    ) + "\n",
  );
  console.log("Offline SVGs passed", motions.length);
} finally {
  fs.rmSync(dir, { force: true, recursive: true });
}
