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
const { banks: allBanks, source } = await import("../src/lib/sections.ts");
const banks = allBanks.slice(0, 16);

const { rooms, perWork, pages } = await import("../src/lib/motif/catalog.ts");
const { perWork: perFlower } = await import("../src/lib/florica/catalog.ts");
const { perWork: perWorld } = await import("../src/lib/sidera/catalog.ts");
const { perWork: perDive } = await import("../src/lib/hadal/catalog.ts");
const { perWork: perPrint } = await import("../src/lib/prism/catalog.ts");
const { cities, perCity } = await import("../src/lib/line/atlas.ts");
const { designs, perDesign } = await import("../src/lib/pleat/collection.ts");
hooks.deregister();
const read = (name) => JSON.parse(fs.readFileSync("evidence/" + name + ".json", "utf8"));
const inventory = read("sections"),
  results = inventory.results.slice(0, 16);
const sum = (k) => results.reduce((v, x) => v + BigInt(x[k]), 0n);
const catalog = {
    source: inventory.source,
    results,
    editions: String(sum("editions")),
    sections: String(sum("sections")),
    staticPages: Number(sum("staticPages")),
  },
  added = read("motif-counts"),
  previous = read("florica-summary");
const totals = {};
for (const [k, v] of Object.entries(previous.totals)) {
  const total = BigInt(v.total) + BigInt(added[k]);
  assert.ok(total >= BigInt(v.total) * 100n, k);
  totals[k] = {
    previous: v.total,
    added: added[k],
    total: total > BigInt(Number.MAX_SAFE_INTEGER) ? String(total) : Number(total),
    multiple: Number((total * 10000n + BigInt(v.total) / 2n) / BigInt(v.total)) / 10000,
  };
}
assert.equal(totals.sections.total, catalog.sections);
assert.equal(totals.editions.total, catalog.editions);
assert.equal(added.transitionSettings, read("motif-cuts").distinctCss);
assert.equal(added.sections, added.uniqueDefaultIds);

