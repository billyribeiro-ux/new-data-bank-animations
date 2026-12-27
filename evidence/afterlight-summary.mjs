import assert from "node:assert/strict";
import fs from "node:fs";
import { registerHooks } from "node:module";
const hooks = registerHooks({
  resolve(name, context, next) {
    return next(name.startsWith(".") && !name.endsWith(".ts") ? name + ".ts" : name, context);
  },
});

import { createHash } from "node:crypto";
const { worlds, pages, perWork } = await import("../src/lib/afterlight/catalog.ts");
const { source, banks: currentBanks } = await import("../src/lib/sections.ts");
hooks.deregister();
const banks = currentBanks.slice(0, 22);
const read = (n) => JSON.parse(fs.readFileSync("evidence/" + n + ".json", "utf8"));
const prev = read("motif-summary"),
  report = read("sections"),
  added = read("afterlight-counts"),
  ranges = read("section-ranges");
// Preserve the inventory this report measured as newer banks are appended.
report.results = report.results.slice(0, banks.length);
const sum = (field) => report.results.reduce((n, b) => n + BigInt(b[field]), 0n);
report.staticPages = Number(sum("staticPages"));
report.editions = String(sum("editions"));
report.sections = String(sum("sections"));
ranges.ranges = ranges.ranges.slice(0, banks.length);
ranges.total = ranges.ranges.at(-1).last;
assert.equal(report.source, "build");
assert.equal(added.pages, 1440);
assert.equal(report.staticPages, prev.physicalPages + added.pages);
const totals = {};
for (const [k, v] of Object.entries(prev.totals)) {
  const prior = BigInt(v.total),
    n = BigInt(added[k]) + prior;
  assert(n >= prior * 100n);
  totals[k] = {
    previous: v.total,
    added: added[k],
    total: String(n),
    multiple: Number((10000n * n + prior / 2n) / prior) / 10000,
  };
}
assert.equal(report.editions, totals.editions.total);
assert.equal(report.sections, totals.sections.total);
assert.equal(report.sections, ranges.total);
assert.equal(ranges.ranges.length, 22);
assert.equal(banks.length, 22);
const unique = new Set(),
  html = new Set(),
  covers = new Set(),
  counts = [];
const digest = (path) => createHash("sha256").update(fs.readFileSync(path)).digest("hex");
for (const [i, b] of banks.entries()) {
  const group = report.results[i];
  assert.equal(group.collection, b.name);
  assert.equal(BigInt(group.editions), BigInt(b.count));
  assert.equal(BigInt(group.sections), BigInt(b.sections));
  const step = BigInt(b.count) / BigInt(group.staticPages);
  assert.equal(step * BigInt(group.staticPages), BigInt(b.count));
  for (let j = 0; j < group.staticPages; j++) {
    const url = source(i, BigInt(j) * step).url.split("?")[0] + "index.html";
    assert.ok(!unique.has(url), url);
    unique.add(url);
    const stat = fs.statSync("build" + url);
    assert.ok(stat.isFile() && stat.size > 0, url);
    if (step > 1n)
      assert.equal(
        digest("build" + url),
        digest(".svelte-kit/output/prerendered/pages" + url),
        url,
      );
  }
  counts.push({ collection: b.name, pages: group.staticPages });
}
assert.equal(unique.size, report.staticPages);
assert.deepEqual(counts.slice(0, 16), prev.counts);
for (const { r, labels, key, works } of worlds) {
  const group = report.results[r + 16];
  assert.equal(group.staticPages, 240);
  assert.equal(BigInt(group.editions), pages);
  assert.equal(perWork * 240n, pages);
  assert.deepEqual(Object.keys(group.byLabel), labels);
  for (const n of Object.values(group.byLabel)) assert.equal(BigInt(n), pages);
  for (const [i, work] of works.entries()) {
    const suffix = "/afterlight/" + (r * 240 + i) + ".webp",
      hash = digest("static" + suffix);
    assert.equal(hash, digest("build" + suffix));
    covers.add(hash);
    html.add(digest("build/afterlight/" + key + "/" + work.slug + "/index.html"));
  }
}
assert.equal(covers.size, 1440);
assert.equal(html.size, 1440);
const [routes, workflow, isolated, seq, playback, gallery, lab, samples, transitions] = [
  "afterlight-routes",
  "afterlight",
  "sections-isolation",
  "sections-browser",
  "afterlight-playback",
  "afterlight-gallery",
  "afterlight-return",
  "afterlight-samples",
  "afterlight-cuts",
].map(read);
for (const item of [routes, workflow, isolated, seq, playback, gallery, lab, samples, transitions])
  assert.deepEqual(item.errors, []);
