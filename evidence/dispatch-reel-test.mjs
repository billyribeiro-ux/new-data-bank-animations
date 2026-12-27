import { chromium } from "playwright-core";
import { unzipSync } from "fflate";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { join } from "node:path";
import { selection } from "./dispatch-reel.mjs";
import { save } from "./dispatch-common.mjs";
const temp = fs.mkdtempSync(join(os.tmpdir(), "dispatch-reel-"));
const file = join(temp, "reel.zip");
const list = "evidence/dispatch-selection.json";
const rows = JSON.parse(fs.readFileSync(list, "utf8"));
const expected = selection(rows);
assert.throws(() => selection([]));
assert.throws(() => selection([{ url: "https://example.test/dispatch/not-a-site/00/" }]));
const b = await chromium.launch({ channel: "chrome" });
const p = await b.newPage({ offline: true });
const errors = [];
p.on("pageerror", (err) => errors.push(err.message));
p.on("request", (r) => {
  if (r.url().startsWith("http")) errors.push(r.url());
});
p.setDefaultTimeout(6500);
try {
  execFileSync(process.execPath, ["evidence/dispatch-reel.mjs", list, file]);
  for (const [name, bytes] of Object.entries(unzipSync(fs.readFileSync(file)))) {
    assert(!name.startsWith("/") && !name.includes(".."));
    const path = join(temp, name);
    fs.mkdirSync(join(path, ".."), { recursive: true });
    fs.writeFileSync(path, bytes);
  }
  await p.goto(pathToFileURL(join(temp, "reel.html")).href);
  await p
    .frameLocator("iframe")
    .locator('[data-site="hollow-quarterly"][data-ready="true"]')
    .waitFor();
  await p.locator("#next").click();
  await p.waitForFunction(() => document.querySelectorAll("iframe").length === 1);
  await p.frameLocator("iframe").locator('[data-site="atrium-objects"][data-part="2"]').waitFor();
  await p.emulateMedia({ reducedMotion: "reduce" });
  for (const [i, { url }] of rows.entries()) {
    await p.locator("select").selectOption(String(i));
    const [, slug, n] = new URL(url).pathname.match(/dispatch\/(.+)\/(\d+)\//);
    await p
      .locator("iframe")
      .last()
      .contentFrame()
      .locator('[data-site="' + slug + '"][data-part="' + Number(n) + '"][data-ready="true"]')
      .waitFor();
  }
  await p.locator("#back").click();
  await p.locator("iframe").last().contentFrame().locator('[data-site="orris-academy"]').waitFor();
  assert.deepEqual(errors, []);
  save("reel", {
    method:
      "Create a ZIP from the saved JSON example. Open offline in Chrome, test a normal transition, all six positions with reduced motion and a reverse step.",
    sequence: expected.chapters,
    errors,
  });
  console.log(expected.chapters.length, "offline reel positions passed");
} finally {
  await b.close();
  fs.rmSync(temp, { recursive: true, force: true });
}
