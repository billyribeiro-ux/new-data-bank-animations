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
const { banks, source, entry } = await import("../src/lib/sections.ts");
const { shot, cut } = await import("../src/lib/pleat/motion.ts");
const line = await import("../src/lib/line/motion.ts");
const prism = await import("../src/lib/prism/motion.ts");
const { perWork } = await import("../src/lib/prism/catalog.ts");
const { perCity } = await import("../src/lib/line/atlas.ts");
const { perDesign } = await import("../src/lib/pleat/collection.ts");
const sidera = await import("../src/lib/sidera/motion.ts");
const { perWork: perWorld } = await import("../src/lib/sidera/catalog.ts");
const hadal = await import("../src/lib/hadal/motion.ts");
const { perWork: perDive } = await import("../src/lib/hadal/catalog.ts");
hooks.deregister();
const { values: o } = parseArgs({
  options: {
    bank: { type: "string" },
    edition: { type: "string" },
    section: { type: "string" },
    limit: { type: "string" },
    format: { type: "string", default: "jsonl" },
    audit: { type: "boolean" },
    prerendered: { type: "boolean" },
    origin: { type: "string", default: "http://127.0.0.1:4480" },
  },
});
const limit = Number(o.limit ?? 100);
for (const value of [o.edition, o.section, limit])
  if (value !== undefined && (!Number.isSafeInteger(Number(value)) || Number(value) < 1))
    throw Error("Use positive, one-based numbers");
if (o.bank && !banks.some((b) => b.key === o.bank)) throw Error("Unknown collection");
const origin = new URL(o.origin).origin;
if (!/^https?:/.test(origin)) throw Error("Use an HTTP or HTTPS origin");
if (!["jsonl", "iframe", "csv"].includes(o.format)) throw Error("Use jsonl, iframe or csv");
const attr = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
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
let rows = 0;
const results = [];
const examples = ["Collection,Section label,Instances,Example edition,Section number,Example URL"];
for (const [i, b] of banks.entries()) {
  if (!o.audit && o.bank && o.bank !== b.key) continue;
  const first = new Map(),
    types = new Map(),
    paths = new Set();
  let count = 0,
    editions = 0;
  // These collections share constant labels across all configurations of a path.
  const batch = o.audit
    ? ({ line: perCity, prism: perWork, sidera: perWorld, hadal: perDive, pleat: perDesign }[
        b.key
      ] ?? 1)
    : 1;
  if (!o.audit && b.size && Number(o.section) > b.size) continue;
  for (let id = o.edition && !o.audit ? Number(o.edition) - 1 : 0; id < b.count; id += batch) {
    const book = source(i, id);
    if (o.audit) {
      if (batch > 1) {
        const last = source(i, id + batch - 1);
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
    for (let j = 0; j < book.labels.length; j++) {
      if (o.audit) {
        const label = book.labels[j];
        if (!label) throw Error(book.url);
        if (!types.has(label)) first.set(label, [id + 1, j + 1, origin + entry(i, id, j).url]);
        types.set(label, (types.get(label) ?? 0) + batch);
        count += batch;
        continue;
      }
      if (o.section && Number(o.section) !== j + 1) continue;
      const item = entry(i, id, j);
      const data = {
        bank: b.key,
        edition: id + 1,
        title: item.edition,
        section: j + 1,
        label: item.name,
        url: origin + item.url,
      };
      if (i === 0 || ["line", "prism", "hadal", "sidera"].includes(b.key)) {
        const motion =
          b.key === "sidera"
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
      if (!process.stdout.write(row(data) + "\n")) await once(process.stdout, "drain");
      if (++rows >= limit) break;
    }
    if (!o.audit && (o.edition || rows >= limit)) break;
  }
  if (o.audit) {
    if (
      count !== b.sections ||
      editions !== b.count ||
      paths.size !==
        (i === 0 ? 210 : ["line", "prism", "hadal", "sidera"].includes(b.key) ? 240 : b.count)
    )
      throw Error(b.name);
    for (const [label, count] of types)
      examples.push([b.name, label, count, ...first.get(label)].map(csv).join(","));
    results.push({
      collection: b.name,
      staticPages: paths.size,
      editions,
      sections: count,
      byLabel: Object.fromEntries(types),
    });
  } else if (rows >= limit) break;
}
if (o.audit) {
  const report = {
    source: o.prerendered ? "SvelteKit prerendered pages" : "build",
    method:
      "Group by displayed label within each collection and inspect each physical edition path. For fixed-label Pleat, Nightline, Prism, Hadal and Sidera, check the first and last configuration of each path and weight by the number of query configurations. Excludes tools and indexes.",
    staticPages: results.reduce((a, b) => a + b.staticPages, 0),
    editions: results.reduce((a, b) => a + b.editions, 0),
    sections: results.reduce((a, b) => a + b.sections, 0),
    results,
  };
  fs.writeFileSync("evidence/sections.csv", examples.join("\n") + "\n");
  fs.writeFileSync("evidence/sections.json", JSON.stringify(report, null, 2) + "\n");
  console.log(report.staticPages, report.editions, report.sections);
} else if (!rows) throw Error("No matching sections");
