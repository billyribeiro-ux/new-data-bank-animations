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

const { works, perWork, labels } = await import("../src/lib/florica/catalog.ts");
const { perWork: perWorld } = await import("../src/lib/sidera/catalog.ts");
const { perWork: perDive } = await import("../src/lib/hadal/catalog.ts");
const { perWork: perPrint } = await import("../src/lib/prism/catalog.ts");
const { cities, perCity } = await import("../src/lib/line/atlas.ts");
const { designs, perDesign } = await import("../src/lib/pleat/collection.ts");
hooks.deregister();
const read = (name) => JSON.parse(fs.readFileSync("evidence/" + name + ".json", "utf8"));
const results = read("sections").results.slice(0, 10);
const sum = (k) => results.reduce((s, b) => s + BigInt(b[k]), 0n);
const catalog = {
    results,
    sections: String(sum("sections")),
    editions: Number(sum("editions")),
    staticPages: Number(sum("staticPages")),
  },
  added = read("florica-counts"),
  previous = read("sidera-summary");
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
assert.equal(added.transitionSettings, read("florica-cuts").distinctCss);
assert.equal(added.sections, added.uniqueDefaultIds);
assert.equal(added.works, works.length);
assert.equal(catalog.staticPages, previous.physicalPages + works.length);
const florica = catalog.results.find((x) => x.collection === "Florica");
assert.deepEqual(Object.keys(florica.byLabel), labels);
for (const n of Object.values(florica.byLabel)) assert.equal(n, added.editions);
const all = new Set();
const counts = [];
for (const [i, b] of banks.slice(0, 10).entries()) {
  const step =
    b.key === "florica"
      ? perWork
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
assert.equal(counts.at(-1).pages, works.length);
assert.equal(counts.at(-5).pages, cities.length);
assert.equal(counts[0].pages, designs.length);
assert.equal(
  counts.reduce((a, b) => a + b.pages, 0),
  catalog.staticPages,
);
assert.equal(read("florica-gallery").checked, works.length * labels.length);
const routes = read("florica-routes"),
  playback = read("florica-playback"),
  workflow = read("florica"),
  gallery = read("florica-gallery"),
  isolated = read("sections-isolation"),
  sequences = read("sections-browser"),
  cuts = read("florica-cuts");
for (const report of [routes, playback, workflow, gallery, isolated, sequences, cuts])
  assert.deepEqual(report.errors, []);
assert.equal(routes.matched, 442);
assert.equal(routes.legacy.length, 5);
assert.ok(workflow.link.includes("/florica/lab/"));
assert.ok(workflow.proofs.every((p) => p.href.startsWith("/florica/")));
assert.equal(workflow.proofs.length, 108);
assert.equal(workflow.views.length, 3);
assert.equal(isolated.views.length, 3);
assert.equal(playback.views.length, 3);
assert.equal(sequences.runs.length, 3);
for (const v of isolated.views) assert.equal(v.counts.florica, 52);
for (const v of sequences.runs) assert.ok(v.sequence.includes("9-429981695999999-25"));
for (const v of playback.views) assert.equal(v.moving, works.length);
const pixels = read("florica-pixels");
assert.deepEqual(pixels.errors, []);
assert.equal(pixels.report.distributed, 4096);
assert.equal(pixels.report.blank + pixels.report.stationary, 0);
assert.equal(cuts.distinctBrowserPairs, 108);
const covers = new Set(),
  html = new Set();
const digest = (path) => createHash("sha256").update(fs.readFileSync(path)).digest("hex");
for (const [i, world] of works.entries()) {
  const name = "/florica/" + i + ".webp";
  const hash = digest("static" + name);
  assert.equal(hash, digest("build" + name));
  covers.add(hash);
  html.add(digest("build/florica/" + world.slug + "/index.html"));
}
assert.equal(html.size, works.length);
assert.equal(covers.size, works.length);
const lab = read("florica-return"),
  standard = read("florica-default");
assert.deepEqual(lab.errors, []);
assert.deepEqual(standard.errors, []);
assert.equal(lab.results.length, 4);
assert.equal(standard.report.distributed, 4096);
assert.ok(workflow.views.every((v) => v.examples.length === 0 && v.checks === 108 * labels.length));
for (const run of sequences.runs)
  assert.equal(run.sequence.filter((s) => Number(s.split("-")[0]) < 10).length, 10);
assert.equal(gallery.results.length, labels.length);
assert.ok(gallery.results.every((r) => r.count === works.length));
assert.ok(lab.results.every((r) => r.ratio < 0.01));
const scroll = read("florica-scroll");
assert.deepEqual(scroll.errors, []);
assert.equal(scroll.steps.length, (labels.length - 1) * 2);
for (const [i, s] of scroll.steps.entries()) {
  const target = i < labels.length - 1 ? i + 2 : 2 * labels.length - 2 - i;
  assert.equal(s.to, target);
  assert.equal(s.label, labels[target - 1]);
}
const previousRuns = read("sections-scroll");
assert.deepEqual(
  previousRuns.map((x) => x.bank),
  ["pleat", "line", "prism", "hadal", "sidera"],
);
for (const r of previousRuns) {
  assert.deepEqual(r.errors, []);
  const bank = banks.find((b) => b.key === r.bank);
  assert.equal(r.steps.length, 2 * (bank.size - 1));
}
const ranges = read("section-ranges");
assert.equal(ranges.ranges[9].last, catalog.sections);
assert.equal(ranges.ranges.length, banks.length);
const checks = {
  normalSpeedSteps: scroll.steps.length,
  normalSpeedLegacySteps: previousRuns.reduce((n, r) => n + r.steps.length, 0),
  medianStepMs: scroll.median,
  distinctFlowerHTML: html.size,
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
assert.equal(checks.workflowSectionVisits, 8424);
assert.equal(checks.downloads, 144);
const report = {
  checks,
  baseline: "794b2d3e61447a5523c28d5ea05faf97800adcbf",
  method:
    "Compare the verified Sidera baseline with Florica's factorized catalog audit. Check each distinct physical edition page in build exists and is nonempty. Compare every Florica, Sidera, Hadal, Prism, Nightline and Pleat page with prerendered HTML byte for byte. Counts exclude tools and directories. Section instances belong to editions. Motion and transition counts are control combinations. Counts above the safe integer limit use exact decimal strings.",
  totals,
  physicalPages: catalog.staticPages,
  counts,
};
fs.writeFileSync("evidence/florica-summary.json", JSON.stringify(report, null, 2) + "\n");
console.log(report);
