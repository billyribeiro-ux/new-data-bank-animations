import { chromium } from "playwright-core";
import { sites } from "../../../src/lib/atlas50/book.ts";
import { writeFileSync } from "node:fs";
const browser = await chromium.launch({ channel: "chrome" });
const base = process.env.BASE || "http://127.0.0.1:4524/atlas50/";
const errors = [],
  rows = [];
async function worker(offset) {
  const p = await browser.newPage();
  p.setDefaultTimeout(8000);
  p.on("pageerror", (e) => errors.push([p.url(), String(e)]));
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push([p.url(), r.url()]);
  });
  for (let j = offset; j < sites.length; j += 4) {
    const s = sites[j],
      row = { id: s.id, name: s.name };
    for (const [width, height] of [
      [1280, 800],
      [390, 844],
    ]) {
      await p.setViewportSize({ width, height });
      await p.goto(base + s.slug + "/");
      await p.waitForSelector("[data-ready]");
      await p.evaluate(() => document.fonts.ready);
      row[width] = await p.evaluate(async () => {
        const wait = () =>
          new Promise((resolve) =>
            requestAnimationFrame(() =>
              requestAnimationFrame(() => requestAnimationFrame(resolve)),
            ),
          );
        const sections = [...document.querySelectorAll("section")];
        const result = {
          screens: +(document.body.scrollHeight / innerHeight).toFixed(2),
          sections: sections.length,
          images: performance.getEntriesByType("resource").filter((e) => e.name.endsWith(".webp"))
            .length,
          controls: document.querySelectorAll("input[type=range]").length,
          indexLinks: document.querySelectorAll("dialog a").length,
          back: document.querySelector("header a").innerText,
          miss: [],
          clip: [],
          covered: [],
          empty: [],
          blankTransition: [],
          blocked: [],
        };
        const relay = !!document.querySelector(".relay");
        for (const [i, el] of sections.entries()) {
          const n = i + 1,
            y = el.getBoundingClientRect().top + scrollY;
          window.scrollTo(0, y);
          await wait();
          const stage = relay ? document : el;
          const r = (sel) => stage.querySelector(sel).getBoundingClientRect();
          if (
            !document
              .querySelector("header button")
              .textContent.includes(String(n).padStart(2, "0") + " /")
          )
            result.miss.push(n);
          const heading = stage.querySelector("h1,h2"),
            range = document.createRange();
          range.selectNodeContents(heading);
          const boxes = [...range.getClientRects()];
          if (
            boxes.some(
              (b) =>
                b.left < -2 ||
                b.right > innerWidth + 2 ||
                b.bottom > innerHeight + 2 ||
                b.top < document.querySelector("header").getBoundingClientRect().bottom - 2,
            )
          )
            result.clip.push(n);
          if (!relay) {
            const a = r(".art");
            if (innerWidth < innerHeight && a.bottom > r(".copy").top + 2) result.covered.push(n);
            const c = el.querySelector("canvas");
            if (!c.width || !c.getContext("2d").getImageData(360, 360, 1, 1).data[3])
              result.empty.push(n);
            if (el.querySelector("input")) {
              const b = r("input");
              if (
                document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2) !==
                el.querySelector("input")
              )
                result.blocked.push(n);
            }
          }
          if (i < 19) {
            window.scrollTo(0, y + el.offsetHeight - innerHeight * 0.5);
            await wait();
            if (!document.elementFromPoint(innerWidth * 0.5, innerHeight * 0.5)?.closest(".stage"))
              result.blankTransition.push(n);
          }
        }
        window.scrollTo(0, document.body.scrollHeight);
        await wait();
        result.footer = !!document
          .elementFromPoint(innerWidth * 0.5, innerHeight * 0.93)
          ?.closest("footer");
        return result;
      });
    }
    rows.push(row);
    console.log(row.id);
  }
}
try {
  await Promise.all([0, 1, 2, 3].map(worker));
  writeFileSync(
    new URL("walk.json", import.meta.url),
    JSON.stringify(
      { browser: browser.version(), errors, rows: rows.sort((a, b) => a.id - b.id) },
      null,
      2,
    ) + "\n",
  );
} finally {
  await browser.close();
}
