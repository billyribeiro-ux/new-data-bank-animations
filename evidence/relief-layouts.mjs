import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import fs from "node:fs";
const stage = process.argv.includes("--prerendered");
const root = stage ? ".svelte-kit/output/prerendered/pages/relief" : "build/relief";
const assets = stage
  ? ".svelte-kit/output/client/_app/immutable/assets/"
  : "build/_app/immutable/assets/";
const ids = fs
  .readdirSync(root)
  .filter((x) => /^\d{6}-/.test(x))
  .sort();
assert.equal(ids.length, 180000);
const source = (slug) => fs.readFileSync(root + "/" + slug + "/index.html", "utf8");
const names = new Set();
for (const [i, id] of ids.entries()) {
  const html = source(id);
  assert.equal(Number(id.slice(0, 6)), i + 1);
  assert.ok(html.includes('data-guide="' + id + '"'));
  assert.equal((html.match(/data-scene="/g) || []).length, 13);
  names.add(html.match(/<title>(.+?)<\/title>/)[1]);
}
assert.equal(names.size, 180000);
console.log(names.size, "routes verified");
const b = await chromium.launch({ channel: "chrome", headless: true });
const css = Array.from(
  source(ids[0]).matchAll(/<link href="[^"]*\/assets\/([\w.-]+\.css)" rel="stylesheet">/g),
  (m) => fs.readFileSync(assets + m[1], "utf8"),
)
  .join("\n")
  .replace(
    /url\(["']?(?:[^)"']*\/)?([\w.-]+\.woff2?)["']?\)/g,
    (_, file) =>
      "url(data:font/woff2;base64," + fs.readFileSync(assets + file).toString("base64") + ")",
  );
assert.ok(css.includes(".expedition") && css.includes("@font-face"));
async function sample(width, height, part) {
  const p = await b.newPage({ viewport: { width, height }, reducedMotion: "reduce" });
  await p.addStyleTag({ content: css });
  await p.evaluate(async () => {
    document.body.replaceChildren();
    const style = document.createElement("style");
    style.textContent =
      ".expedition section{--offset:0!important;visibility:visible!important;opacity:1!important}";
    document.head.appendChild(style);
    await Promise.all(Array.from(document.fonts, (f) => f.load()));
  });
  let checked = 0,
    issues = 0,
    examples = [],
    overflow = 0;
  const rows = ids.filter((_, i) => Math.floor(i / 900) % 5 === part);
  for (let i = 0; i < rows.length; i += 32) {
    if (i % 9600 === 0 && width === 390 && part === 0) console.log("Batches started at", i);
    const html = rows
      .slice(i, i + 32)
      .map((id) => source(id).match(/<main class="expedition"[\s\S]*?<\/main>/)[0])
      .join("");
    const res = await p.evaluate((markup) => {
      document.body.innerHTML = markup;
      const bad = [];
      const words = document.querySelectorAll(".field");
      for (const el of words) {
        const r = el.getBoundingClientRect(),
          dh = el.scrollHeight - el.clientHeight,
          dw = el.scrollWidth - el.clientWidth;
        if (r.top < 0 || r.bottom > innerHeight + 1 || dh > 1 || dw > 1)
          bad.push([el.closest("main").dataset.guide, el.parentElement.dataset.scene, dh, dw]);
      }
      for (const el of document.querySelectorAll("a,input,button,select,textarea")) {
        if (el.getClientRects().length && (el.offsetHeight < 44 || el.offsetWidth < 44))
          bad.push([el.outerHTML.slice(0, 90), el.offsetWidth, el.offsetHeight]);
      }
      return { n: words.length, bad, over: document.documentElement.scrollWidth - innerWidth };
    }, html);
    checked += res.n;
    issues += res.bad.length;
    overflow = Math.max(overflow, res.over);
    if (examples.length < 5) examples.push(...res.bad.slice(0, 5 - examples.length));
  }
  await p.close();
  console.log(width, part, checked, issues, examples[0]);
  return { checked, issues, examples, overflow };
}
try {
  const views = await Promise.all(
    [
      [390, 844],
      [768, 1024],
      [1440, 900],
    ].map(async ([width, height]) => {
      const parts = await Promise.all([0, 1, 2, 3, 4].map((i) => sample(width, height, i)));
      return {
        width,
        height,
        checked: parts.reduce((n, r) => n + r.checked, 0),
        issues: parts.reduce((n, r) => n + r.issues, 0),
        examples: parts.flatMap((r) => r.examples),
        overflow: Math.max(...parts.map((r) => r.overflow)),
      };
    }),
  );
  fs.writeFileSync(
    "evidence/relief-layouts.json",
    JSON.stringify(
      {
        method:
          "All production HTML pages in Chrome with production CSS and offsets neutralized. Static resting layouts only.",
        browser: b.version(),
        routes: ids.length,
        titles: names.size,
        views,
      },
      null,
      2,
    ) + "\n",
  );
  for (const r of views) {
    assert.equal(r.checked, 2340000);
    assert.equal(r.issues + r.overflow, 0);
  }
} finally {
  await b.close();
}
