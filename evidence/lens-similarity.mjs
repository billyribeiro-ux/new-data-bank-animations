// Run from the repository root with Node and FFmpeg. No server is needed.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { sites } from "../src/lib/lens/editorial/index.ts";
import { arcs } from "../src/lib/lens/editorial/arcs.ts";
import { briefs } from "../src/lib/lens/editorial/briefs.ts";
import { plan } from "../src/lib/lens/score.ts";

import { descriptors as decode, correlation } from "./lens-descriptors.mjs";
const threshold = 0.95;
const round = (n) => +n.toFixed(8);
const files = decode("static/lens");
assert.equal(files.size, 500);
assert.deepEqual([...files.keys()], sites.map((s) => s.slug + ".webp").sort());
const art = JSON.parse(readFileSync("evidence/lens-art.json"));
const selected = art.results.filter((row) => row.posterFrame).length;
const baseline = selected
  ? JSON.parse(readFileSync("evidence/lens-frames.json")).baseline
  : undefined;
if (baseline) assert.equal(baseline.threshold, threshold);
const hashes = sites.map(({ slug }) =>
  createHash("sha256")
    .update(readFileSync("static/lens/" + slug + ".webp"))
    .digest("hex"),
);
const descriptors = sites.map(({ slug }) => files.get(slug + ".webp"));
const neighbours = sites.map(() => ({ i: -1, r: -Infinity }));
const sensitivity = [0.9, threshold, 0.97].map((cutoff) => ({ cutoff, pairs: 0 }));
const flags = [];
let pairs = 0;
for (let i = 0; i < sites.length; i++) {
  for (let j = i + 1; j < sites.length; j++) {
    const r = correlation(descriptors[i], descriptors[j]);
    if (r > neighbours[i].r) neighbours[i] = { i: j, r };
    if (r > neighbours[j].r) neighbours[j] = { i, r };
    for (const row of sensitivity) if (r >= row.cutoff) row.pairs++;
    if (r >= threshold)
      flags.push({
        a: sites[i].slug,
        b: sites[j].slug,
        similarity: round(r),
        sameGroup: sites[i].group === sites[j].group,
      });
    pairs++;
  }
}
assert.equal(pairs, (sites.length * (sites.length - 1)) / 2);
flags.sort((a, b) => b.similarity - a.similarity);

