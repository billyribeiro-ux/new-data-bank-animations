import { chromium } from "playwright-core";
import { unzipSync } from "fflate";
import { address, sites, images, digest, save } from "./dispatch-common.mjs";
import assert from "node:assert/strict";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import os from "node:os";
import fs from "node:fs";
const data = fs.readFileSync(process.argv[2] || "build/offline/dispatch.zip");
const files = unzipSync(data);
const temp = fs.mkdtempSync(join(os.tmpdir(), "dispatch-qa-"));
const browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({
  offline: true,
  reducedMotion: "reduce",
  viewport: { width: 1300, height: 805 },
});
const errors = [],
  checks = [],
  overflow = [],
  roles = new Set();
context.on("weberror", (e) => errors.push(e.error().message));
context.on("request", (r) => {
  if (/^https?:/.test(r.url())) errors.push(r.url());
});
try {
  assert.equal(Object.keys(files).length, sites.length * 25 + images.length + 3);
  for (const path of images)
    assert.equal(digest(files[path.slice(1)]), digest(fs.readFileSync("static" + path)));
  for (const s of sites)
    for (let i = -1; i < 24; i++) {
      const k = address(s, i).slice(1) + "index.html";
      const html = new TextDecoder().decode(files[k]);
      assert(html.includes('data-id="' + s.id + '" data-section="' + i + '"'), k);
    }
  for (const [path, bytes] of Object.entries(files)) {
    assert(!path.includes("..") && !path.startsWith("/"));
    const file = join(temp, path);
    fs.mkdirSync(join(file, ".."), { recursive: true });
    fs.writeFileSync(file, bytes, { flag: "wx" });
  }
  let next = 0;
  const worker = async () => {
    const p = await context.newPage();
    p.setDefaultTimeout(12000);
    for (;;) {
      const s = sites[next++];
      if (!s) break;
      const width = (s.field.index + s.m + s.j) % 2 === 0 ? 1300 : 390;
      await p.setViewportSize({ width, height: width === 390 ? 844 : 805 });
      await p.goto(pathToFileURL(join(temp, address(s).slice(1), "index.html")).href);
      await p.waitForSelector('.book[data-ready="true"]', { state: "attached" });
      const check = await p.evaluate(async () => {
        await document.fonts.ready;
        const host = document.querySelector(".book");
        const buttons = [...document.querySelectorAll(".ticks button")];
        const entries = [],
          issues = [];
        for (const [index, button] of buttons.entries()) {
          if (index) button.click();
          await Promise.resolve();
          await Promise.resolve();
          const part = document.querySelector(".sheet"),
            item = part.querySelector(".screen");
          if (!item || !item.textContent.trim()) throw Error("No section content");
          const h = part.querySelector("h1");
          if (h && index === 0)
            await Promise.all([...item.querySelectorAll("img")].map((im) => im.decode()));
          if (h && h.scrollWidth > h.clientWidth + 3)
            issues.push([index, h.scrollWidth - h.clientWidth]);
          entries.push([part.dataset.kind, Number(host.dataset.part), button.id]);
        }
        return { slug: host.dataset.site, entries, issues };
      });
      assert.equal(check.slug, s.slug);
      assert.equal(check.entries.length, 24);
      for (const [i, row] of check.entries.entries()) {
        assert.deepEqual(row, [
          s.chapters[i].type,
          i + 1,
          "chapter-" + String(i + 1).padStart(2, "0"),
        ]);
        roles.add(row[0]);
      }
      if (check.issues.length) overflow.push([s.slug, width, check.issues]);
      checks.push(s.slug);
      if (checks.length % 150 === 0) console.log(checks.length);
    }
    await p.close();
  };
  await Promise.all(Array.from({ length: 4 }, worker));
  assert.equal(new Set(checks).size, sites.length);
  assert.deepEqual(errors, []);
  const report = {
    method:
      "Verify the data ID and chapter index of every exported page and hash every local image against static. In offline Chrome load all 1,800 home pages at alternating phone and desktop widths. Move through every chapter via the navigation handler with reduced motion, verify nonempty scene content, anchors and section roles. This tests navigation separately from animation timing.",
    sites: checks.length,
    sections: checks.length * 24,
    roles: [...roles].sort(),
    bytes: data.length,
    sha256: digest(data),
    assets: images.length,
    archiveFiles: Object.keys(files).length,
    headingOverflow: overflow.sort(),
    errors,
  };
  save("full", report);
  console.log(checks.length, roles.size, overflow.length, report.sha256);
} finally {
  await browser.close();
  fs.rmSync(temp, { force: true, recursive: true });
}
