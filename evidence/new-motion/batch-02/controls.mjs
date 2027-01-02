import { chromium } from "playwright-core";
import { sites } from "../../../src/lib/atlas50/book.ts";
import { writeFileSync } from "node:fs";
const browser = await chromium.launch({ channel: "chrome" });
const base = process.env.BASE || "http://127.0.0.1:4524/atlas50/";
const rows = [];
try {
  await Promise.all(
    [0, 1, 2, 3].map(async (k) => {
      const p = await browser.newPage({
        viewport: { width: 1280, height: 800 },
        reducedMotion: "reduce",
      });
      p.setDefaultTimeout(7000);
      for (let j = 1 + k; j < 50; j += 4) {
        const site = sites[j];
        await p.goto(base + site.slug + "/");
        await p.waitForSelector("[data-ready]");
        const result = await p.evaluate(async () => {
          const wait = () =>
            new Promise((r) =>
              requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r))),
            );
          const sections = [...document.querySelectorAll("section")];
          const values = [];
          for (const el of sections.filter((el) => el.querySelector("input"))) {
            el.scrollIntoView();
            await wait();
            const input = el.querySelector("input"),
              canvas = el.querySelector("canvas");
            const read = () => canvas.getContext("2d").getImageData(0, 0, 720, 720).data;
            async function at(v) {
              input.value = v;
              input.dispatchEvent(new Event("input"));
              await new Promise((resolve) => setTimeout(resolve, 52));
              await wait();
              return read();
            }
            await at("50");
            await at("50");
            await at("50");
            const a = await at("0"),
              m = await at("37"),
              b = await at("100");
            function changed(a, b) {
              let diff = 0;
              for (let i = 0; i < a.length; i += 4)
                if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) diff++;
              return +(diff / 5184).toFixed(3);
            }
            values.push([changed(a, m), changed(a, b)]);
          }
          return { changedPixelsPercent: values, hashAfterScroll: location.hash };
        });
        await p.locator("header button").click();
        await p.locator("dialog a").nth(26).click();
        await p.waitForTimeout(180);
        const index = await p.locator("header button").textContent();
        await p.reload();
        await p.waitForSelector("[data-ready]");
        await p.waitForTimeout(160);
        rows.push({
          id: site.id,
          ...result,
          index14: index.includes("14 /"),
          reload14: (await p.locator("header button").textContent()).includes("14 /"),
        });
      }
    }),
  );
  writeFileSync(
    new URL("controls.json", import.meta.url),
    JSON.stringify(
      rows.sort((a, b) => a.id - b.id),
      null,
      2,
    ) + "\n",
  );
} finally {
  await browser.close();
}