function frequencies(keys) {
  const counts = new Map();
  for (const key of keys) counts.set(key, (counts.get(key) ?? 0) + 1);
  return counts;
}
function reuse(keys) {
  const counts = frequencies(keys);
  const repeated = Array.from(counts.values()).filter((n) => n > 1);
  return {
    total: keys.length,
    distinct: counts.size,
    repeatedValues: repeated.length,
    sharedOccurrences: repeated.reduce((a, b) => a + b, 0),
    excessOccurrences: keys.length - counts.size,
    mostUses: Math.max(...counts.values()),
  };
}
const pair = ({ title, body }) => JSON.stringify([title, body]);
const positions = sites.flatMap((s) => s.sections);
const storyCopy = sites.map((s) => s.sections.map(pair));
const copyCounts = frequencies(storyCopy.flat());
const copy = {
  titles: reuse(positions.map((p) => p.title)),
  bodies: reuse(positions.map((p) => p.body)),
  titleAndBody: reuse(storyCopy.flat()),
  entireStories: reuse(storyCopy.map((rows) => JSON.stringify(rows))),
};
const briefsById = briefs.flatMap((group) => group.split("\n"));
const templatesByStory = sites.map((s) => {
  // Confirm that the active source template actually expands to the displayed
  // chapter. The project brief and custom ending replace the two bookends.
  const motifs = Array.from(briefsById[s.id].matchAll(/\[([^\]]+)\]/g), (m) => m[1]);
  assert.equal(motifs.length, 2);
  const rows = arcs[s.group].split("\n");
  assert.equal(rows.length, s.sections.length - 1);
  return rows.slice(0, -1).map((line, i) => {
    const [title, body] = line.split("|");
    const expand = (value) => value.replace(/@|~/g, (token) => motifs[token === "@" ? 0 : 1]);
    assert.deepEqual({ title: expand(title), body: expand(body) }, s.sections[i + 1], s.slug);
    return { title, body };
  });
});
const normalized = templatesByStory.map((rows, i) => [
  storyCopy[i][0],
  ...rows.map(pair),
  storyCopy[i].at(-1),
]);
const normalizedCounts = frequencies(normalized.flat());
const templates = {
  chapters:
    "Chapters 2 through 23 use the source rows of arcs.ts with @ and ~ retained. The full normalized count preserves each actual opening and ending.",
  interiorBodies: reuse(templatesByStory.flat().map((p) => p.body)),
  interiorPairs: reuse(templatesByStory.flat().map(pair)),
  allPairs: reuse(normalized.flat()),
};
const structures = templatesByStory.map((rows) => JSON.stringify(rows.map(pair)));
const structureKeys = Array.from(new Set(structures));
const structure = {
  chapterCounts: reuse(sites.map((s) => s.sections.length)),
  orderedInteriorTemplates: reuse(structures),
  orderedTitlesAfterOpening: reuse(
    sites.map((s) => JSON.stringify(s.sections.slice(1).map((p) => p.title))),
  ),
  orderedMotionPlans: reuse(sites.map((s) => JSON.stringify(s.sections.map((_, i) => plan(s, i))))),
};
const fileCounts = frequencies(hashes);
const results = sites.map((s, index) => {
  const { i, r } = neighbours[index];
  const distance = Math.sqrt(2 - 2 * r);
  return {
    slug: s.slug,
    posterFrame: art.results[index].posterFrame ?? { chapter: 1, time: 0 },
    sha256: hashes[index],
    nearest: sites[i].slug,
    similarity: round(r),
    distance: round(distance),
    novelty: round(distance / 2),
    flagged: r >= threshold,
    sameGroup: s.group === sites[i].group,
    rawDuplicate: fileCounts.get(hashes[index]) > 1,
    sharedCopyPositions: storyCopy[index].filter((key) => copyCounts.get(key) > 1).length,
    sharedTemplatePositions: normalized[index].filter((key) => normalizedCounts.get(key) > 1)
      .length,
    structureId: structureKeys.indexOf(structures[index]),
  };
});
const totals = {
  posters: files.size,
  openingFrames: files.size - selected,
  selectedFrames: selected,
  pairs,
  rawFiles: reuse(hashes),
  flaggedPairs: flags.length,
  flaggedPosters: results.filter((s) => s.flagged).length,
  crossGroupFlags: flags.filter((f) => !f.sameGroup).length,
  sameGroupNearest: results.filter((s) => s.sameGroup).length,
  meanNovelty: round(results.reduce((sum, s) => sum + s.novelty, 0) / results.length),
};
assert.equal(new Set(flags.flatMap((f) => [f.a, f.b])).size, totals.flaggedPosters);
const method = {
  ffmpeg: execFileSync("ffmpeg", ["-version"], { encoding: "utf8" }).split("\n")[0],
  scope:
    "One gallery poster per project. The opening is chapter 1 at time zero. Selected posters use other chapter poses and elapsed seconds from the same artwork. This comparison cannot establish creative originality or assess motion, interactions or the full film.",
  descriptor:
    "Area-average RGB to 32 × 18, convert to BT.601 luma, subtract the poster mean and normalize to unit length. Similarity is Pearson correlation across aligned pixels.",
  nearest:
    "Highest correlation among all other posters. Ties use catalogue order. Distance is Euclidean on the normalized vectors, sqrt(2 − 2 × similarity).",
  threshold,
  flags:
    "Review pairs at or above the threshold before rounding. Similar composition can trigger a flag despite color changes. Shifts and crops may hide reuse.",
  novelty:
    "Heuristic visual novelty equals nearest distance divided by two, bounded from 0 to 1. Lower scores indicate more similar luminance patterns within this catalogue.",
  reuse:
    "Repeated values occur more than once. Shared occurrences include every use of each repeated value. Excess occurrences exclude the first use. Raw files use SHA-256. Exact copy comparisons preserve case and punctuation.",
  structureId:
    "Zero-based index of the ordered chapter 2–23 template sequence in first-appearance order. Motion plans compare all 24 score.plan results.",
};
const report = {
  method,
  baseline: baseline?.totals,
  totals,
  sensitivity,
  copy,
  templates,
  structure,
  flags,
  results,
};
writeFileSync("evidence/lens-similarity.json", JSON.stringify(report, null, 2) + "\n");
console.log({ totals, sensitivity, copy, templates, structure });
