import { read, save, two, hash } from "./relay-common.mjs";
import { open, resolvePosition } from "./relay-extract.mjs";
import { chromium } from "playwright-core";
import { unzipSync } from "fflate";
import { pathToFileURL } from "node:url";
import fs from "node:fs";
import os from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
const errors = [],
  tested = [],
  standalone = [];
const temp = fs.mkdtempSync(join(os.tmpdir(), "relay-"));
try {
  const context = await browser.newContext({
    offline: true,
    reducedMotion: "reduce",
    viewport: { width: 720, height: 466 },
  });
  const p = await context.newPage();
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("request", (r) => {
    if (r.url().startsWith("http")) errors.push(r.url());
  });
  const visit = async (path, take, scene) => {
    await p.goto(pathToFileURL(path).href);
    await p.waitForSelector(
      '.booth[data-take="' + take + '"][data-scene="' + scene + '"] canvas[data-index]',
      {
        timeout: 4000,
      },
    );
    assert.equal(await p.locator("canvas[data-index]").count(), 1);
    const pixels = await p.locator("canvas[data-index]").evaluate((el) => {
      const ctx = el.getContext("2d"),
        w = el.width,
        h = el.height;
      return new Set(
        Array.from({ length: 18 }, (_, i) =>
          ctx.getImageData(w / 2, (h * i) / 18, 1, 1).data.join(","),
        ),
      ).size;
    });
    assert(pixels > 1, path + " has a blank canvas");
  };
  for (const sample of read("relay-positions").samples) {
    const zip = fs.readFileSync(sample.name),
      files = unzipSync(zip),
      dir = join(temp, String(sample.n));
    fs.mkdirSync(dir);
    const expected = open(sample.n);
    assert.equal(Object.keys(files).length, sample.sections + 2);
    for (const [name, data] of Object.entries(files)) {
      assert.equal(hash(data), hash(expected.files[name]));
      fs.writeFileSync(join(dir, name), data);
    }
    await visit(join(dir, "index.html"), sample.take, 1);
    await p.locator('[aria-label="Next"]').click();
    assert.equal(await p.locator(".booth").getAttribute("data-scene"), "2");
    for (let i = 1; i <= sample.sections; i++)
      await visit(join(dir, "section-" + two(i) + ".html"), sample.take, i);
    tested.push({ ...sample, sha256: hash(zip) });
    console.log(sample.name, sample.sections);
  }
  for (const position of [1, 93312000000, 93312000001, 95731200000]) {
    const [n, s] = resolvePosition(position),
      doc = open(n, s);
    const path = join(temp, position + ".html");
    fs.writeFileSync(path, Object.values(doc.files)[0]);
    await visit(path, doc.take, s);
    standalone.push({ position, n, s, take: doc.take });
  }
  assert.deepEqual(errors, []);
  save("relay-offline", {
    method:
      "Chrome in offline mode with reduced motion. Unzip each sample, compare every member, check one canvas with visible colour variation per page and advance each full journey. Also open four single files with inline players.",
    tested,
    standalone,
    errors,
  });
} finally {
  await browser.close();
  fs.rmSync(temp, { recursive: true, force: true });
}
