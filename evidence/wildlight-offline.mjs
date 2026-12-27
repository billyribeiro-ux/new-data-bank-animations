import { openFolio, filename, manifest } from "./wildlight-extract.mjs";
import fs from "node:fs";
import { join, basename, dirname } from "node:path";
import { pathToFileURL } from "node:url";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { zipSync, unzipSync } from "fflate";
const root = fs.mkdtempSync(join(tmpdir(), "wildlight-"));
const results = [],
  errors = [];
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ offline: true, reducedMotion: "reduce" });
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("request", (req) => {
    if (/^https?:/.test(req.url())) errors.push(req.url());
  });
  const check = async (path, i, count) => {
    await p.goto(pathToFileURL(path).href);
    await p.waitForSelector("#s" + i + ":visible", { timeout: 6000 });
    assert.equal(await p.locator("section").count(), count);
    await p.waitForSelector('body[data-chapter="' + i + '"]', { state: "attached", timeout: 6000 });
    assert.equal(await p.locator("canvas").count(), count === 1 ? 1 : 2);
    assert.equal(await p.locator("canvas:visible").count(), 1);
  };
  for (let r = 0; r < 6; r++) {
    const group = manifest.files.slice(r * 240, (r + 1) * 240),
      key = basename(dirname(group[0].filename));
    const n = group.at(-1).last;
    const exportFiles = (dir, ...args) =>
      execFileSync(process.execPath, [
        "evidence/wildlight-extract.mjs",
        "--output-dir",
        dir,
        ...args,
      ]);
    const dir = join(root, key);
    exportFiles(dir, "--folio", String(n));
    await check(join(dir, "index.html"), 1, 42);
    await p.keyboard.press("ArrowDown");
    await p.waitForSelector("#s2:visible", { timeout: 6000 });
    for (let i = 0; i < 42; i++) await check(join(dir, filename(i)), i + 1, 1);
    const solo = dir + "-solo";
    exportFiles(solo, "--position", String(n * 42));
    assert.deepEqual(fs.readdirSync(solo), ["42.html"]);
    await check(join(solo, "42.html"), 42, 1);
    const end = (r + 1) * 442368000;
    exportFiles(dir + "-trail", "--trail", String(end));
    await check(join(dir + "-trail", "index.html"), 1, 42);
    exportFiles(dir + "-trail-position", "--trail-position", String(end * 42));
    await check(join(dir + "-trail-position", "42.html"), 42, 1);
    const files = {};
    for (const file of group) {
      const { player, html, pages } = openFolio(file.first);
      files["player.js"] ??= player;
      const save = (name, body) => {
        files[basename(file.filename, ".tar.zst") + "/" + name] = Buffer.from(
          body.replace('src="player.js"', 'src="../player.js"'),
        );
      };
      save("index.html", html);
      pages.forEach((body, i) => save(filename(i), body));
    }
    const zip = zipSync(files, { mtime: new Date(2000, 0, 1), level: 6 }),
      file = "evidence/wildlight-offline-" + key + ".zip";
    fs.writeFileSync(file, zip);
    const decoded = unzipSync(fs.readFileSync(file));
    assert.equal(Object.keys(decoded).length, 10321);
    for (const [name, value] of Object.entries(files)) assert(value.equals(decoded[name]));
    for (const name of [
      "player.js",
      ...Object.keys(decoded)
        .filter((s) => s.includes("/"))
        .slice(0, 2),
    ]) {
      const target = join(dir + "-zip", name);
      fs.mkdirSync(dirname(target), { recursive: true });
      fs.writeFileSync(target, decoded[name]);
      if (name.endsWith(".html")) await check(target, 1, name.endsWith("index.html") ? 42 : 1);
    }
    results.push({
      key,
      file,
      sha256: createHash("sha256").update(zip).digest("hex"),
      full: 240,
      sections: 10080,
      folioTested: n,
      chapterFilesOpened: 42,
      singlePosition: n * 42,
      trail: end,
      trailPosition: end * 42,
    });
    console.log(key, n);
  }
  assert.deepEqual(errors, []);
  fs.writeFileSync(
    "evidence/wildlight-offline.json",
    JSON.stringify(
      {
        method:
          "Check each re-read ZIP member against the export of the first folio per path. In offline Chrome open two archived HTML files per series and the final folio per series, advance one chapter, check each separate chapter and open the final position without a shared player. Repeat the single-file and full-journey checks on each collection’s final saved trail.",
        results,
        errors,
      },
      null,
      2,
    ) + "\n",
  );
} finally {
  await browser.close();
  fs.rmSync(root, { recursive: true, force: true });
}
