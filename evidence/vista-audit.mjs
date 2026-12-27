import { model, print } from "./vista-model.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { createGzip } from "node:zlib";
import { pipeline } from "node:stream/promises";
import { zipSync, strToU8 } from "fflate";
const { sites } = await import("../src/lib/dispatch/catalog.ts");
const { editions } = await import("../src/lib/catalog.ts");
const {
  project,
  total,
  features,
  art,
  link,
  label,
  score,
  parseRoute,
  fresh,
  titles,
  studios,
  fields,
  directions,
} = model;
const base = JSON.parse(fs.readFileSync("evidence/dispatch-audit.json")).combined;
const names = new Set([...sites, ...editions].map((s) => s.name.toLowerCase()));
assert.equal(base.sites, names.size);
assert.equal(
  base.sections,
  editions.reduce((n, s) => n + s.chapters.length, 0) +
    sites.reduce((n, s) => n + s.chapters.length, 0),
);
const files = new Set(),
  orders = new Set(),
  roles = new Set(),
  sizes = {},
  prints = new Set();
const dir = "build/offline";
fs.mkdirSync(dir, { recursive: true });
const root = "http://127.0.0.1:4498/vista/";
const digest = createHash("sha256");
const csv = (parts) =>
  parts.map((s) => '"' + String(s).replaceAll('"', '""') + '"').join(",") + "\n";
let table = csv(["Name", "Field", "Subject", "Format", "Direction", "Chapters", "URL"]);
let sections = 0;
function* rows() {
  yield csv(["Site", "Chapter", "Role", "Title", "Standalone", "In sequence"]);
  for (let id = 0; id < total; id++) {
    const s = project(id),
      reel = score(s);
    names.add(s.name.toLowerCase());
    assert.equal(parseRoute(link(s)).site.id, s.id);
    assert.equal(s.length, reel.length);
    assert.equal(new Set(reel).size, reel.length);
    assert.equal(reel[0], "cover");
    assert.equal(reel.at(-1), "footer");
    sizes[s.length] = (sizes[s.length] || 0) + 1;
    orders.add(reel.join(","));
    table += csv([
      s.name,
      s.field.field,
      s.topic.subject,
      s.studio.label,
      s.theme.name,
      s.length,
      root + link(s),
    ]);
    const svg = print(s, fresh(s));
    assert(!/NaN|undefined|Infinity/.test(svg));
    prints.add(
      createHash("sha256")
        .update(svg.slice(svg.indexOf("</title>")))
        .digest("hex"),
    );
    let batch = "";
    for (const [i, k] of reel.entries()) {
      const solo = link(s, i, true),
        full = link(s, i);
      for (const [route, mode] of [
        [solo, true],
        [full, false],
      ]) {
        const result = parseRoute(route);
        assert(result && result.site.id === id && result.i === i && result.solo === mode, route);
      }
      assert(titles[k] && label(s, k));
      roles.add(k);
      batch += csv([s.name, i + 1, k, label(s, k), root + solo, root + full]);
      sections++;
    }
    for (let k = 0; k < 48; k++) files.add(art(s, k));
    digest.update(batch);
    yield batch;
  }
}
await pipeline(
  rows(),
  createGzip({ level: 4 }),
  fs.createWriteStream(dir + "/vista-sections.csv.gz"),
);
assert.equal(names.size, base.sites * 50);
assert.equal(roles.size, Object.keys(titles).length);
for (const path of files) {
  const data = fs.readFileSync("static/" + path.slice(3));
  assert(data.toString("ascii", 8, 12) === "WEBP", path);
}
const archive = zipSync(
  { "vista.csv": strToU8(table) },
  { mtime: new Date(2026, 11, 27, 12), level: 8 },
);
fs.writeFileSync("evidence/vista-sites.zip", archive);
const result = {
  baseline: "19cbee89d443ef7ca700c3b8eca6c4e9009dea1d",
  method:
    "Round-trip every site, sequential chapter and single-chapter route through the same resolver as the player. Check names against both earlier directories, required artwork, chapter roles, programme order and a default vector print per site. These are procedural editions. Different orders and vector markup are not independent designs or a visual assessment.",
  base,
  added: {
    sites: total,
    sections,
    fields: fields.length,
    topics: fields.flatMap((f) => f.topics).length,
    studios: studios.length,
    directions: directions.length,
    chapterCounts: sizes,
    roles: roles.size,
    orders: orders.size,
    distinctDefaultSvgBodies: prints.size,
    artworkFiles: files.size,
  },
  combined: {
    sites: names.size,
    sections: sections + base.sections,
    multiplier: names.size / base.sites,
  },
  sectionRowsSha256: digest.digest("hex"),
  features: features.map((s) => ({ name: s.name, url: root + link(s) })),
};
fs.writeFileSync("evidence/vista-audit.json", JSON.stringify(result, null, 2) + "\n");
console.log(result.added, result.combined);
