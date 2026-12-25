import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import fs from "node:fs";
const hooks = registerHooks({
  resolve(name, context, next) {
    if (name.startsWith(".") && !name.endsWith(".ts")) name += ".ts";
    return next(name, context);
  },
});
const { banks, source } = await import("../src/lib/sections.ts");

const { cities, perCity } = await import("../src/lib/line/atlas.ts");
const { designs, perDesign } = await import("../src/lib/pleat/collection.ts");
hooks.deregister();
const read = (name) => JSON.parse(fs.readFileSync("evidence/" + name + ".json", "utf8"));
const results = read("sections").results.slice(0, 6);
const sum = (k) => results.reduce((s, b) => s + b[k], 0);
const catalog = {
    results,
    sections: sum("sections"),
    editions: sum("editions"),
    staticPages: sum("staticPages"),
  },
  links = read("sections-links"),
  before = read("pleat-counts");
const line = links.collections.find((x) => x.name === "Nightline");
const previous = {
  editions: before.sites,
  sections: before.sections,
  motionSettings: before.motions,
  transitionSettings: before.transitions,
};
const added = {
  editions: line.editions,
  sections: line.links,
  motionSettings: line.motionIds,
  transitionSettings: line.transitionIds,
};
const totals = {};
for (const k in previous) {
  const total = previous[k] + added[k];
  assert.ok(total >= previous[k] * 30);
  totals[k] = {
    previous: previous[k],
    added: added[k],
    total,
    multiple: +(total / previous[k]).toFixed(4),
  };
}
assert.equal(totals.sections.total, links.links);
assert.equal(totals.sections.total, catalog.sections);
assert.equal(totals.editions.total, catalog.editions);
assert.equal(line.transitionIds, read("line-cuts").distinctCss);
assert.equal(line.links, line.uniqueDefaults);
assert.equal(
  line.links,
  Object.values(catalog.results.find((x) => x.collection === "Nightline").byLabel).reduce(
    (s, n) => s + n,
    0,
  ),
);
const counts = [];
for (const [i, b] of banks.slice(0, 6).entries()) {
  const step = b.key === "line" ? perCity : b.key === "pleat" ? perDesign : 1;
  const paths = new Set();
  for (let n = 0; n < b.count; n += step) {
    const path = source(i, n).url.split("?")[0] + "index.html";
    assert.ok(!paths.has(path));
    paths.add(path);
    const file = "build" + path;
    const stat = fs.statSync(file);
    assert.ok(stat.isFile() && stat.size > 0);
    if (step > 1) {
      const staged = fs.readFileSync(".svelte-kit/output/prerendered/pages" + path);
      assert.ok(staged.equals(fs.readFileSync(file)), file);
    }
  }
  assert.equal(catalog.results[i].staticPages, paths.size);
  assert.equal(catalog.results[i].editions, b.count);
  counts.push({ collection: b.name, pages: paths.size });
}
assert.equal(counts.at(-1).pages, cities.length);
assert.equal(counts[0].pages, designs.length);
assert.equal(
  counts.reduce((a, b) => a + b.pages, 0),
  catalog.staticPages,
);
const report = {
  baseline: "79290c3a40830dfdaa1ec9fa86cd558bd9cc7a75",
  method:
    "Compare the Pleat baseline with the exhaustive address audit. Check each distinct physical edition page in build exists and is nonempty. Compare every Nightline and Pleat page with prerendered HTML byte for byte. Counts exclude tools and directories. Section instances belong to editions. Motion and transition counts are control combinations.",
  totals,
  physicalPages: catalog.staticPages,
  counts,
};
fs.writeFileSync("evidence/line-summary.json", JSON.stringify(report, null, 2) + "\n");
console.log(report);
