import { unzipSync } from "fflate";
import assert from "node:assert/strict";
import fs from "node:fs";
import { registerHooks } from "node:module";
const hooks = registerHooks({
  resolve(name, context, next) {
    return next(name.startsWith(".") && !name.endsWith(".ts") ? name + ".ts" : name, context);
  },
});

import { createHash } from "node:crypto";
export async function verify({ collection, previous, baseline, labelsExpected, isolatedPerSize }) {
  const { worlds, pages, perWork } = await import("../src/lib/" + collection + "/catalog.ts");
  const { source, sectionFor, banks: allBanks } = await import("../src/lib/sections.ts");
  hooks.deregister();
  const wild = collection === "wildlight",
    gem = wild || collection === "vitrine",
    race = gem || collection === "overdrive",
    isTown = collection === "cutaway" || race;
  const read = (n) => JSON.parse(fs.readFileSync("evidence/" + n + ".json", "utf8"));
  const prev = read(previous + "-summary"),
    report = read("sections"),
    added = read(collection + "-counts"),
    ranges = read("section-ranges");
  const offset = prev.counts.length,
    size = worlds[0].labels.length,
    banks = allBanks.slice(0, offset + worlds.length),
    current = banks.length === allBanks.length;
  if (!current) {
    report.results = report.results.slice(0, banks.length);
    const sum = (field) => report.results.reduce((n, b) => n + BigInt(b[field]), 0n);
    report.staticPages = Number(sum("staticPages"));
    report.editions = String(sum("editions"));
    report.sections = String(sum("sections"));
    ranges.ranges = ranges.ranges.slice(0, banks.length);
    ranges.total = ranges.ranges.at(-1).last;
  }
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
  assert.equal(ranges.ranges.length, offset + worlds.length);
  assert.equal(banks.length, offset + worlds.length);
  const pathSections = [];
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
    let chapterCount = 0;
    const paths = createHash("sha256");
    const step = BigInt(b.count) / BigInt(group.staticPages);
    assert.equal(step * BigInt(group.staticPages), BigInt(b.count));
    for (let j = 0; j < group.staticPages; j++) {
      const id = BigInt(j) * step,
        book = source(i, id),
        url = book.url.split("?")[0] + "index.html";
      if (collection === "nocturne" || isTown) {
        const seen = new Set();
        for (let s = 0; s < book.labels.length; s++) {
          const chapter = sectionFor(book, i, id, s);
          assert.ok(chapter.url.endsWith("section=" + (s + 1)));
          assert.equal(chapter.url.split("?")[0] + "index.html", url);
          seen.add(chapter.url);
          paths.update(chapter.url + "\n");
        }
        assert.equal(seen.size, book.labels.length);
        chapterCount += seen.size;
      }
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
    if (collection === "nocturne" || isTown) {
      assert.equal(BigInt(chapterCount) * step, BigInt(group.sections));
      pathSections.push({
        bank: b.key,
        pages: group.staticPages,
        sections: chapterCount,
        urlDigest: paths.digest("hex"),
      });
    }
    counts.push({ collection: b.name, pages: group.staticPages });
  }
  assert.equal(unique.size, report.staticPages);
  assert.deepEqual(counts.slice(0, offset), prev.counts);
  for (const { r, labels, key, works } of worlds) {
    const group = report.results[r + offset];
    assert.equal(group.staticPages, 240);
    assert.equal(BigInt(group.editions), pages);
    assert.equal(perWork * 240n, pages);
    assert.deepEqual(Object.keys(group.byLabel), labels);
    for (const n of Object.values(group.byLabel)) assert.equal(BigInt(n), pages);
    for (const [i, work] of works.entries()) {
      const suffix = "/" + collection + "/" + (r * 240 + i) + ".webp",
        hash = digest("static" + suffix);
      assert.equal(hash, digest("build" + suffix));
      covers.add(hash);
      html.add(digest("build/" + collection + "/" + key + "/" + work.slug + "/index.html"));
    }
  }
  assert.equal(covers.size, 1440);
  assert.equal(html.size, 1440);
  const [routes, workflow, isolated, seq, playback, gallery, lab, samples, transitions] = [
    collection + "-routes",
    collection,
    "sections-isolation",
    "sections-browser",
    collection + "-playback",
    collection + "-gallery",
    collection + "-return",
    collection + "-samples",
    collection + "-cuts",
  ].map(read);
  for (const item of [
    routes,
    workflow,
    isolated,
    seq,
    playback,
    gallery,
    lab,
    samples,
    transitions,
  ])
    assert.deepEqual(item.errors, []);
  assert.equal(routes.matched, isTown ? 1649 : 1648);
  assert.equal(routes.legacy.length, 5);
  assert.equal(workflow.proofs.length, 120);
  assert.equal(workflow.views.length, 3);
  assert.equal(workflow.motion.length, 2);
  for (const v of workflow.views) {
    assert.equal(v.checks, size * 120);
    assert.equal(v.downloads, 96);
    assert.deepEqual(v.examples, []);
  }
  assert.equal(seq.runs.length, 3);
  for (const v of seq.runs) {
    if (!current) v.sequence = v.sequence.filter((k) => Number(k.split("-")[0]) < banks.length);
    assert.equal(v.sequence.length, offset + worlds.length);
    assert.ok(v.sequence.includes([banks.length - 1, pages - 1n, size - 1].join("-")));
  }
  assert.equal(isolated.views.length, 3);
  for (const v of isolated.views) {
    if (!current) v.checked = banks.reduce((n, b) => n + v.counts[b.key], 0);
    assert.equal(v.checked, isolatedPerSize);
    for (const w of worlds) assert.equal(v.counts[w.key], size * 2);
  }
  assert.equal(lab.results.length, 4);
  assert.ok(lab.results.every((row) => row.ratio < 0.01));
  assert.equal(playback.views.length, 18);
  for (const v of playback.views) {
    assert.equal(v.moving, 240);
    assert.equal(v.edges, 0);
  }
  assert.equal(gallery.checked, 1440 * size);
  assert.equal(gallery.results.length, worlds.length * size);
  assert.equal(new Set(gallery.results.map((x) => x.file)).size, worlds.length * size);
  for (const { file, count } of gallery.results) {
    assert.equal(count, 240);
    assert.equal(
      fs
        .readFileSync("evidence/" + collection + "-sections/" + file, "utf8")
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
  const scroll = read(collection + "-scroll");
  assert.equal(scroll.length, 6);
  for (const { r, key, labels } of worlds) {
    const run = scroll[r];
    assert.equal(run.bank, key);
    assert.equal(run.steps.length, 2 * (size - 1));
    assert.deepEqual(run.errors, []);
    for (const [i, s] of run.steps.entries()) {
      const target = i < size - 1 ? i + 2 : 2 * (size - 1) - i;
      assert.equal(s.to, target);
      assert.equal(s.label, labels[target - 1]);
      assert(s.elapsed > 800);
    }
  }
  const indexed = read(collection + "-index");
  assert.equal(indexed.rows, 172800 * size);
  assert.equal(indexed.groups.length, worlds.length * size);
  assert.equal(indexed.editions, samples.distinctPairs);
  const checks = {
    indexedSectionAddresses: indexed.rows,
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
  if (collection === "nocturne" || isTown) {
    const controls = read(collection + "-controls"),
      embeds = read(collection + "-embeds");
    assert.equal(controls.result.length, 6);
    assert.equal(controls.frames, wild ? 3198 : gem ? 3066 : race ? 2934 : isTown ? 2802 : 2670);
    for (const group of controls.result) {
      assert.equal(group.checks.length, wild ? 27 : gem ? 25 : race ? 23 : isTown ? 21 : 19);
      for (const a of group.checks) assert.equal(a.images, a.settings);
    }
    assert.deepEqual(embeds.errors, []);
    assert.deepEqual(
      embeds.results.map((x) => x.bank),
      worlds.map((w) => w.key).sort(),
    );
    for (const e of embeds.results) assert.equal(e.checked, size);
    const sumSections = (groups) => groups.reduce((n, b) => n + b.sections, 0);
    checks.physicalSectionIndex = {
      method:
        "One edition per physical page. Enumerate chapter URLs in page and section order with all query controls set to zero. Verify unique paths across the collection and unique URLs within each page. Each digest covers relative URLs with an LF after each.",
      previous: sumSections(pathSections.slice(0, offset)),
      added: sumSections(pathSections.slice(offset)),
      total: sumSections(pathSections),
      collections: pathSections,
    };
    assert.equal(checks.physicalSectionIndex.added, gallery.checked);
    assert.equal(
      checks.physicalSectionIndex.total,
      wild ? 3302896 : gem ? 3242416 : race ? 3184816 : isTown ? 3130096 : 3078256,
    );
    checks.controlFrames = controls.frames;
    checks.htmlEmbeds = embeds.results.reduce((n, v) => n + v.checked, 0);
  }
  if (isTown) {
    const physical = read("sections-physical");
    assert.equal(physical.sha256, digest("evidence/sections-physical.zip"));
    if (!current) {
      physical.physicalSectionIndex = physical.physicalSectionIndex.slice(0, banks.length);
      physical.sections = physical.physicalSectionIndex.reduce((n, s) => n + s.sections, 0);
      let csv = 0;
      unzipSync(fs.readFileSync("evidence/sections-physical.zip"), {
        filter: ({ name }) => {
          if (banks.some((b) => name.startsWith(b.key + "/")) && name.endsWith(".csv")) csv++;
          return false;
        },
      });
      physical.csvFiles = csv;
    }
    assert.deepEqual(physical.physicalSectionIndex, pathSections);
    assert.equal(physical.sections, checks.physicalSectionIndex.total);
    assert.equal(physical.boundaries, 2 * allBanks.length);
    checks.physicalCSVFiles = physical.csvFiles;
    const plans = read(collection + "-plans"),
      finder = read(collection + "-finder"),
      archives = read(collection + "-archives");
    assert.equal(
      plans.count,
      wild ? 49766400000000 : gem ? 414720000000 : race ? 3456000000 : 28800000,
    );
    if (race) {
      assert.equal(plans.urlChecks, wild ? 49707360 : gem ? 49536000 : 28972800);
      assert.equal(plans.count, prev.checks.numberedPlans * 120);
      assert.equal(plans.sections, wild ? 2090188800000000 : gem ? 16588800000000 : 131328000000);
      checks.runUrlChecks = plans.urlChecks;
      assert.deepEqual(
        indexed.archives.map((x) => x.key),
        worlds.map((w) => w.key),
      );
      for (const a of indexed.archives) {
        assert.equal(a.files, size);
        assert.equal(a.rows, 240 * 120 * size);
        assert.equal(digest(a.filename), a.sha256);
      }
      checks.variantCSVFiles = indexed.archives.reduce((n, a) => n + a.files, 0);
      assert.equal(physical.csvFiles, wild ? 1853 : gem ? 1601 : 1361);
      const exported = read(
        wild
          ? "wildlight-journey-sections"
          : gem
            ? "vitrine-piece-sections"
            : "overdrive-run-sections",
      );
      assert.equal(exported.last, plans.sections);
      assert.equal(exported.boundaries, 12);
      checks.testedRunPositions = exported.checked;
    }
    assert.equal(plans.sections, plans.count * size);
    assert.deepEqual(
      (plans.series ?? plans.districts).map((x) => x.key),
      worlds.map((w) => w.key),
    );
    assert.equal(archives.total, gallery.checked);
    assert.deepEqual(
      archives.results.map((x) => x.key),
      worlds.map((w) => w.key),
    );
    for (const a of archives.results) {
      assert.equal(a.sha256, digest(a.filename));
      assert.equal(a.files, 240 * size);
    }
    assert.deepEqual(finder.errors, []);
    assert.equal(finder.views.length, 3);
    for (const v of finder.views) {
      assert.equal(v.downloads, size);
      if (race) assert.equal(v.html, size);
      assert(v.verified > 0);
    }
    checks.numberedPlans = plans.count;
    checks.numberedPlanSections = plans.sections;
    checks.archivedHTML = archives.total;
    checks.finderChecks = finder.views.reduce((s, v) => s + v.verified, 0);
  }
  if (gem) {
    const books = read(collection + "-books"),
      offline = read(collection + "-offline");
    assert.deepEqual(pathSections.slice(0, offset), prev.checks.physicalSectionIndex.collections);
    assert.equal(books.player, digest("static/" + collection + "/player.js"));
    assert.equal(books.files.length, 1440);
    let count = 0,
      bytes = 0;
    for (const book of books.files) {
      assert.equal(book.first, count + 1);
      assert.equal(book.last, count + (wild ? 400 : 16200));
      assert.equal(book.sha256, digest(book.filename));
      count = book.last;
      bytes += fs.statSync(book.filename).size;
    }
    assert.equal(count, books.documents);
    assert.equal(bytes, books.bytes);
    assert.equal(count * size, books.sections);
    assert.deepEqual(offline.errors, []);
    assert.deepEqual(
      offline.results.map((x) => x.key),
      worlds.map((w) => w.key),
    );
    for (const z of offline.results) {
      assert.equal(z.sha256, digest(z.file));
      assert.equal(z.sections, 240 * size);
      assert.equal(z.chapterFilesOpened, size);
    }
    checks.offlineDocuments = count;
    checks.offlineChapterElements = books.sections;
    if (wild) {
      const ledger = read("wildlight-ledger"),
        requests = read("wildlight-trails"),
        members = read("wildlight-members");
      assert.equal(members.baseline, baseline);
      assert.equal(members.newChapters, books.sections);
      assert.equal(members.verifiedTars, books.files.length);
      assert.equal(members.baselineCount, 221964);
      assert.equal(members.total, members.baselineCount + members.newChapters);
      assert(members.total >= 100 * members.baselineCount);
      assert.equal(ledger.files.length, 1440);
      let n = 0;
      for (const entry of ledger.files) {
        assert.equal(n + 1, entry.first);
        assert.equal(digest(entry.path), entry.sha256);
        n += 1843200;
        assert.equal(n, entry.last);
      }
      assert.equal(ledger.records, n);
      assert.equal(ledger.sections, n * size);
      assert.equal(requests.full, 2880);
      assert.equal(requests.singles, gallery.checked);
      assert.equal(requests.port, 4480);
      assert.deepEqual(requests.errors, []);
      assert.equal(digest("build/wildlight/player.js"), books.player);
      checks.storedTrails = n;
      checks.trailChapterPositions = ledger.sections;
      checks.trailHttpSamples = { full: requests.full, individual: requests.singles };
      checks.separateChapterFiles = {
        baseline: members.baselineCount,
        added: members.newChapters,
        combined: members.total,
        multiple: members.multiple,
        method:
          "Exclude convenience ZIP copies and new online wrappers. Count individual archive members including previous embedded chapters.",
      };
      checks.archivedFullDocuments = prev.checks.offlineDocuments + count;
      checks.earlyMotion = lab.results.map((a) => a.early.mean);
      checks.extendedMotion = lab.results.map((a) => a.forward.mean);
      checks.offlineChapterFiles = books.sections;
      checks.offlineZipSamples = offline.results.reduce((s, z) => s + z.sections, 0);
    } else {
      checks.offlineChapterFiles = offline.results.reduce((s, z) => s + z.sections, 0);
      checks.liveAndPackedDocuments = unique.size + count;
      checks.documentsPerPreviousLivePage = checks.liveAndPackedDocuments / prev.physicalPages;
      assert(checks.liveAndPackedDocuments >= 100 * prev.physicalPages);
    }
  }
  assert.equal(checks.labelsAcrossCollections, labelsExpected);
  const title = (s) => s[0].toUpperCase() + s.slice(1);
  const summary = {
    baseline,
    method:
      "Add the " +
      title(collection) +
      " address audit to the " +
      title(previous) +
      " totals. Check every physical edition path is unique and nonempty. Compare configurable pages with prerendered HTML. Count distinct hashes of new pages and covers. Count settings independently of physical files. Samples test browser rendering and interaction. Totals use exact decimal strings.",
    physicalPages: unique.size,
    counts,
    totals,
    checks,
  };
  fs.writeFileSync(
    "evidence/" + collection + "-summary.json",
    JSON.stringify(summary, null, 2) + "\n",
  );
  console.log(totals, checks);
}
