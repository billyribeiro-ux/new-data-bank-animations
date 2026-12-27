// Use the same catalog as the web player. Resolve extensionless relative TS
// imports on Node 26 without packaging or copying the data.
import { registerHooks } from "node:module";
import { once } from "node:events";
import { parseArgs } from "node:util";
import fs from "node:fs";
const hooks = registerHooks({
  resolve(name, context, next) {
    if (name.startsWith(".") && !name.endsWith(".ts")) name += ".ts";
    return next(name, context);
  },
});
const { banks, source, entry, sectionFor } = await import("../src/lib/sections.ts");
const { shot, cut } = await import("../src/lib/pleat/motion.ts");
const line = await import("../src/lib/line/motion.ts");
const prism = await import("../src/lib/prism/motion.ts");
const { perWork } = await import("../src/lib/prism/catalog.ts");
const { perCity } = await import("../src/lib/line/atlas.ts");
const { perDesign } = await import("../src/lib/pleat/collection.ts");
const motif = await import("../src/lib/motif/motion.ts");
const { rooms, perWork: perModel } = await import("../src/lib/motif/catalog.ts");
const florica = await import("../src/lib/florica/motion.ts");
const { perWork: perFlower } = await import("../src/lib/florica/catalog.ts");
const sidera = await import("../src/lib/sidera/motion.ts");
const { perWork: perWorld } = await import("../src/lib/sidera/catalog.ts");
const hadal = await import("../src/lib/hadal/motion.ts");
const { perWork: perDive } = await import("../src/lib/hadal/catalog.ts");
const after = await import("../src/lib/afterlight/catalog.ts");
const film = await import("../src/lib/afterlight/motion.ts");
const wild = await import("../src/lib/wildlight/catalog.ts"),
  hike = await import("../src/lib/wildlight/motion.ts");
const jewel = await import("../src/lib/vitrine/catalog.ts"),
  gem = await import("../src/lib/vitrine/motion.ts");
const race = await import("../src/lib/overdrive/catalog.ts"),
  drive = await import("../src/lib/overdrive/motion.ts");
const town = await import("../src/lib/cutaway/catalog.ts"),
  mini = await import("../src/lib/cutaway/motion.ts");
const night = await import("../src/lib/nocturne/catalog.ts"),
  light = await import("../src/lib/nocturne/motion.ts");
const pb = await import("../src/lib/playbill/catalog.ts");
const show = await import("../src/lib/playbill/motion.ts");
hooks.deregister();
const exact = (n) => (n > BigInt(Number.MAX_SAFE_INTEGER) ? String(n) : Number(n));
const { values: o } = parseArgs({
  options: {
    bank: { type: "string" },
    "run-section": { type: "string" },
    journey: { type: "string" },
    "journey-section": { type: "string" },
    trail: { type: "string" },
    "trail-section": { type: "string" },
    piece: { type: "string" },
    "piece-section": { type: "string" },
    folio: { type: "string" },
    "folio-section": { type: "string" },
    run: { type: "string" },
    plan: { type: "string" },
    physical: { type: "boolean" },
    "output-dir": { type: "string" },
    "from-section": { type: "string" },
    edition: { type: "string" },
    section: { type: "string" },
    limit: { type: "string" },
    format: { type: "string", default: "jsonl" },
    audit: { type: "boolean" },
    prerendered: { type: "boolean" },
    origin: { type: "string", default: "http://127.0.0.1:4480" },
  },
});
// Jump directly to a one-based position in the whole inventory. Only Originals
// has variable chapter counts, and that collection has just 200 routes.
const from = o["from-section"];
const selectors = [
  "journey",
  "journey-section",
  "trail",
  "trail-section",
  "piece",
  "piece-section",
  "folio",
  "folio-section",
].filter((k) => o[k] !== undefined);
if (selectors.length) {
  const key = selectors[0],
    direct = key.endsWith("-section"),
    v = o[key];
  if (
    selectors.length !== 1 ||
    o.physical ||
    o.audit ||
    [o.run, o["run-section"], o.plan, o.bank, o.edition, from, direct ? o.section : undefined].some(
      (x) => x !== undefined,
    ) ||
    !/^[1-9]\d{0,15}$/.test(v) ||
    !Number.isSafeInteger(Number(v))
  )
    throw Error(
      "Choose one Wildlight journey or trail, Vitrine piece or folio, or one chapter position",
    );
  const n = Number(v) - 1;
  const isJourney = key.startsWith("journey"),
    isTrail = isJourney || key.startsWith("trail"),
    size = isTrail ? 42 : 40;
  const p = (
    isJourney
      ? wild.plan
      : isTrail
        ? wild.trail
        : key.startsWith("folio")
          ? jewel.folio
          : jewel.plan
  )((direct ? Math.floor(n / size) : n) + 1);
  if (direct) o.section = String((n % size) + 1);
  o.bank = (isTrail ? wild : jewel).worlds[p.r].key;
  o.edition = String(p.id + 1n);
}
if (
  o.physical &&
  (o.audit || o.edition !== undefined || o.plan !== undefined || o.run !== undefined)
)
  throw Error("Select --physical without --audit, --edition or --plan or --run");