assert.equal(routes.matched, 1648);
assert.equal(routes.legacy.length, 5);
assert.equal(workflow.proofs.length, 120);
assert.equal(workflow.views.length, 3);
assert.equal(workflow.motion.length, 2);
for (const v of workflow.views) {
  assert.equal(v.checks, 3600);
  assert.equal(v.downloads, 48);
  assert.deepEqual(v.examples, []);
}
assert.equal(seq.runs.length, 3);
for (const v of seq.runs) {
  v.sequence = v.sequence.filter((key) => Number(key.split("-")[0]) < banks.length);
  assert.equal(v.sequence.length, 22);
  assert.ok(v.sequence.includes("21-928760463359999999-29"));
}
assert.equal(isolated.views.length, 3);
for (const v of isolated.views) {
  v.checked = banks.reduce((n, b) => n + v.counts[b.key], 0);
  assert.equal(v.checked, 1016);
  for (const w of worlds) assert.equal(v.counts[w.key], 60);
}
assert.equal(lab.results.length, 4);
assert.ok(lab.results.every((row) => row.ratio < 0.01));
assert.equal(playback.views.length, 18);
for (const v of playback.views) {
  assert.equal(v.moving, 240);
  assert.equal(v.edges, 0);
}
assert.equal(gallery.checked, 43200);
assert.equal(gallery.results.length, 180);
assert.equal(new Set(gallery.results.map((x) => x.file)).size, 180);
for (const { file, count } of gallery.results) {
  assert.equal(count, 240);
  assert.equal(
    fs
      .readFileSync("evidence/afterlight-sections/" + file, "utf8")
      .trim()
      .split("\n").length,
    241,
  );
}
assert.equal(samples.distinctPairs, 172800);
assert.equal(samples.results.length, 6);
for (const s of samples.results) {
  assert.equal(s.stationary, 0);
  assert.equal(s.different, 28800);
}
assert.equal(transitions.distinctCss, added.transitionSettings);
assert.equal(transitions.distinctBrowserPairs, 120);
const scroll = read("afterlight-scroll");
assert.equal(scroll.length, 6);
for (const { r, key, labels } of worlds) {
  const run = scroll[r];
  assert.equal(run.bank, key);
  assert.equal(run.steps.length, 58);
  assert.deepEqual(run.errors, []);
  for (const [i, s] of run.steps.entries()) {
    const target = i < 29 ? i + 2 : 58 - i;
    assert.equal(s.to, target);
    assert.equal(s.label, labels[target - 1]);
    assert(s.elapsed > 800);
  }
}
const checks = {
  labelsAcrossCollections: report.results.reduce((a, x) => a + Object.keys(x.byLabel).length, 0),
  distinctStudyHTML: html.size,
  distinctCoverFiles: covers.size,
  pageTitleChecks: routes.matched,
  gallerySectionURLs: gallery.checked,
  sectionFiles: gallery.results.length,
  distinctOpeningFramePairs: samples.distinctPairs,
  normalSpeedSteps: scroll.flatMap((s) => s.steps).length,
  medianStepMs: scroll.map((s) => s.median),
  coverPlayback: playback.views.reduce((a, x) => a + x.moving, 0),
  workflowSectionVisits: workflow.views.reduce((a, x) => a + x.checks, 0),
  downloads: workflow.views.reduce((a, x) => a + x.downloads, 0),
  isolationVisits: isolated.views.reduce((a, x) => a + x.checked, 0),
  transitionSamples: transitions.distinctBrowserPairs,
  nonIdenticalReturns: transitions.nonIdenticalReturns,
  maxReturnRatio: transitions.maxReturnRatio,
  maxLabReturnRatio: Math.max(...lab.results.map((s) => s.ratio)),
};
assert.equal(checks.labelsAcrossCollections, 1891);
const summary = {
  baseline: "9c2e5831b38a6b0e234d1273d8db241da1ba3690",
  method:
    "Add the Afterlight address audit to the Motif totals. Check every physical edition path is unique and nonempty. Compare configurable pages with prerendered HTML. Count distinct hashes of new pages and covers. Count settings independently of physical files. Samples test browser rendering and interaction. Totals use exact decimal strings.",
  physicalPages: unique.size,
  counts,
  totals,
  checks,
};
fs.writeFileSync("evidence/afterlight-summary.json", JSON.stringify(summary, null, 2) + "\n");
console.log(totals, checks);
