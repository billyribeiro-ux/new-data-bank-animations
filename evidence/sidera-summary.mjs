import { createHash } from "node:crypto";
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

const { works, perWork, labels } = await import("../src/lib/sidera/catalog.ts");
const { perWork: perDive } = await import("../src/lib/hadal/catalog.ts");
const { perWork: perPrint } = await import("../src/lib/prism/catalog.ts");
const { cities, perCity } = await import("../src/lib/line/atlas.ts");
const { designs, perDesign } = await import("../src/lib/pleat/collection.ts");
hooks.deregister();
const read = (name) => JSON.parse(fs.readFileSync("evidence/" + name + ".json", "utf8"));
const results = read("sections").results.slice(0, 9);
const sum = (k) => results.reduce((s, b) => s + b[k], 0);
const catalog = {
    results,
    sections: sum("sections"),
    editions: sum("editions"),
    staticPages: sum("staticPages"),
  },
  added = read("sidera-counts"),
  previous = read("hadal-summary");
const totals = {};
for (const [k, v] of Object.entries(previous.totals)) {
  const total = v.total + added[k];
  assert.ok(Number.isSafeInteger(total) && total >= v.total * 50, k);
  totals[k] = {
    previous: v.total,
    added: added[k],
    total,
    multiple: +(total / v.total).toFixed(4),
  };
}
assert.equal(totals.sections.total, catalog.sections);
assert.equal(totals.editions.total, catalog.editions);
assert.equal(added.transitionSettings, read("sidera-cuts").distinctCss);
assert.equal(added.sections, added.uniqueDefaultIds);
assert.equal(added.works, works.length);
assert.equal(catalog.staticPages, previous.physicalPages + works.length);
const sidera = catalog.results.find((x) => x.collection === "Sidera");
assert.deepEqual(Object.keys(sidera.byLabel), labels);
for (const n of Object.values(sidera.byLabel)) assert.equal(n, added.editions);
const all = new Set();
const counts = [];
for (const [i, b] of banks.slice(0, 9).entries()) {
  const step =
    b.key === "sidera"
      ? perWork
      : b.key === "hadal"
        ? perDive
        : b.key === "prism"
          ? perPrint
          : b.key === "line"
            ? perCity
            : b.key === "pleat"
              ? perDesign
              : 1;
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
assert.equal(counts.at(-4).pages, cities.length);
assert.equal(counts[0].pages, designs.length);
assert.equal(
  counts.reduce((a, b) => a + b.pages, 0),
  catalog.staticPages,
);
assert.equal(read("sidera-gallery").checked, works.length * labels.length);
const routes = read("sidera-routes"),
  playback = read("sidera-playback"),
  workflow = read("sidera"),
  gallery = read("sidera-gallery"),
  isolated = read("sections-isolation"),
  sequences = read("sections-browser"),
  cuts = read("sidera-cuts");
for (const report of [routes, playback, workflow, gallery, isolated, sequences, cuts])
  assert.deepEqual(report.errors, []);
assert.equal(routes.matched, 442);
assert.equal(routes.legacy.length, 5);
assert.ok(workflow.link.includes("/sidera/lab/"));
assert.ok(workflow.proofs.every((p) => p.href.startsWith("/sidera/")));
assert.equal(workflow.proofs.length, 60);
assert.equal(workflow.views.length, 3);
assert.equal(isolated.views.length, 3);
assert.equal(playback.views.length, 3);
assert.equal(sequences.runs.length, 3);
for (const v of isolated.views) assert.equal(v.counts.sidera, 48);
for (const v of sequences.runs) assert.ok(v.sequence.includes("8-3981311999999-23"));
for (const v of playback.views) assert.equal(v.moving, works.length);
const pixels = read("sidera-pixels");
assert.deepEqual(pixels.errors, []);
assert.equal(pixels.report.distributed, 4096);
assert.equal(pixels.report.blank + pixels.report.stationary, 0);
assert.equal(cuts.distinctBrowserPairs, 54);
const covers = new Set(),
  html = new Set();
const digest = (path) => createHash("sha256").update(fs.readFileSync(path)).digest("hex");
for (const [i, world] of works.entries()) {
  const name = "/sidera/" + i + ".webp";
  const hash = digest("static" + name);
  assert.equal(hash, digest("build" + name));
  covers.add(hash);
  html.add(digest("build/sidera/" + world.slug + "/index.html"));
}
assert.equal(html.size, works.length);
assert.equal(covers.size, works.length);
const lab = read("sidera-return"),
  standard = read("sidera-default");
assert.deepEqual(lab.errors, []);
assert.deepEqual(standard.errors, []);
assert.equal(lab.results.length, 4);
assert.ok(lab.results.every((r) => r.ratio < 0.01));
const checks = {
  distinctWorldHTML: html.size,
  distinctCoverFiles: covers.size,
  labelsAcrossCollections: catalog.results.reduce((n, r) => n + Object.keys(r.byLabel).length, 0),
  firstCanvasReadErrorRatio: standard.report.firstReadback?.relativeError ?? 0,
  maxLabScreenshotReturnRatio: Math.max(...lab.results.map((r) => r.ratio)),
  sampledMotionPairs: pixels.report.distributed,
  pageTitleChecks: routes.matched,
  originalPelagicSections: routes.legacy.length,
  gallerySectionURLs: gallery.checked,
  coverPlayback: playback.views.reduce((n, v) => n + v.moving, 0),
  workflowSectionVisits: workflow.views.reduce((n, v) => n + v.checks, 0),
  downloads: workflow.views.reduce((n, v) => n + v.downloads, 0),
  isolationVisits: isolated.views.reduce((n, v) => n + v.checked, 0),
  transitionSamples: cuts.distinctBrowserPairs,
  nonIdenticalReturns: cuts.nonIdenticalReturns,
  maxReturnRatio: cuts.maxReturnRatio,
};
assert.equal(checks.workflowSectionVisits, 4320);
assert.equal(checks.downloads, 144);
const report = {
  checks,
  baseline: "ce165cc6ba1350eb2dbb3231b90fc662e2dbd394",
  method:
    "Compare the verified Hadal baseline with Sidera's factorized catalog audit. Check each distinct physical edition page in build exists and is nonempty. Compare every Sidera, Hadal, Prism, Nightline and Pleat page with prerendered HTML byte for byte. Counts exclude tools and directories. Section instances belong to editions. Motion and transition counts are control combinations.",
  totals,
  physicalPages: catalog.staticPages,
  counts,
};
fs.writeFileSync("evidence/sidera-summary.json", JSON.stringify(report, null, 2) + "\n");
console.log(report);
