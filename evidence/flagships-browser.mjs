import { chromium } from "playwright-core";
import { sites, address, cost, initial } from "../src/lib/flagships/catalog.ts";
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const root = process.env.FLAGSHIP_ROOT ?? "http://127.0.0.1:4510";
const alternate = process.env.FLAGSHIP_ALTERNATE === "1";
const b = await chromium.launch();
const rows = [],
  errors = [],
  issues = [];
try {
  const p = await b.newPage({ reducedMotion: "reduce" });
  p.setDefaultTimeout(5000);
  p.on("pageerror", (e) => errors.push(e.message.slice(0, 160)));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 130));
  });
  await p.addInitScript(() =>
    Object.defineProperty(window, "WebGL2RenderingContext", { value: undefined }),
  );
  for (const s of sites) {
    const phone = (s.id + Number(alternate)) % 2;
    await p.setViewportSize(phone ? { width: 390, height: 844 } : { width: 1360, height: 810 });
    await p.goto(root + address(s));
    await p.locator('.sf[data-ready="true"]').waitFor();
    await p.evaluate(() => document.fonts.ready);
    const result = await p.evaluate(
      async ({ keys, expected }) => {
        const issues = [];
        let checks = 0;
        const turn = async () => {
          document.body.dispatchEvent(
            new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }),
          );
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        };
        const click = async (el) => {
          if (!el) throw Error(location.href + " missing button");
          el.click();
          await Promise.resolve();
        };
        for (const [i, key] of keys.entries()) {
          if (i) await turn();
          const live = document.querySelector(".sf-stage");
          if (live.dataset.key !== key || !live.innerText.trim())
            throw Error(location.href + " " + key + " got " + live.dataset.key);
          for (const el of document.querySelectorAll(
            ".sf-scroll,.sf header,.sf nav,.sf-scroll h2,.sf-tools,.sf-start,.sf-range",
          )) {
            if (el.clientWidth && el.scrollWidth - el.clientWidth > 4)
              issues.push([i, key, el.className || el.nodeName, el.scrollWidth - el.clientWidth]);
          }
          if (key === "c") {
            const r = live.querySelector("input");
            r.value = "88";
            r.dispatchEvent(new Event("input", { bubbles: true }));
            await Promise.resolve();
            if (!live.innerText.includes("88")) throw Error("range");
            checks++;
          }
          if (key === "g") {
            await click(live.querySelectorAll(".sf-swatches button")[1]);
            checks++;
          }
          if (key === "i") {
            await click(live.querySelectorAll("button")[1]);
            checks++;
          }
          if (key === "o") {
            await click(live.querySelectorAll("button")[2]);
            checks++;
          }
          if (key === "p") {
            const r = live.querySelectorAll("input")[1];
            r.value = "3";
            r.dispatchEvent(new Event("input", { bubbles: true }));
            checks++;
          }
          if (key === "r") {
            if (!live.innerText.includes(expected))
              throw Error(
                location.href + " estimate expected " + expected + " got " + live.innerText,
              );
            checks++;
          }
          if (key === "s" && !live.querySelector("footer a")) throw Error("footer");
        }
        return { issues, checks };
      },
      {
        keys: s.chapters.map((x) => x.key),
        expected:
          "$" + cost(s, { ...initial(s), offer: 1, tier: 2, count: 3 }).toLocaleString("en-US"),
      },
    );
    assert.equal(result.checks, 6);
    issues.push(...result.issues.map((x) => [s.slug, ...x]));
    if (result.issues.length) console.log(s.slug, result.issues.slice(0, 2));
    rows.push({
      name: s.name,
      width: phone ? 390 : 1360,
      chapters: s.chapters.length,
      controls: result.checks,
    });
    if (s.id % 10 === 0) console.log(s.id, errors.slice(0, 2));
  }
  const report = {
    method:
      "Chromium reduced motion with WebGL unavailable. Check every chapter by dispatching ArrowDown key events, HTML width, setting, palette, package, tier, quantity, estimate and linked footer.",
    sites: rows.length,
    positions: rows.reduce((n, r) => n + r.chapters, 0),
    controls: rows.reduce((n, r) => n + r.controls, 0),
    issues,
    errors,
    rows,
  };
  console.log(report.positions, report.controls, issues.length, errors.slice(0, 4));
  assert.equal(issues.length, 0);
  assert.equal(errors.length, 0);
  writeFileSync(
    alternate ? "evidence/flagships-browser-alt.json" : "evidence/flagships-browser.json",
    JSON.stringify(report, null, 2) + "\n",
  );
} finally {
  await b.close();
}