assert.equal(catalog.source, "build");
assert.equal(added.works, 1440);
assert.equal(catalog.staticPages, previous.physicalPages + added.works);
assert.equal(banks.length, 16);
for (const { r, labels, name } of rooms) {
  const entry = catalog.results[r + 10];
  assert.equal(entry.collection, name);
  assert.deepEqual(Object.keys(entry.byLabel), labels);
  for (const n of Object.values(entry.byLabel)) assert.equal(n, pages);
}
const all = new Set();
const counts = [];
for (const [i, b] of banks.entries()) {
  const step =
    i >= 10
      ? perWork
      : b.key === "florica"
        ? perFlower
        : b.key === "sidera"
          ? perWorld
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

assert.equal(counts[5].pages, cities.length);
assert.equal(counts[0].pages, designs.length);
assert.deepEqual(counts.slice(0, 10), previous.counts);
assert.equal(
  counts.reduce((a, b) => a + b.pages, 0),
  catalog.staticPages,
);
assert.equal(read("motif-gallery").checked, 40320);
const routes = read("motif-routes"),
  playback = read("motif-playback"),
  workflow = read("motif"),
  gallery = read("motif-gallery"),
  isolated = read("sections-isolation"),
  sequences = read("sections-browser"),
  cuts = read("motif-cuts");
for (const report of [routes, playback, workflow, gallery, isolated, sequences, cuts])
  assert.deepEqual(report.errors, []);
assert.equal(routes.matched, 1648);
assert.equal(routes.legacy.length, 5);
assert.ok(workflow.link.includes("/motif/lab/"));
assert.ok(workflow.proofs.every((p) => p.href.startsWith("/motif/")));
assert.equal(workflow.proofs.length, 120);
assert.equal(workflow.views.length, 3);
assert.equal(isolated.views.length, 3);
assert.equal(playback.views.length, 18);
assert.equal(sequences.runs.length, 3);
for (const v of isolated.views) for (const room of rooms) assert.equal(v.counts[room.key], 56);
for (const v of sequences.runs) assert.ok(v.sequence.includes("15-7739670527999999-27"));
for (const v of playback.views) assert.equal(v.moving, 240);
const pixels = read("motif-pixels");
assert.deepEqual(pixels.errors, []);
assert.equal(pixels.report.distributed, 4096);
assert.equal(pixels.report.blank + pixels.report.stationary, 0);
assert.equal(cuts.distinctBrowserPairs, 108);
const covers = new Set(),
  html = new Set();
const digest = (path) => createHash("sha256").update(fs.readFileSync(path)).digest("hex");

for (const { key, r, works } of rooms)
  for (const [i, work] of works.entries()) {
    const name = "/motif/" + (r * 240 + i) + ".webp";
    const hash = digest("static" + name);
    assert.equal(hash, digest("build" + name));
    covers.add(hash);
    html.add(digest("build/motif/" + key + "/" + work.slug + "/index.html"));
  }
assert.equal(html.size, added.works);
assert.equal(covers.size, added.works);
const lab = read("motif-return"),
  standard = read("motif-default");
assert.deepEqual(lab.errors, []);
assert.deepEqual(standard.errors, []);
assert.equal(lab.results.length, 4);
assert.equal(standard.report.distributed, 4096);
assert.ok(workflow.views.every((v) => v.examples.length === 0 && v.checks === 120 * 28));
for (const run of sequences.runs)
  assert.equal(run.sequence.filter((k) => Number(k.split("-")[0]) < 16).length, banks.length);
assert.equal(gallery.results.length, 168);
assert.ok(gallery.results.every((r) => r.count === 240));
assert.ok(lab.results.every((r) => r.ratio < 0.01));

const scroll = read("motif-scroll");
assert.equal(scroll.length, 6);
for (const { r, key, labels } of rooms) {
  const run = scroll[r];
  assert.equal(run.bank, key);
  assert.deepEqual(run.errors, []);
  assert.equal(run.steps.length, 54);
  for (const [i, s] of run.steps.entries()) {
    const target = i < 27 ? i + 2 : 54 - i;
    assert.equal(s.to, target);
    assert.equal(s.label, labels[target - 1]);
    assert.ok(s.elapsed > 800);
  }
}
const ranges = read("section-ranges");
assert.equal(ranges.ranges[15].last, catalog.sections);
assert.equal(ranges.ranges.length, allBanks.length);
const sampled = read("motif-samples");
assert.deepEqual(sampled.errors, []);
assert.equal(sampled.distinctPairs, added.works * 100);
assert.equal(sampled.results.length, rooms.length);
for (const [r, sample] of sampled.results.entries()) {
  assert.equal(sample.studio, rooms[r].name);
  assert.equal(sample.stationary, 0);
  assert.equal(sample.compared, 24000);
  assert.equal(sample.different, 24000);
}
const checks = {
  distinctOpeningFramePairs: sampled.distinctPairs,
  normalSpeedSteps: scroll.flatMap((r) => r.steps).length,
  medianStepMs: scroll.map((r) => r.median),
  distinctStudyHTML: html.size,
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
  isolationVisits: isolated.views.reduce(
    (n, v) => n + banks.reduce((s, b) => s + v.counts[b.key], 0),
    0,
  ),
  transitionSamples: cuts.distinctBrowserPairs,
  nonIdenticalReturns: cuts.nonIdenticalReturns,
  maxReturnRatio: cuts.maxReturnRatio,
};
assert.equal(checks.workflowSectionVisits, 10080);
assert.equal(checks.downloads, 144);

assert.equal(checks.labelsAcrossCollections, 1711);
assert.equal(checks.isolationVisits, 1968);
const report = {
  checks,
  baseline: "a0562ee4052899fb3e7566bded99315aa3af71fb",
  method:
    "Compare the Florica inventory with the factorized Motif counts. Check every physical edition path for unique nonempty output and compare each configurable page byte for byte with prerendered HTML. Hash all new pages and covers separately. Tools and indexes are excluded. Totals count addressable combinations sharing templates, not independent designs. Browser checks cover the gallery and samples of the wider space. Large integers are stored as decimal strings.",
  totals,
  physicalPages: catalog.staticPages,
  counts,
};
fs.writeFileSync("evidence/motif-summary.json", JSON.stringify(report, null, 2) + "\n");
console.log(report);
