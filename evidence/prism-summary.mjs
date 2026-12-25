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

const { works, perWork, labels } = await import("../src/lib/prism/catalog.ts");
const { cities, perCity } = await import("../src/lib/line/atlas.ts");
const { designs, perDesign } = await import("../src/lib/pleat/collection.ts");
hooks.deregister();
const read = (name) => JSON.parse(fs.readFileSync("evidence/" + name + ".json", "utf8"));
const results = read("sections").results.slice(0, 7);
const sum = (k) => results.reduce((s, b) => s + b[k], 0);
const catalog = {
    results,
    sections: sum("sections"),
    editions: sum("editions"),
    staticPages: sum("staticPages"),
  },
  added = read("prism-counts"),
  previous = read("line-summary");
const totals = {};
for (const [k, v] of Object.entries(previous.totals)) {
  const total = v.total + added[k];
  assert.ok(Number.isSafeInteger(total) && total >= v.total * 30, k);
  totals[k] = {
    previous: v.total,
    added: added[k],
    total,
    multiple: +(total / v.total).toFixed(4),
  };
}
assert.equal(totals.sections.total, catalog.sections);
assert.equal(totals.editions.total, catalog.editions);
assert.equal(added.transitionSettings, read("prism-cuts").distinctCss);
assert.equal(added.sections, added.uniqueDefaultIds);
assert.equal(added.works, works.length);
assert.equal(catalog.staticPages, previous.physicalPages + works.length);
const prism = catalog.results.find((x) => x.collection === "Prism");
assert.deepEqual(Object.keys(prism.byLabel), labels);
for (const n of Object.values(prism.byLabel)) assert.equal(n, added.editions);
const all = new Set();
const counts = [];
for (const [i, b] of banks.slice(0, 7).entries()) {
  const step =
    b.key === "prism" ? perWork : b.key === "line" ? perCity : b.key === "pleat" ? perDesign : 1;
  const paths = new Set();
  for (let n = 0; n < b.count; n += step) {
    const path = source(i, n).url.split("?")[0] + "index.html";
    assert.ok(!paths.has(path));
    paths.add(path);
    assert.ok(!all.has(path));
    all.add(path);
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
assert.equal(counts.at(-1).pages, works.length);
assert.equal(counts.at(-2).pages, cities.length);
assert.equal(counts[0].pages, designs.length);
assert.equal(
  counts.reduce((a, b) => a + b.pages, 0),
  catalog.staticPages,
);
const report = {
  baseline: "168904b048b915050786714ecc5cefa8dbaade08",
  method:
    "Compare the verified Nightline baseline with Prism's factorized catalog audit. Check each distinct physical edition page in build exists and is nonempty. Compare every Prism, Nightline and Pleat page with prerendered HTML byte for byte. Counts exclude tools and directories. Section instances belong to editions. Motion and transition counts are control combinations.",
  totals,
  physicalPages: catalog.staticPages,
  counts,
};
fs.writeFileSync("evidence/prism-summary.json", JSON.stringify(report, null, 2) + "\n");
console.log(report);
