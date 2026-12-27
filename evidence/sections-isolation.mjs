import { chromium } from "playwright-core";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
const sheet = await b.newPage();
const errors = [];
await sheet.evaluate(
  (keys) => {
    window.sheets = {};
    for (const key of keys) {
      const c = document.createElement("canvas");
      c.width = 1440;
      c.height =
        keys.indexOf(key) >= 42
          ? 2475
          : keys.indexOf(key) >= 30
            ? 2250
            : keys.indexOf(key) >= 18
              ? 2025
              : keys.indexOf(key) >= 6
                ? 1800
                : 1575;
      window.sheets[key] = c;
    }
    window.c = document.createElement("canvas");
    c.width = 1440;
    c.height = 900;
    window.prints = document.createElement("canvas");
    prints.width = 1440;
    prints.height = 1125;
    window.dives = document.createElement("canvas");
    dives.width = 1440;
    dives.height = 1350;
    window.worlds = document.createElement("canvas");
    worlds.width = 1440;
    worlds.height = 1350;
    window.flowers = document.createElement("canvas");
    flowers.width = 1440;
    flowers.height = 1575;
    window.train = document.createElement("canvas");
    train.width = 1344;
    train.height = 1680;
  },
  [
    "calibre",
    "argile",
    "lumen",
    "trame",
    "strata",
    "flux",
    "meridian",
    "shoal",
    "alpine",
    "timber",
    "metro",
    "zenith",
    "loop",
    "quire",
    "rally",
    "forma",
    "spoke",
    "pivot",
    "medusa",
    "echo",
    "helix",
    "veil",
    "corolla",
    "orrery",
    "cove",
    "pines",
    "depot",
    "stack",
    "quay",
    "rotor",
    "apex",
    "spray",
    "vector",
    "bolt",
    "frost",
    "burn",
    "brio",
    "halo",
    "strand",
    "dial",
    "plume",
    "fold",
    "fells",
    "skerry",
    "erg",
    "taiga",
    "cinderfall",
    "boreal",
  ],
);
const wild = ["fells", "skerry", "erg", "taiga", "cinderfall", "boreal"];
const gem = ["brio", "halo", "strand", "dial", "plume", "fold"];
const race = ["apex", "spray", "vector", "bolt", "frost", "burn"];
const town = ["cove", "pines", "depot", "stack", "quay", "rotor"];
const night = ["medusa", "echo", "helix", "veil", "corolla", "orrery"];
const events = ["loop", "quire", "rally", "forma", "spoke", "pivot"];
const landscapes = ["meridian", "shoal", "alpine", "timber", "metro", "zenith"];
const studios = ["calibre", "argile", "lumen", "trame", "strata", "flux"];
const cases = [
  ...wild.flatMap((k) => [
    [k, 1],
    [k, "2773263883425546240000000000000"],
  ]),
  ...gem.flatMap((k) => [
    [k, 1],
    [k, "23110532361879552000000000000"],
  ]),
  ...race.flatMap((k) => [
    [k, 1],
    [k, "192587769682329600000000000"],
  ]),
  ...town.flatMap((k) => [
    [k, 1],
    [k, "1604898080686080000000000"],
  ]),
  ...night.flatMap((k) => [
    [k, 1],
    [k, "13374150672384000000000"],
  ]),
  ...events.flatMap((k) => [
    [k, 1],
    [k, "111451255603200000000"],
  ]),
  ...landscapes.flatMap((k) => [
    [k, 1],
    [k, "928760463360000000"],
  ]),
  ...studios.flatMap((key) => [
    [key, 1],
    [key, 7739670528000000],
  ]),
  ["pleat", 1],
  ["line", 1],
  ["florica", 1],
  ["florica", 429981696000000],
  ["sidera", 1],
  ["sidera", 3981312000000],
  ["hadal", 1],
  ["hadal", 73728000000],
  ["prism", 1],
  ["prism", 2304000000],
  ["line", 69120000],
  ["relief", 180000],
  ["cinema", 40000],
  ["atlas", 4000],
  ["original", 1],
  ["original", 3],
  ["original", 9],
  ["original", 17],
  ["original", 25],
  ["original", 200],
];
function rows(bank, edition) {
  const args = ["evidence/sections.mjs", "--bank", bank, "--edition", String(edition)];
  const run = (f) =>
    execFileSync(process.execPath, [...args, "--format", f], { encoding: "utf8" })
      .trim()
      .split("\n");
  const entries = run("jsonl").map((x) => JSON.parse(x)),
    frames = run("iframe"),
    csv = run("csv");
  assert.equal(csv.length, entries.length + 1);
  assert.equal(frames.length, entries.length);
  for (const [i, row] of entries.entries()) {
    assert.ok(csv[i + 1].includes(row.url) && frames[i].includes(row.url.replaceAll("&", "&amp;")));
  }
  return entries;
}
const groups = cases.map(([bank, edition]) => rows(bank, edition));
async function check(width, height, shard) {
  const p = await b.newPage({ viewport: { width, height }, reducedMotion: "reduce" });
  p.setDefaultTimeout(12000);
  const errorsFor = (e) => errors.push([p.url(), String(e).slice(0, 200)]);
  p.on("pageerror", errorsFor);
  p.on("console", (m) => {
    if (m.type() === "error") errorsFor(m.text());
  });
  const counts = {};
  let checked = 0;
  for (const group of groups.filter((_, j) => Math.floor(j / 2) % 2 === shard))
    for (const entry of group) {
      const { bank, section, url } = entry;
      if (section === 1) console.log(width, url);
      await p.goto(url);
      await p.waitForFunction(
        ({ bank, section }) => {
          const main = document.querySelector("main");
          const panels = [...document.querySelectorAll("main > section, main section.panel")];
          const active = panels.find((s) => !s.inert);
          const n = bank === "original" ? panels.indexOf(active) : Number(active?.dataset.scene);
          return (
            (main?.dataset.room === bank
              ? (main.dataset.motif !== undefined ||
                  main.dataset.afterlight !== undefined ||
                  main.dataset.playbill !== undefined ||
                  main.dataset.nocturne !== undefined ||
                  main.dataset.wildlight !== undefined ||
                  main.dataset.vitrine !== undefined ||
                  main.dataset.overdrive !== undefined ||
                  main.dataset.cutaway !== undefined) &&
                active?.querySelector("canvas")?.width > 300
              : ["florica", "sidera", "hadal", "prism"].includes(bank)
                ? !!main?.dataset[bank] && active?.querySelector("canvas")?.width > 300
                : bank === "line"
                  ? !!main?.dataset.line && active?.querySelector("canvas")?.width > 300
                  : bank === "pleat"
                    ? !!main?.dataset.pleat && active?.querySelector("canvas")?.width > 300
                    : document.documentElement.dataset.isolated === String(section)) &&
            n === section - 1 &&
            (!active.querySelector("canvas") || active.querySelector("canvas").width > 0)
          );
        },
        { bank, section },
      );
      await p.evaluate(() => document.fonts.ready);
      await p.keyboard.press("PageDown");
      await p.mouse.wheel(0, 200);
      await p.evaluate(
        () =>
          new Promise((done) =>
            requestAnimationFrame(() => requestAnimationFrame(() => done(true))),
          ),
      );
      const state = await p.evaluate(() => {
        const panels = [...document.querySelectorAll("main > section, main section.panel")],
          active = panels.filter((e) => !e.inert);
        return [
          active.length,
          Number(active[0].dataset.scene ?? panels.indexOf(active[0])),
          scrollY,
          document.documentElement.scrollWidth - innerWidth,
          getComputedStyle(active[0]).visibility,
        ];
      });
      assert.deepEqual(state, [1, section - 1, 0, 0, "visible"], url + " " + state);
      if (
        width === 1440 &&
        (bank === "pleat" ||
          ([
            ...wild,
            ...gem,
            ...race,
            ...town,
            ...night,
            ...events,
            ...landscapes,
            ...studios,
            "line",
            "prism",
            "hadal",
            "sidera",
            "florica",
          ].includes(bank) &&
            entry.edition === 1))
      ) {
        const jpeg = (await p.screenshot({ type: "jpeg", quality: 87 })).toString("base64");
        await sheet.evaluate(
          async ({ jpeg, n, bank }) => {
            const im = new Image();
            im.src = "data:image/jpeg;base64," + jpeg;
            await im.decode();
            if (window.sheets[bank])
              window.sheets[bank]
                .getContext("2d")
                .drawImage(im, (n % 4) * 360, Math.floor(n / 4) * 225, 360, 225);
            else if (bank === "florica")
              flowers
                .getContext("2d")
                .drawImage(im, (n % 4) * 360, Math.floor(n / 4) * 225, 360, 225);
            else if (bank === "sidera")
              worlds
                .getContext("2d")
                .drawImage(im, (n % 4) * 360, Math.floor(n / 4) * 225, 360, 225);
            else if (bank === "hadal")
              dives
                .getContext("2d")
                .drawImage(im, (n % 4) * 360, Math.floor(n / 4) * 225, 360, 225);
            else if (bank === "prism")
              prints
                .getContext("2d")
                .drawImage(im, (n % 4) * 360, Math.floor(n / 4) * 225, 360, 225);
            else if (bank === "line")
              train
                .getContext("2d")
                .drawImage(im, (n % 3) * 448, Math.floor(n / 3) * 280, 448, 280);
            else c.getContext("2d").drawImage(im, (n % 4) * 360, Math.floor(n / 4) * 225, 360, 225);
          },
          { jpeg, n: section - 1, bank },
        );
      }
      counts[bank] = (counts[bank] ?? 0) + 1;
      checked++;
    }
  console.log(width, checked);
  await p.close();
  return { width, height, counts, checked };
}
try {
  const views = await Promise.all(
    [
      [390, 844],
      [768, 1024],
      [1440, 900],
    ].map(async ([w, h]) => {
      const parts = await Promise.all([check(w, h, 0), check(w, h, 1)]);
      const counts = {};
      for (const v of parts)
        for (const [key, n] of Object.entries(v.counts)) counts[key] = (counts[key] ?? 0) + n;
      return { width: w, height: h, counts, checked: parts[0].checked + parts[1].checked };
    }),
  );
  assert.deepEqual(errors, []);
  for (const key of wild)
    fs.writeFileSync(
      "evidence/wildlight-" + key + ".jpg",
      Buffer.from(
        await sheet.evaluate(
          (key) => window.sheets[key].toDataURL("image/jpeg", 0.94).split(",")[1],
          key,
        ),
        "base64",
      ),
    );
  fs.writeFileSync(
    "evidence/sections-isolation.json",
    JSON.stringify(
      {
        method:
          "Export JSONL, CSV and iframe code for each section in 116 editions. Load each individual URL in Chrome with reduced motion, then PageDown and wheel. Check the chosen section stays active, visible, with no horizontal overflow or page movement.",
        browser: b.version(),
        cases,
        views,
        errors,
      },
      null,
      2,
    ) + "\n",
  );
} finally {
  console.log(errors.slice(0, 3));
  await b.close();
}