const runPosition = o["run-section"];
if (runPosition !== undefined) {
  if (
    o.run !== undefined ||
    o.section !== undefined ||
    o.physical ||
    !/^[1-9]\d{0,11}$/.test(runPosition)
  )
    throw Error("Use a positive one-based --run-section without --run, --section or --physical");
  const index = Number(runPosition) - 1;
  o.run = String(Math.floor(index / 38) + 1);
  o.section = String((index % 38) + 1);
}
if (o.run !== undefined) {
  if (
    o.bank !== undefined ||
    o.edition !== undefined ||
    from !== undefined ||
    o.plan !== undefined ||
    o.audit ||
    !/^[1-9]\d{0,9}$/.test(o.run)
  )
    throw Error("Use an Overdrive run number alone or with --section");
  const p = race.plan(Number(o.run));
  o.bank = race.worlds[p.r].key;
  o.edition = String(p.id + 1n);
}
if (o.plan !== undefined) {
  if (
    o.bank !== undefined ||
    o.edition !== undefined ||
    from !== undefined ||
    o.audit ||
    !/^[1-9]\d{0,7}$/.test(o.plan)
  )
    throw Error("Use a Cutaway plan number alone or with --section");
  const p = town.plan(Number(o.plan));
  o.bank = town.worlds[p.r].key;
  o.edition = String(p.id + 1n);
}
let skip = 0n;
if (from !== undefined) {
  if (o.audit || o.bank !== undefined || o.edition !== undefined || o.section !== undefined)
    throw Error("Use --from-section without edition, bank, section or audit filters");
  if (!/^[1-9]\d{0,32}$/.test(from)) throw Error("Expected a positive whole section number");
  skip = BigInt(from) - 1n;
}
const limit = Number(o.limit ?? (from === undefined ? 100 : 1));
if (o.edition !== undefined && !/^[1-9]\d{0,30}$/.test(o.edition))
  throw Error("Use a positive whole edition number");
for (const value of [o.section, limit])
  if (value !== undefined && (!Number.isSafeInteger(Number(value)) || Number(value) < 1))
    throw Error("Use positive, one-based numbers");
