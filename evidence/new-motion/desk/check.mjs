import { chromium } from "playwright-core";
import { writeFileSync } from "node:fs";
import { cpus } from "node:os";
const base = process.env.BASE || "http://127.0.0.1:4526";
const browser = await chromium.launch({ channel: "chrome" });
const widths = [
  [1920, 1080],
  [1440, 900],
  [1280, 800],
  [1024, 768],
  [768, 1024],
  [430, 932],
  [390, 844],
  [375, 812],
  [320, 568],
  [844, 390],
];
const logs = [],
  data = { browser: browser.version(), chip: cpus()[0].model, base, results: {}, logs };
const dest = "evidence/new-motion/";
const open = async () => {
  const p = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  p.on("pageerror", (e) => logs.push([p.url(), e.message]));
  p.on("response", (r) => {
    if (r.status() >= 400) logs.push([p.url(), r.status(), r.url()]);
  });
  p.on("console", (e) => {
    if (e.type() === "error") logs.push([p.url(), e.text().slice(0, 240)]);
  });
  p.setDefaultTimeout(6000);
  return p;
};
const enter = async (p, url) => {
  await p.goto(url, { waitUntil: "domcontentloaded" });
  await p.waitForSelector('[data-ready="true"], [data-ready="yes"]', { state: "attached" });
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(
    () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))),
  );
};
try {
  const desk = await open();
  await desk.goto(base + "/motion-desk/");
  await desk.screenshot({ path: dest + "desk/directory.jpg", quality: 86, fullPage: true });
  const jobs = await desk.locator("article").evaluateAll((nodes) =>
    nodes.map((node) => ({
      url: node.querySelector("a").href,
      entries: Array.from(node.querySelectorAll(".links"), (row) =>
        Array.from(row.querySelectorAll("a"), (a) => a.href),
      ),
    })),
  );
  await desk.close();
  for (const { url, entries } of jobs) {
    const stats = (data.results[url] = { inContext: 0, isolated: 0, viewports: [], bad: [] });
    const p = await open();
    await enter(p, url);
    stats.coldBytes = await p.evaluate(() =>
      performance
        .getEntriesByType("resource")
        .reduce(
          (s, e) => s + e.transferSize,
          performance.getEntriesByType("navigation")[0].transferSize,
        ),
    );
    for (const [width, height] of widths) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(65);
      const size = await p.evaluate(() => document.documentElement.scrollWidth);
      if (size > width + 1) stats.bad.push(["overflow", width, size]);
      stats.viewports.push([width, height, size]);
      if (
        [390, 1280].includes(width) &&
        (url.includes("carbon") || url.includes("backstretch-pass"))
      ) {
        const carbon = url.includes("carbon"),
          folder = carbon ? "F063/" : "F013/";
        const ids = carbon
          ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]
          : [1, 2, 3, 4, 5, 6];
        for (const n of ids) {
          await p.evaluate((i) => document.getElementById("s" + i).scrollIntoView(), n);
          await p.waitForTimeout(n === 7 ? 345 : 110);
          await p.screenshot({
            path: "/private/tmp/study-" + (carbon ? "cc" : "pass") + width + "-" + n + ".jpg",
            quality: 83,
          });
          if ((carbon ? [1, 7] : [1, 4]).includes(n))
            await p.screenshot({ path: dest + folder + width + "-" + n + ".jpg", quality: 84 });
        }
        await p.evaluate(() => scrollTo(0, 0));
      }
    }
    await p.setViewportSize({ width: 1280, height: 800 });
    for (const [i, [full, solo]] of entries.entries()) {
      const expected = "s" + (i + 1);
      for (const [mode, src] of [
        ["inContext", full],
        ["isolated", solo],
      ]) {
        try {
          await enter(p, src);
          const state = await p.evaluate((id) => {
            const root = document.querySelector("[data-stop], [data-shot]");
            const el = document.getElementById(id);
            const b = el?.getBoundingClientRect();
            return {
              number: root?.dataset.stop || root?.dataset.shot,
              body: !!document.body.innerText,
              hash: location.hash,
              top: b && Math.round(b.top),
              bottom: b && Math.round(b.bottom),
              count: Array.from(document.querySelectorAll('[id^="s"]')).filter((el) =>
                /^s\d+$/.test(el.id),
              ).length,
              h: innerHeight,
            };
          }, expected);
          const isolated = mode === "isolated";
          const correct =
            state.body &&
            (isolated ? state.count === 1 : state.hash === "#" + expected) &&
            (state.number
              ? Number(state.number) === i + 1
              : state.top < state.h * 0.95 && state.bottom > 0);
          if (correct) stats[mode]++;
          else stats.bad.push([src, state]);
        } catch (e) {
          stats.bad.push([src, e.message.slice(0, 180)]);
        }
      }
    }
    await p.close();
    console.log(url, stats.inContext, stats.isolated, stats.bad.slice(0, 2));
    writeFileSync(dest + "desk/links.json", JSON.stringify(data, null, 2));
  }
} finally {
  await browser.close();
}
if (logs.length || Object.values(data.results).some((s) => s.bad.length)) process.exitCode = 1;
