import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import fs from "node:fs";
const dev = process.argv.includes("--dev");
import { registerHooks } from "node:module";
const hooks = registerHooks({
  resolve(key, context, next) {
    return next(key.startsWith(".") && !key.endsWith(".ts") ? key + ".ts" : key, context);
  },
});
const { source, banks } = await import("../src/lib/sections.ts");
hooks.deregister();
const wild = process.argv.includes("--wildlight"),
  gem = wild || process.argv.includes("--vitrine");
const race = gem || process.argv.includes("--overdrive");
const town = race || process.argv.includes("--cutaway");
const night = town || process.argv.includes("--nocturne");
const playbill = night || process.argv.includes("--playbill");
const after = playbill || process.argv.includes("--afterlight");
const motif = process.argv.includes("--motif");
const shared = process.argv.includes("--shared");
const browser = await chromium.launch({ channel: "chrome" });
async function check(bank) {
  const book = source(
    banks.findIndex((b) => b.key === bank),
    0,
  );
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
    reducedMotion: "no-preference",
  });
  const errors = [],
    steps = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(
    (dev ? "http://127.0.0.1:4494" : "http://127.0.0.1:4480") +
      (after || motif || shared ? book.url : "/florica/lisa/"),
  );
  await page.waitForFunction(() => document.querySelector("canvas")?.width > 300);
  await page.evaluate(() => document.fonts.ready);
  const count = await page.locator("select[aria-label=Chapter] option").count();
  assert.equal(count, book.labels.length);
  for (const direction of [1, -1]) {
    for (let i = 1; i < count; i++) {
      const dest = direction === 1 ? i : count - 1 - i,
        from = dest - direction;
      const start = Date.now();
      await page.keyboard.press(direction === 1 ? "PageDown" : "PageUp");
      await page.waitForFunction(
        ([from, dest]) => {
          const sections = [...document.querySelectorAll("main[data-active] > section")];
          return (
            sections.length === 2 &&
            [from, dest].every((k) =>
              sections.some(
                (s) => Number(s.dataset.scene) === k && s.querySelector("canvas").width > 300,
              ),
            )
          );
        },
        [from, dest],
        { timeout: 9000 },
      );
      await page.waitForFunction(
        (dest) => {
          const sections = document.querySelectorAll("main[data-active] > section");
          return (
            sections.length === 1 &&
            !sections[0].inert &&
            Number(sections[0].dataset.scene) === dest &&
            Number(document.querySelector("select[aria-label=Chapter]").value) === dest
          );
        },
        dest,
        { timeout: 9000 },
      );
      const elapsed = Date.now() - start;
      const label = await page.locator("main > section").getAttribute("aria-label");
      assert.ok(elapsed > 800);
      assert.equal(label, book.labels[dest]);
      steps.push({ from: from + 1, to: dest + 1, label, elapsed });
      if (i % 5 === 0) console.log(steps.length, "transitions", label);
    }
  }
  assert.equal(steps.length, (count - 1) * 2);
  assert.equal(new Set(steps.map((s) => s.label)).size, count);
  assert.deepEqual(errors, []);
  const times = steps.map((s) => s.elapsed).sort((a, b) => a - b);
  const report = {
    bank,
    browser: browser.version(),
    method:
      "Desktop Chrome at 1280 × 800 with normal motion. Use PageDown and PageUp through all sections. Observe both canvases at every boundary and wait for the matching single active section and chapter selector. Elapsed milliseconds include browser automation overhead.",
    min: times[0],
    median: (times[count - 2] + times[count - 1]) / 2,
    max: times.at(-1),
    steps,
    errors,
  };
  console.log(report.min, report.median, report.max);
  await page.close();
  return report;
}
try {
  if (after) {
    const report = await Promise.all(
      (wild
        ? ["fells", "skerry", "erg", "taiga", "cinderfall", "boreal"]
        : gem
          ? ["brio", "halo", "strand", "dial", "plume", "fold"]
          : race
            ? ["apex", "spray", "vector", "bolt", "frost", "burn"]
            : town
              ? ["cove", "pines", "depot", "stack", "quay", "rotor"]
              : night
                ? ["medusa", "echo", "helix", "veil", "corolla", "orrery"]
                : playbill
                  ? ["loop", "quire", "rally", "forma", "spoke", "pivot"]
                  : ["meridian", "shoal", "alpine", "timber", "metro", "zenith"]
      ).map(check),
    );
    if (!dev)
      fs.writeFileSync(
        playbill
          ? night
            ? town
              ? race
                ? gem
                  ? wild
                    ? "evidence/wildlight-scroll.json"
                    : "evidence/vitrine-scroll.json"
                  : "evidence/overdrive-scroll.json"
                : "evidence/cutaway-scroll.json"
              : "evidence/nocturne-scroll.json"
            : "evidence/playbill-scroll.json"
          : "evidence/afterlight-scroll.json",
        JSON.stringify(report, null, 2) + "\n",
      );
  } else if (motif) {
    const report = await Promise.all(
      ["calibre", "argile", "lumen", "trame", "strata", "flux"].map(check),
    );
    if (!dev)
      fs.writeFileSync("evidence/motif-scroll.json", JSON.stringify(report, null, 2) + "\n");
  } else if (shared) {
    const earlier = await Promise.all(["pleat", "line", "prism", "hadal", "sidera"].map(check));
    if (!dev)
      fs.writeFileSync("evidence/sections-scroll.json", JSON.stringify(earlier, null, 2) + "\n");
  } else {
    const report = await check("florica");
    if (!dev)
      fs.writeFileSync("evidence/florica-scroll.json", JSON.stringify(report, null, 2) + "\n");
  }
} finally {
  await browser.close();
}
