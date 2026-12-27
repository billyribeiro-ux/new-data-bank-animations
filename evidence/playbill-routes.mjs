import assert from "node:assert/strict";
import fs from "node:fs";
import { registerHooks } from "node:module";
import { chromium } from "playwright-core";
const hooks = registerHooks({
  resolve(name, context, next) {
    return next(name.startsWith(".") && !name.endsWith(".ts") ? name + ".ts" : name, context);
  },
});
const { editions, address } = await import("../src/lib/catalog.ts");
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
  title = wild
    ? "Wildlight"
    : gem
      ? "Vitrine"
      : race
        ? "Overdrive"
        : town
          ? "Cutaway"
          : night
            ? "Nocturne"
            : "Playbill",
  root = "/" + bank + "/";
const { worlds, edition, link, sample } = await import("../src/lib/" + bank + "/catalog.ts");
hooks.deregister();
const expected = [
  ...editions.map((site) => [address(site), site.name + " — " + site.subject]),
  ...worlds.flatMap(({ r, key, name, works }) => [
    [root + key + "/", name + " — " + title],
    ...works.map((_, d) => [
      link(r, sample(r, d)).split("?")[0],
      edition(r, sample(r, d)).title + " — " + title,
    ]),
  ]),
  ...(town
    ? [
        [
          root + "plans/",
          wild
            ? "Wildlight — Trail finder"
            : gem
              ? "Vitrine — Piece finder"
              : race
                ? "Overdrive — Run finder"
                : "Cutaway — Plan finder",
        ],
      ]
    : []),
  [
    root,
    wild
      ? "Wildlight — Moving landscapes"
      : gem
        ? "Vitrine — Six collections"
        : race
          ? "Overdrive — Six races"
          : town
            ? "Cutaway — Six districts"
            : night
              ? "Nocturne — Six studies"
              : "Playbill — Six events",
  ],
  [root + "lab/", title + " — Motion lab"],
];
const dev = process.argv.includes("--dev");
const base = dev ? "http://127.0.0.1:4494" : "http://127.0.0.1:4480";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ reducedMotion: "reduce" });
  await p.goto(base + root);
  const paths = new Set(expected.map(([path]) => path));
  assert.equal(paths.size, town ? 1649 : 1648);
  const result = await p.evaluate(async (entries) => {
    const errors = [];
    let matched = 0;
    const queue = [...entries];
    async function next() {
      while (queue.length) {
        const [path, title] = queue.shift();
        const r = await fetch(path, { redirect: "error" });
        const root = new DOMParser().parseFromString(await r.text(), "text/html");
        if (!r.ok || root.title !== title)
          errors.push({ path, title, status: r.status, actual: root.title });
        else matched++;
      }
    }
    await Promise.all(Array.from({ length: 6 }, next));
    return { matched, errors };
  }, expected);
  console.log(result.matched, result.errors.slice(0, 3));
  assert.equal(result.errors.length, 0);
  const legacy = [];
  for (let n = 1; n <= 5; n++) {
    await p.goto(base + "/pelagic/?section=" + n);
    await p.waitForFunction((n) => document.documentElement.dataset.isolated === String(n), n);
    const name = await p.title();
    assert.equal(name, "Pelagic — Marine field guide");
    const active = await p.evaluate(() =>
      [...document.querySelectorAll("main section.panel")]
        .map((e, i) => (!e.inert ? i + 1 : 0))
        .filter(Boolean),
    );
    assert.deepEqual(active, [n]);
    legacy.push({ section: n, label: editions[2].chapters[n - 1] });
  }
  if (!dev)
    fs.writeFileSync(
      "evidence/" + bank + "-routes.json",
      JSON.stringify(
        {
          method:
            "Fetch every original and " +
            title +
            " HTML page, reject redirects, and compare each document title against the respective catalog. Load all five legacy Pelagic selectors in Chrome and verify the active panel.",
          browser: browser.version(),
          originals: editions.length,
          studies: 1440,
          tools: town ? 9 : 8,
          ...result,
          legacy,
        },
        null,
        2,
      ) + "\n",
    );
} finally {
  await browser.close();
}
