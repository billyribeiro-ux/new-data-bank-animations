import { chromium } from "playwright-core";
import { edition, path } from "../src/lib/meridian/catalog.ts";
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const host = process.env.MERIDIAN_ROOT ?? "http://127.0.0.1:4512";
const b = await chromium.launch({ channel: "chrome" });
const errors = [],
  issues = [],
  rows = [];
try {
  const p = await b.newPage({ reducedMotion: "reduce" });
  p.on("pageerror", (e) => errors.push(e.message.slice(0, 120)));
  p.setDefaultTimeout(7000);
  for (let j = 0; j < 60; j++) {
    const s = edition(j * 2000 + ((j * 381 + 10) % 2000));
    const width = [390, 1280, 360, 1440][j % 4];
    await p.setViewportSize({ width, height: width < 500 ? 810 : 850 });
    await p.goto(host + path(s));
    await p.locator('[data-ready="true"]').waitFor();
    await p.evaluate(() => document.fonts.ready);
    const result = await p.evaluate(async (chapters) => {
      const issues = [];
      let controls = 0;
      const root = document.querySelector(".ov-story");
      const step = () => new Promise((r) => requestAnimationFrame(r));
      await step();
      for (const c of chapters) {
        if (c.index > 0) {
          document.body.dispatchEvent(
            new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }),
          );
          await step();
        }
        if (root.dataset.key !== c.key)
          throw Error(location.href + " expected " + c.key + " got " + root.dataset.key);
        if (!document.querySelector(".ov-body").innerText.trim()) throw Error("empty chapter");
        for (const el of document.querySelectorAll(
          "header,nav,.sf-scroll,.ov-bottom,footer,.ov-row,.ov-head h1",
        )) {
          if (el.scrollWidth - el.clientWidth > 4)
            issues.push([c.index, el.tagName, el.className, el.scrollWidth - el.clientWidth]);
          if (
            el.tagName === "H1" &&
            (el.getBoundingClientRect().left < -3 ||
              el.getBoundingClientRect().right > innerWidth + 3)
          )
            issues.push([c.index, "title clipped"]);
        }
        if (c.key.startsWith("lab-")) {
          const svg = document.querySelector(".md-art");
          const before = svg.innerHTML;
          const r = document.querySelector(".sf-scroll input");
          if (r) {
            r.value = "82";
            r.dispatchEvent(new Event("input", { bubbles: true }));
          } else document.querySelector(".sf-scroll .ov-row button").click();
          await step();
          if (svg.innerHTML === before) throw Error(c.key + " unchanged");
          controls++;
        }
        if (c.effect >= 0 || c.key === "party") {
          const input = document.querySelector(".sf-scroll input");
          const number = c.effect >= 0 ? 94 : 5;
          input.value = String(number);
          input.dispatchEvent(new Event("input", { bubbles: true }));
          await Promise.resolve();
          if (!document.querySelector(".sf-scroll").innerText.includes(String(number)))
            throw Error(c.key);
          controls++;
        }
        if (c.key === "list" || c.key === "pass") {
          const btn = document.querySelectorAll(".ov-option")[1];
          btn.click();
          await Promise.resolve();
          if (btn.getAttribute("aria-pressed") !== (c.key === "pass" ? "true" : "false"))
            throw Error("toggle");
          controls++;
        }
        if (c.key === "end" && !document.querySelector("footer a")) throw Error("footer");
      }
      return { issues, controls };
    }, s.chapters);
    assert.equal(result.controls, 33);
    if (result.issues.length) console.log(s.slug, result.issues.slice(0, 4));
    issues.push(...result.issues.map((x) => [s.slug, ...x]));
    rows.push({ slug: s.slug, width, controls: result.controls, chapters: s.chapters.length });
    if (j % 10 === 0) console.log("tested", j);
  }
  console.log("issues", issues.length, errors.slice(0, 3));
  assert.deepEqual(errors, []);
  assert.equal(issues.length, 0);
  writeFileSync(
    "evidence/meridian-walk.json",
    JSON.stringify(
      {
        method:
          "Chrome reduced motion. One edition per theme, alternating desktop and phone widths. Dispatch ArrowDown events, check chapter keys and horizontal widths, change all eighteen SVG studies, twelve artwork controls, route selection, visitor count and pass.",
        sites: rows.length,
        chapters: rows.reduce((n, r) => n + r.chapters, 0),
        controls: rows.reduce((n, r) => n + r.controls, 0),
        errors,
        issues,
        rows,
      },
      null,
      2,
    ) + "\n",
  );
} finally {
  await b.close();
}
