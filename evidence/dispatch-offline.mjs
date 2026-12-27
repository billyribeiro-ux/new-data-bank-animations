import { chromium } from "playwright-core";
import { unzipSync } from "fflate";
import fs from "node:fs";
import os from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { sample } from "./dispatch-export.mjs";
import { address, digest, save } from "./dispatch-common.mjs";
const zip = fs.readFileSync("evidence/dispatch-sampler.zip"),
  files = unzipSync(zip);
const dir = fs.mkdtempSync(join(os.tmpdir(), "dispatch-"));
const b = await chromium.launch({ channel: "chrome" });
const c = await b.newContext({
  offline: true,
  reducedMotion: "reduce",
  viewport: { width: 1080, height: 760 },
});
const errors = [],
  checks = [];
c.on("request", (r) => {
  if (/^https?:/.test(r.url())) errors.push(r.url());
});
c.on("weberror", (e) => errors.push(e.error().message));
try {
  for (const [name, data] of Object.entries(files)) {
    assert(!name.includes("..") && !name.startsWith("/"));
    const item = join(dir, name);
    fs.mkdirSync(join(item, ".."), { recursive: true });
    fs.writeFileSync(item, data, { flag: "wx" });
  }
  const url = (path) => pathToFileURL(join(dir, path)).href;
  const p = await c.newPage();
  await p.goto(url("index.html"));
  assert.equal(await p.locator("article").count(), 30);
  await p.getByRole("searchbox").fill("Hollow Quarterly");
  assert.equal(await p.locator("article:visible").count(), 1);
  await p.locator("article:visible a").first().click();
  await p.waitForSelector('.book[data-ready="true"]', { timeout: 5000 });
  await p.getByRole("button", { name: "Next", exact: true }).click();
  await p.locator(".jump").click();
  await p.waitForSelector('.book[data-solo="true"][data-part="2"]', { timeout: 5000 });
  await p.locator(".jump").click();
  await p.waitForSelector('.book[data-solo="false"][data-part="2"]', { timeout: 5000 });
  await p.locator("header .top").click();
  await p.waitForSelector("article", { timeout: 5000 });
  await p.close();
  for (let i = 0; i < sample.length; i += 3) {
    await Promise.all(
      sample.slice(i, i + 3).map(async (s) => {
        const page = await c.newPage();
        for (let j = -1; j < 24; j++) {
          const name = address(s, j).slice(1) + "index.html";
          await page.goto(url(name));
          await page.waitForSelector('.book[data-ready="true"] .screen', { timeout: 5000 });
          const state = await page.evaluate(async () => {
            const el = document.querySelector(".sheet");
            await Promise.all([...el.querySelectorAll("img")].map((im) => im.decode()));
            return [
              el.dataset.kind,
              el.innerText.length,
              document.querySelector(".book").dataset.site,
              document.querySelector(".book").dataset.solo,
            ];
          });
          assert.equal(state[0], s.chapters[Math.max(0, j)].type, name);
          assert(state[1] > 0, name);
          assert.equal(state[2], s.slug);
          assert.equal(state[3], String(j !== -1));
        }
        checks.push(s.slug);
        await page.close();
      }),
    );
    console.log(checks.length);
  }
  assert.deepEqual(errors, []);
  save("offline", {
    method:
      "Unpack ZIP, search, enter, advance, open a solo page and return. Open every full and standalone page with networking disabled. Verify site, section role, text and decoding of every scene image.",
    archive: digest(zip),
    files: Object.keys(files).length,
    sites: checks.sort(),
    chapters: checks.length * 24,
    errors,
  });
} finally {
  await b.close();
  fs.rmSync(dir, { recursive: true, force: true });
}