if (o.bank && !banks.some((b) => b.key === o.bank)) throw Error("Unknown collection");
const origin = new URL(o.origin).origin;
if (!/^https?:/.test(origin)) throw Error("Use an HTTP or HTTPS origin");
if (!["jsonl", "iframe", "csv"].includes(o.format)) throw Error("Use jsonl, iframe or csv");
import { sectionHTML, attr } from "./section-html.mjs";
const csv = (s) => '"' + String(s).replaceAll('"', '""') + '"';
function row(item) {
  if (o.format === "iframe")
    return (
      '<iframe loading="lazy" title="' +
      attr(item.title + " — " + item.label) +
      '" src="' +
      attr(item.url) +
      '" style="width:100%;height:100dvh;border:0"></iframe>'
    );
  if (o.format === "csv") {
    const keys = [
      ...(from === undefined ? [] : ["sectionId"]),
      "bank",
      "edition",
      "title",
      "section",
      "label",
      "url",
      "motion",
      "nextTransition",
    ];
    return (rows ? "" : keys.join(",") + "\n") + keys.map((k) => csv(item[k] ?? "")).join(",");
  }
  return JSON.stringify(item);
}
const folder = o["output-dir"];
if (folder !== undefined) {
  if (o.audit || o.format !== "jsonl" || (!from && !o.physical && (!o.bank || !o.edition)))
    throw Error(
      "Use --output-dir with --bank and --edition, --plan, --run, --run-section, --physical or --from-section",
    );
  if (!folder || fs.existsSync(folder)) throw Error("Choose a new directory for the section files");
}
function saveEmbed(item) {
  const name =
    String(item.section).padStart(2, "0") +
    "-" +
    item.label
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/-$/, "");
  const html = sectionHTML(item);
  if (!rows) fs.mkdirSync(folder);
  const filename = [item.bank, item.edition, name].join("-") + ".html";
  fs.writeFileSync(folder + "/" + filename, html, { flag: "wx" });
  return filename;
}
let rows = 0;
const results = [];
const examples = ["Collection,Section label,Instances,Example edition,Section number,Example URL"];
for (const [i, b] of banks.entries()) {
  if (!o.audit && o.bank && o.bank !== b.key) continue;
  const first = new Map(),
    types = new Map(),
    paths = new Set();
  let count = 0n,
    editions = 0n;
  // These collections share constant labels across all configurations of a path.
  const studio = rooms.findIndex((room) => room.key === b.key);
  const wildRoom = wild.worlds.some((w) => w.key === b.key),
    isGem = jewel.worlds.some((w) => w.key === b.key),
    isRace = race.worlds.some((w) => w.key === b.key),
    isTown = town.worlds.some((w) => w.key === b.key),
    newRoom = night.worlds.some((w) => w.key === b.key),
    event = pb.worlds.findIndex((w) => w.key === b.key),
    catalog = wildRoom
      ? wild
      : isGem
        ? jewel
        : isRace
          ? race
          : isTown
            ? town
            : newRoom
              ? night
              : event >= 0
                ? pb
                : after,
    engine = wildRoom
      ? hike
      : isGem
        ? gem
        : isRace
          ? drive
          : isTown
            ? mini
            : newRoom
              ? light
              : event >= 0
                ? show
                : film;
  const world = catalog.worlds.findIndex((w) => w.key === b.key);
  const batch = BigInt(
    o.audit || o.physical
      ? world >= 0
        ? catalog.perWork
        : studio >= 0
          ? perModel
          : ({
              line: perCity,
              prism: perWork,
              florica: perFlower,
              sidera: perWorld,
              hadal: perDive,
              pleat: perDesign,
            }[b.key] ?? 1)
      : 1,
  );
  const available = BigInt(b.sections) / batch;
  if (skip >= available) {
    skip -= available;
    continue;
  }
  let start = o.edition && !o.audit ? BigInt(o.edition) - 1n : 0n;
  if (skip && b.size) {
    start = (skip / BigInt(b.size)) * batch;
    skip %= BigInt(b.size);
  } else if (skip) {
    while (skip >= BigInt(source(i, start).labels.length))
      skip -= BigInt(source(i, start++).labels.length);
  }
  if (!o.audit && b.size && Number(o.section) > b.size) continue;
  for (let cursor = start; cursor < b.count; cursor += batch) {
    const id = world < 0 ? Number(cursor) : cursor;
    const book = source(i, id);
    if (o.audit) {
      if (batch > 1) {
        const last = source(i, cursor + batch - 1n);
        if (book.labels !== last.labels || book.url.split("?")[0] !== last.url.split("?")[0])
          throw Error(b.key);
      }
      const pathname = book.url.split("?")[0];
      if (!paths.has(pathname)) {
        const file =
          (o.prerendered ? ".svelte-kit/output/prerendered/pages" : "build") +
          pathname +
          "index.html";
        const stat = fs.statSync(file);
        if (!stat.isFile() || !stat.size) throw Error(file);
        paths.add(pathname);
      }
    }
    editions += batch;
    const firstChapter = Number(skip);
    skip = 0n;
    for (let j = firstChapter; j < book.labels.length; j++) {
      if (o.audit) {
        const label = book.labels[j];
        if (!label) throw Error(book.url);
        if (!types.has(label))
          first.set(label, [exact(cursor + 1n), j + 1, origin + entry(i, id, j).url]);
        types.set(label, (types.get(label) ?? 0n) + batch);
        count += BigInt(batch);
        continue;
      }
      if (o.section && Number(o.section) !== j + 1) continue;
      const item = sectionFor(book, i, id, j);
      const data = {
        ...(from === undefined ? {} : { sectionId: String(BigInt(from) + BigInt(rows)) }),
        bank: b.key,
        edition: exact(cursor + 1n),
        title: item.edition,
        section: j + 1,
        label: item.name,
        url: origin + item.url,
      };
      if (world >= 0) {
        data.motion = engine.shot(world, cursor, j);
        data.nextTransition = j === book.labels.length - 1 ? null : engine.cut(world, cursor, j);
      } else if (studio >= 0) {
        data.motion = motif.shot(studio, id, j);
        data.nextTransition = j === book.labels.length - 1 ? null : motif.cut(studio, id, j);
      } else if (i === 0 || ["line", "prism", "hadal", "sidera", "florica"].includes(b.key)) {
        const motion =
          b.key === "florica"
            ? florica
            : b.key === "sidera"
              ? sidera
              : b.key === "hadal"
                ? hadal
                : b.key === "prism"
                  ? prism
                  : b.key === "line"
                    ? line
                    : { shot, cut };
        data.motion = motion.shot(id, j);
        data.nextTransition = j === book.labels.length - 1 ? null : motion.cut(id, j);
      }
      if (folder) data.file = saveEmbed(data);
      if (!process.stdout.write(row(data) + "\n")) await once(process.stdout, "drain");
      if (++rows >= limit) break;
    }
    if (!o.audit && (o.edition || rows >= limit)) break;
  }
  if (o.audit) {
    if (
      count !== BigInt(b.sections) ||
      editions !== BigInt(b.count) ||
      paths.size !==
        (i === 0
          ? 210
          : world >= 0 ||
              studio >= 0 ||
              ["line", "prism", "hadal", "sidera", "florica"].includes(b.key)
            ? 240
            : b.count)
    )
      throw Error(b.name);
    for (const [label, count] of types)
      examples.push([b.name, label, count, ...first.get(label)].map(csv).join(","));
    results.push({
      collection: b.name,
      staticPages: paths.size,
      editions: exact(editions),
      sections: count > BigInt(Number.MAX_SAFE_INTEGER) ? String(count) : Number(count),
      byLabel: Object.fromEntries([...types].map(([k, n]) => [k, exact(n)])),
    });
  } else if (rows >= limit) break;
}
if (o.audit) {
  const report = {
    source: o.prerendered ? "SvelteKit prerendered pages" : "build",
    method:
      "Group by displayed label within each collection and inspect each physical edition path. For fixed-label Pleat, Nightline, Prism, Hadal, Sidera, Florica, Motif, Afterlight, Playbill, Nocturne, Cutaway, Overdrive Vitrine and Wildlight, check the first and last configuration of each path and weight by the number of query configurations. Excludes tools and indexes. Totals beyond safe integers use decimal strings.",
    staticPages: results.reduce((a, b) => a + b.staticPages, 0),
    editions: String(results.reduce((a, b) => a + BigInt(b.editions), 0n)),
    sections: String(results.reduce((a, b) => a + BigInt(b.sections), 0n)),
    results,
  };
  fs.writeFileSync("evidence/sections.csv", examples.join("\n") + "\n");
  fs.writeFileSync("evidence/sections.json", JSON.stringify(report, null, 2) + "\n");
  console.log(report.staticPages, report.editions, report.sections);
} else if (!rows) throw Error("No matching sections");
