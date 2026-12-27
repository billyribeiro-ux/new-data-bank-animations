import { chromium } from "playwright-core";
import { zipSync, unzipSync, strToU8 } from "fflate";
import fs from "node:fs";
import { join } from "node:path";
import os from "node:os";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { read, save, hash } from "./relay-common.mjs";
import { cues } from "../src/lib/relay/cue.ts";
import { extract } from "./cue-extract.mjs";
const files = { "player.js": fs.readFileSync("static/relay/player.js") };
const worlds = [],
  samples = [];
const code = (n) => String(n).padStart(3, "0");
const source = read("relay-books");
assert.equal(hash(files["player.js"]), source.player);
for (const [i, book] of source.files.entries()) {
  if (i % 240) continue;
  const key = book.path.split("/")[2],
    size = book.size;
  worlds.push({ key, size });
  for (const { number } of cues) {
    const take = ((number * 37 + (i / 240) * 13) % 100) + 1;
    const pos = (book.firstJourney - 1 + 100 * (number - 1) + take - 1) * 100 + number;
    const record = extract(pos);
    assert.equal(record.take, take);
    const base = key + "/" + code(number) + "/";
    for (const [name, html] of Object.entries(record.files)) {
      if (name === "player.js") continue;
      const doc = html.replace('src="player.js"', 'src="../../player.js"');
      assert(doc.includes('data-cue="' + number + '"'));
      files[base + name] = strToU8(doc);
    }
    samples.push({ base, pos, folio: record.folio, take, cue: number, size });
  }
  console.log(key, samples.length);
}
const tmp = fs.mkdtempSync(join(os.tmpdir(), "cue-studio-"));
const browser = await chromium.launch({ channel: "chrome" });
const errors = [],
  frames = [];
try {
  const context = await browser.newContext({
    offline: true,
    viewport: { width: 920, height: 620 },
  });
  const p = await context.newPage();
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("request", (r) => {
    if (r.url().startsWith("http")) errors.push(r.url());
  });
  await p.addInitScript(() => {
    let now = 0;
    performance.now = () => now;
    window.advance = (n) => {
      now += n;
    };
    const raf = requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (fn) => raf(() => fn(now));
  });
  fs.writeFileSync(join(tmp, "player.js"), files["player.js"]);
  for (const { number } of cues) {
    const base = "brio/" + code(number) + "/";
    const dir = join(tmp, base);
    fs.mkdirSync(dir, { recursive: true });
    const file = join(dir, "index.html");
    fs.writeFileSync(file, files[base + "index.html"]);
    await p.goto(pathToFileURL(file).href);
    await p.waitForSelector('.booth[data-cue="' + number + '"] .cue-art', { timeout: 5000 });
    const image = async (ms) =>
      p
        .evaluate(async (ms) => {
          const frame = () => new Promise((done) => requestAnimationFrame(done));
          await frame();
          window.advance(ms);
          await frame();
          await frame();
          const art = document.querySelector(".cue-art");
          const el = document.createElement("canvas");
          el.width = 440;
          el.height = 188;
          el.getContext("2d").drawImage(
            art,
            0,
            art.height * 0.21,
            art.width,
            art.height * 0.535,
            0,
            0,
            440,
            188,
          );
          return el.toDataURL("image/jpeg", 0.86).split(",")[1];
        }, ms)
        .then((b64) => Buffer.from(b64, "base64"));
    const a = await image(1476),
      b = await image(810);
    assert.notEqual(hash(a), hash(b));
    frames.push({ number, first: hash(a), second: hash(b) });
    files["thumbs/" + code(number) + ".jpg"] = a;
  }
  for (const k of ["first", "second"]) assert.equal(new Set(frames.map((f) => f[k])).size, 100);
  const html = fs
    .readFileSync("evidence/cue-gallery.html", "utf8")
    .replace("/*CUES*/ []", JSON.stringify(cues))
    .replace("/*WORLDS*/ []", JSON.stringify(worlds));
  files["index.html"] = strToU8(html);
  const bytes = zipSync(files, { level: 4, mtime: new Date(2026, 11, 27, 0, 0, 0) });
  const unpacked = unzipSync(bytes);
  assert.equal(Object.keys(unpacked).length, Object.keys(files).length);
  for (const [name, data] of Object.entries(files)) assert.equal(hash(unpacked[name]), hash(data));
  for (const name of [
    "index.html",
    ...Object.keys(unpacked).filter((k) => k.startsWith("thumbs/")),
  ]) {
    if (name === "index.html") fs.mkdirSync(join(tmp, "thumbs"));
    fs.writeFileSync(join(tmp, name), unpacked[name]);
  }
  const url = pathToFileURL(join(tmp, "index.html")).href;
  await p.setViewportSize({ width: 1350, height: 860 });
  await p.goto(url);
  await p.waitForSelector("article img");
  assert.equal(await p.locator("article").count(), 100);
  await p.screenshot({ path: "evidence/cue-gallery.jpg", quality: 86 });
  await p.locator("#world").selectOption("boreal");
  await p.locator("#section").selectOption("42");
  const final = await p.locator("article a").last().getAttribute("href");
  assert.equal(final, "boreal/100/section-42.html");
  fs.mkdirSync(join(tmp, "boreal/100"), { recursive: true });
  for (const name of [final, "boreal/100/index.html"])
    fs.writeFileSync(join(tmp, name), unpacked[name]);
  await p.locator("article a").last().click();
  await p.waitForSelector('.booth[data-cue="100"][data-scene="42"]');
  await p.getByRole("link", { name: /Full journey/ }).click();
  await p.waitForSelector('.booth[data-cue="100"][data-scene="42"] [aria-label="Previous"]');
  assert.deepEqual(errors, []);
  fs.writeFileSync("evidence/cue-gallery.zip", bytes);
  save("cue-gallery", {
    method:
      "One example per cue and collection in both offline volumes. Each ZIP member read back and hashed. All 100 cues played offline with the same title. Hashes are of the artwork and animated title at 41% and 63.5%, cropped above the scene and style names.",
    sha256: hash(bytes),
    journeys: samples.length,
    chapters: samples.reduce((n, s) => n + s.size, 0),
    members: Object.keys(files).length,
    worlds,
    frames,
    samples,
    errors,
  });
  console.log(bytes.length, Object.keys(files).length);
} finally {
  await browser.close();
  fs.rmSync(tmp, { recursive: true, force: true });
}
