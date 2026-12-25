import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
const dirs = fs
  .readdirSync("build/atlas", { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();
const titles = new Set();
const sites = dirs.map((slug) => {
  const html = fs.readFileSync("build/atlas/" + slug + "/index.html", "utf8");
  assert.ok(html.includes('data-book="' + slug + '"'));
  const sections = Array.from(html.matchAll(/data-scene="(\d+)"/g), (m) => Number(m[1]));
  assert.deepEqual(
    sections,
    Array.from({ length: 12 }, (_, i) => i),
  );
  titles.add(html.match(/<title>(.*?)<\/title>/)[1]);
  return html.match(/<main class="folio"[\s\S]*?<\/main>/)[0];
});
assert.equal(titles.size, 4000);
assert.equal(dirs.length, titles.size);
const browser = await chromium.launch({ channel: "chrome", headless: true });
async function layout([width, height]) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce" });
  await page.goto("http://127.0.0.1:4480/atlas/" + dirs[0] + "/");
  await page.waitForSelector("canvas[data-ready]");
  // Keep the production stylesheet. Measure the resting layout of every
  // server-rendered scene together, without hydrating or playing the motion.
  await page.evaluate(async () => {
    document.body.replaceChildren();
    const s = document.createElement("style");
    s.textContent = ".folio section{--shift:0!important;visibility:visible!important}";
    document.head.appendChild(s);
    await Promise.all(Array.from(document.fonts, (f) => f.load()));
  });
  let issues = [],
    checked = 0,
    controls = 0,
    over = 0;
  for (let i = 0; i < sites.length; i += 20) {
    const result = await page.evaluate(
      (rows) => {
        document.body.innerHTML = rows.join("");
        const issues = [];
        const scenes = document.querySelectorAll("section");
        for (const scene of scenes) {
          const outer = scene.getBoundingClientRect();
          const content = scene.querySelector(".copy");
          const r = content.getBoundingClientRect();
          if (
            r.top < outer.top - 1 ||
            r.bottom > outer.bottom + 1 ||
            content.scrollWidth > content.clientWidth + 1 ||
            content.scrollHeight > content.clientHeight + 1
          ) {
            issues.push([
              scene.closest("main").dataset.book,
              scene.dataset.scene,
              r.top,
              r.bottom,
              content.scrollWidth - content.clientWidth,
            ]);
          }
        }
        const controls = document.querySelectorAll("a,button,input,select");
        for (const el of controls) {
          if (el.offsetWidth < 44 || el.offsetHeight < 44)
            issues.push([el.outerHTML.slice(0, 120), el.offsetWidth, el.offsetHeight]);
        }
        return {
          issues,
          checked: scenes.length,
          controls: controls.length,
          over: document.documentElement.scrollWidth - innerWidth,
        };
      },
      sites.slice(i, i + 20),
    );
    checked += result.checked;
    controls += result.controls;
    over = Math.max(over, result.over);
    issues.push(...result.issues);
  }
  console.log(width, checked, controls, over, issues.length, issues.slice(0, 3));
  await page.close();
  return {
    width,
    height,
    checked,
    controls,
    over,
    issueCount: issues.length,
    examples: issues.slice(0, 10),
  };
}
try {
  const layouts = await Promise.all(
    [
      [390, 844],
      [768, 1024],
      [1440, 900],
    ].map(layout),
  );
  const report = {
    browser: browser.version(),
    routes: dirs.length,
    distinctTitles: titles.size,
    chapters: dirs.length * 12,
    method:
      "Prerendered HTML and production CSS, 20 pages per batch with section offsets at rest. No client interactions in this test.",
    layouts,
  };
  fs.writeFileSync("evidence/pages.json", JSON.stringify(report, null, 2) + "\n");
  for (const r of layouts) {
    assert.equal(r.checked, 48000);
    assert.equal(r.issueCount + r.over, 0);
  }
} finally {
  await browser.close();
}
