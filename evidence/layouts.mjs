import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--enable-unsafe-swiftshader"],
});
const slugs = [
  "",
  "sector",
  "pelagic",
  "north",
  "offset",
  "vesper",
  "flux",
  "pace",
  "kiri",
  "dune",
  "rivet",
  "breakers",
  "clay",
  "loom",
  "leaf",
  "grove",
  "orbitals",
  "plume",
  "kinetic",
  "matter",
  "tint",
  "petal",
  "trace",
  "signal",
  "gridline",
  "metro",
  "parcel",
  "tempo",
  "desk",
  "courts",
  "garden",
  "pressroom",
];
const results = [],
  errors = [];
async function run(width, height) {
  const p = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce" });
  p.setDefaultTimeout(5500);
  let slug = "";
  p.on("console", (m) => {
    if (m.type() === "error") errors.push([width, slug, m.text().slice(0, 100)]);
  });
  p.on("pageerror", (e) => errors.push([width, slug, e.message]));
  for (let j = 0; j < slugs.length; j++) {
    slug = slugs[j];
    const count = j < 8 ? 5 : 9;
    try {
      await p.goto("http://127.0.0.1:4480/" + (slug ? slug + "/" : ""));
      await p.waitForSelector("main.quiet");
      await p.evaluate(() => document.fonts.ready);
      if (j >= 16 && j < 24) await p.waitForSelector("button.turn");
      if ((j >= 16 && j < 24) || j === 6) await p.waitForTimeout(480);
      for (let i = 0; i < count; i++) {
        if (i) await p.keyboard.press("ArrowDown");
        await p.waitForFunction((n) => document.querySelectorAll(".panel")[n]?.inert === false, i);
        const values = await p.evaluate(() => {
          const active = document.querySelector(".panel:not([inert])");
          const nodes = [
            ...active.querySelectorAll("button,h1,h2,input,p,a,strong"),
            ...document.querySelectorAll("header button,footer button, footer a"),
          ];
          const out = [],
            small = [],
            over = [];
          for (const x of nodes) {
            const b = x.getBoundingClientRect();
            if (!b.width || !b.height) continue;
            if (
              b.left < -0.5 ||
              b.right > innerWidth + 0.5 ||
              b.top < -0.5 ||
              b.bottom > innerHeight + 0.5
            )
              out.push(x.textContent.slice(0, 18));
            if (x.matches("button,a,input") && (b.width < 43.9 || b.height < 43.9))
              small.push(x.textContent.slice(0, 12));
            if (
              x.closest(".word,.copy,.bill") &&
              b.top < document.querySelector("header").offsetHeight - 4
            )
              over.push(x.textContent.slice(0, 10) + " header");
            if (
              x.closest(".word,.copy,.bill") &&
              b.bottom > innerHeight - document.querySelector("footer").offsetHeight + 4
            )
              over.push(x.textContent.slice(0, 10) + " footer");
          }
          const board = document.querySelector(".visual,.labsite .art");
          const word = active.querySelector(".word,.copy");
          if (
            word &&
            board &&
            innerWidth < 760 &&
            word.getBoundingClientRect().top <
              board.getBoundingClientRect().bottom + (board.matches(".art") ? 32 : 0)
          )
            over.push("art");
          return [
            document.documentElement.scrollWidth - innerWidth,
            out,
            small,
            over,
            active.getAttribute("aria-label"),
          ];
        });
        results.push([width, slug, i, ...values]);
        if (values[0] || values[1].length || values[2].length || values[3].length)
          console.log(width, slug, i, values);
      }
    } catch (e) {
      errors.push([width, slug, e.message.slice(0, 130)]);
      console.log(errors.at(-1));
    }
  }
  await p.close();
}
try {
  await Promise.all([run(390, 844), run(768, 1024), run(1440, 900)]);
} finally {
  await browser.close();
}
const layouts = [390, 768, 1440].map((width, i) => {
  const subset = results.filter((r) => r[0] === width);
  return {
    width,
    height: [844, 1024, 900][i],
    sites: new Set(subset.map((r) => r[1])).size,
    chapters: subset.length,
    maxOverflow: Math.max(...subset.map((r) => r[3])),
    outsideViewport: subset.flatMap((r) => r[4]),
    undersized: subset.flatMap((r) => r[5]),
    collisions: subset.flatMap((r) => r[6]),
  };
});
console.log(layouts, errors);
fs.writeFileSync(
  "evidence/layouts.json",
  JSON.stringify({ browser: browser.version(), layouts, errors }, null, 2) + "\n",
);
assert.equal(errors.length, 0);
for (const row of layouts) {
  assert.equal(row.sites, 32);
  assert.equal(row.chapters, 256);
  assert.equal(row.maxOverflow, 0);
  assert.equal(row.outsideViewport.length + row.undersized.length + row.collisions.length, 0);
}
