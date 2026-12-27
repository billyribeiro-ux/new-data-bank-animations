import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
const wild = process.argv.includes("--wildlight"),
  gem = wild || process.argv.includes("--vitrine"),
  race = gem || process.argv.includes("--overdrive"),
  town = race || process.argv.includes("--cutaway"),
  night = process.argv.includes("--nocturne"),
  bank = wild
    ? "wildlight"
    : gem
      ? "vitrine"
      : race
        ? "overdrive"
        : town
          ? "cutaway"
          : night
            ? "nocturne"
            : "playbill",
  size = wild ? 42 : gem ? 40 : race ? 38 : town ? 36 : night ? 34 : 32,
  dir = "evidence/" + bank + "-sections/";
const files = fs
  .readdirSync(dir, { recursive: true })
  .filter((f) => f.endsWith(".csv"))
  .sort();
assert.equal(files.length, 6 * size);
const browser = await chromium.launch({ channel: "chrome" });
const errors = [];
try {
  async function worker(start) {
    const page = await browser.newPage({
      viewport: { width: 960, height: 600 },
      reducedMotion: "reduce",
    });
    const counts = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(
      "http://127.0.0.1:4480/" +
        bank +
        (wild
          ? "/fells/"
          : gem
            ? "/brio/"
            : race
              ? "/apex/"
              : town
                ? "/cove/"
                : night
                  ? "/medusa/"
                  : "/loop/"),
    );
    await page.waitForSelector("main[data-ready=true]");
    for (let s = start; s < files.length; s += 12) {
      const file = files[s];
      const rows = fs
        .readFileSync(dir + file, "utf8")
        .trim()
        .split("\n")
        .slice(1)
        .map((line) => {
          const [, , edition, section, label, href] = line.slice(1, -1).split('","');
          assert.equal(Number(section), (s % size) + 1);
          return { id: String(BigInt(edition) - 1n), s: s % size, label, href };
        });
      assert.equal(rows.length, 240);
      const count = await page.evaluate(
        async ({ records, bank }) => {
          const tick = () => new Promise((r) => requestAnimationFrame(r));
          const a = document.createElement("a");
          document.body.appendChild(a);
          let seen = 0;
          for (const { href, id, s, label } of records) {
            a.href = href;
            a.click();
            const begin = performance.now();
            while (true) {
              await tick();
              const main = document.querySelector("main[data-" + bank + "]"),
                section = main?.querySelector("section:not([inert])");
              const canvas = section?.querySelector("canvas");
              if (
                location.href === href &&
                main?.dataset[bank] === String(id) &&
                section?.dataset.scene === String(s) &&
                section.getAttribute("aria-label") === label &&
                canvas?.width > 300
              ) {
                if (
                  main.querySelector("nav,footer") ||
                  main.querySelectorAll("section").length !== 1 ||
                  scrollY !== 0
                )
                  throw Error("Isolation failed at " + href);
                if (!canvas.getContext("2d").getImageData(3, 3, 1, 1).data[3])
                  throw Error("Unpainted " + href);
                seen++;
                break;
              }
              if (performance.now() - begin > 12000) throw Error("Missing " + href);
            }
          }
          return seen;
        },
        { records: rows, bank },
      );
      assert.equal(count, 240);
      console.log(file, count);
      counts.push({ file, count });
    }
    await page.close();
    return counts;
  }
  const results = (await Promise.all(Array.from({ length: 12 }, (_, i) => worker(i))))
    .flat()
    .sort((a, b) => a.file.localeCompare(b.file));
  const checked = results.reduce((n, r) => n + r.count, 0);
  assert.equal(checked, files.length * 240);
  assert.deepEqual(errors, []);
  fs.writeFileSync(
    "evidence/" + bank + "-gallery.json",
    JSON.stringify(
      {
        method:
          "Read all gallery section CSVs. Follow each link via internal navigation in Chrome at 960 × 600 with reduced motion. Require the expected URL, edition ID, active section, label, one isolated panel, no player navigation or scroll offset and an opaque canvas sample.",
        browser: browser.version(),
        checked,
        results,
        errors,
      },
      null,
      2,
    ) + "\n",
  );
} finally {
  await browser.close();
}
