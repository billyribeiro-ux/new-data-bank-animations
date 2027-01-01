// Run this after the final release, audits and recordings. No training-label promotion.
import fs from "node:fs";
import { features } from "./lens-features-data.mjs";
import { join, resolve } from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { sites, groups } from "../src/lib/lens/editorial/index.ts";
import { recipes } from "../src/lib/lens/catalog.ts";
import { url, plan } from "../src/lib/lens/score.ts";
import { lensIndex } from "../src/lib/lens/art/camera.ts";
import { finishIds } from "../src/lib/lens/art/finish.ts";
const read = (name) => JSON.parse(fs.readFileSync("evidence/lens-" + name + ".json", "utf8"));
const digest = (data) => createHash("sha256").update(data).digest("hex");
const host = "http://127.0.0.1:4520",
  origin = "http://127.0.0.1:4522";
const local = "build/offline/lens-recordings";
// A clean release checkout may reuse the already verified local binaries.
const binaries = process.env.LENS_ARTIFACT_ROOT ?? ".";
const mediaPath = (file) => resolve(binaries, file);
const groupsByKey = new Set(recipes.map((r) => r.key));
assert.equal(groupsByKey.size, 600);
const report = read("build"),
  art = read("art"),
  audit = read("audit"),
  studies = read("studies"),
  clips = read("record").results,
  scan = read("similarity"),
  validations = read("revalidation").summary,
  sweep = read("sweep").reports,
  independent = read("features").reports;
assert.equal(validations.original.passedRuns, 80);
assert.equal(validations.bankVerdictsMatched, 20);
assert.equal(validations.original.sharedPagePass, 20);
assert.equal(validations.original.reducedPendingRAF, 0);
assert.deepEqual(read("playback").errors, []);
assert.deepEqual(
  sweep.map((e) => e.checked),
  [500, 20, 20],
);
assert.equal(scan.copy.titleAndBody.distinct, 12000);
assert.equal(scan.totals.rawFiles.distinct, 500);
assert.equal(clipCount(), 500);
function clipCount() {
  return clips.filter((c) => c.trustedWheelEvents > 0 && c.lastPosition >= 22.999).length;
}
assert.deepEqual(
  report.features,
  features.map((f) => f.slug),
);
assert.deepEqual(
  independent.map((e) => e.engine),
  ["chromium", "firefox", "webkit"],
);
for (const e of [...sweep, ...independent]) assert.deepEqual(e.errors, []);
for (const r of independent)
  for (const f of features) {
    assert.deepEqual(
      r.tests.find((t) => t.slug === f.slug).sections,
      f.sections.map((s) => s.name),
    );
  }
const releases = features.map((f) => ({
  ...f,
  route: host + f.route,
  sections: f.sections.map((row) => ({ ...row, url: host + row.url })),
  cover: "static/lens/features/" + f.slug + ".jpg",
}));
assert.equal(
  studies.results.reduce((sum, k) => sum + k.checked, 0),
  600,
);
assert.equal(studies.errors.length, 0);
assert.equal(audit.totals.horizontalOverflow, 0);
assert.equal(audit.totals.positions, 12000);
assert.equal(audit.errors.length, 0);
assert.equal(digest(fs.readFileSync(mediaPath("build/offline/lens-dist/lens.zip"))), report.sha256);
assert.equal(new Set(clips.map((c) => c.sha256)).size, 500);
const dry = !process.argv.includes("--export");
const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const rev = dry ? "preview" : git("rev-parse", "HEAD");
if (!dry) {
  assert.equal(git("status", "--porcelain"), "");
  assert.equal(
    git("remote", "get-url", "origin"),
    "https://github.com/billyribeiro-ux/new-data-bank-animations.git",
  );
}
const stories = [],
  references = [],
  texts = [],
  dictionary = new Map(),
  links = new Set();
const motions = recipes.map((r) => ({
  ...r,
  preview: host + "/lens/studio/?sample=" + r.key,
  source:
    "src/lib/lens/" +
    (r.kind === "Camera" ? "art/camera.ts" : r.kind === "Shader" ? "art/finish.ts" : "score.ts"),
}));
const index = [];
for (const s of sites) {
  const clip = clips.find((c) => c.url === host + url(s));
  assert(clip);
  assert.equal(clip.path, local + "/" + s.slug + ".mp4");
  assert.equal(clip.sha256, digest(fs.readFileSync(mediaPath(clip.path))));
  assert.deepEqual(
    clip.chapters,
    Array.from({ length: 24 }, (_, i) => i + 1),
  );
  const poster = art.results[s.id];
  assert.equal(digest(fs.readFileSync("static/lens/" + s.slug + ".webp")), poster.sha256);
  const camera = "camera-" + lensIndex(s) + "-0",
    shaders = finishIds(s).map((v, i) => "shader-" + i + "-" + v);
  assert([camera, ...shaders].every((k) => groupsByKey.has(k)));
  const match = scan.results[s.id];
  assert.equal(match.sha256, poster.sha256);
  assert.equal(match.slug, s.slug);
  const film = {
    id: s.id,
    name: s.name,
    slug: s.slug,
    discipline: groups[s.group],
    variant: s.variant,
    colors: s.colors,
    camera,
    shaders,
    material: poster.shader,
    live: host + url(s),
    poster: "static/lens/" + s.slug + ".webp",
    posterHash: poster.sha256,
    capture: origin + "/" + s.slug + ".mp4",
    captureHash: clip.sha256,
    recording: "wheel",
    posterFrame: match.posterFrame,
    posterReview: {
      nearest: match.nearest,
      correlation: match.similarity,
      flagged: match.flagged,
      novelty: match.novelty,
    },
    structure: match.structureId,
  };
  stories.push(film);
  index.push(
    '<a href="' +
      s.slug +
      '.mp4"><img loading="lazy" src="' +
      host +
      "/" +
      film.poster.slice("static/".length) +
      '" alt=""><b>' +
      s.name +
      "</b><small>" +
      film.discipline +
      " · " +
      "Wheel capture" +
      "</small></a>",
  );
  for (const [n, sec] of s.sections.entries()) {
    const key = digest(JSON.stringify(sec));
    if (!dictionary.has(key)) {
      dictionary.set(key, texts.length);
      texts.push({ id: texts.length, ...sec });
    }
    const h = plan(s, n),
      presets = [
        "transition-" + h.form + "-" + h.move,
        "scroll-" + h.track + "-" + h.tempo,
        "type-" + h.type + "-" + h.rhythm,
      ];
    assert(presets.every((k) => groupsByKey.has(k)));
    const solo = host + url(s, n, true);
    links.add(solo);
    references.push({
      project: s.id,
      position: n + 1,
      copy: dictionary.get(key),
      presets,
      solo,
      full: host + url(s, n),
    });
  }
}
assert.equal(links.size, 12000);
assert.equal(texts.length, report.stats.uniqueTitleAndBodyPairs);
const files = new Map(
  Object.entries({
    features: releases,
    projects: stories,
    positions: references,
    studies: motions,
    copy: texts,
  }),
);
const hashes = {},
  sizes = {};
for (const [k, rows] of files) {
  const data = rows.map((r) => JSON.stringify(r)).join("\n") + "\n";
  hashes[k] = digest(data);
  sizes[k] = rows.length;
}
const manifest = {
  collection: "Lens",
  revision: rev,
  repository: "https://github.com/billyribeiro-ux/new-data-bank-animations",
  release: report.sha256,
  kind: "motion project corpus",
  counts: sizes,
  featureSections: releases.reduce((n, f) => n + f.sections.length, 0),
  legacyRevision: "4d8e09619ab3aec9557ccd77d78979e02c969eeb",
  legacyRepository: "https://github.com/billyribeiro-ux/sakae-anime",
  posterReview:
    "See evidence/lens-similarity.json for the correlation threshold and limits of the within-catalogue novelty heuristic.",
  replaces: "lens-4967e8052fb0",
  sha256: hashes,
  media:
    "Originals in project repository, local playback via lens-serve.mjs and lens-recordings. No duplicated assets or symlinks.",
  checks:
    "See evidence/lens-*.json at revision. This is a project dataset, with no model training or gold-label changes.",
};
if (!dry) {
  const bank = resolve(process.env.LENS_PROJECTS_DIR ?? "../model-data-bank/projects");
  assert(fs.statSync(bank).isDirectory());
  assert.equal(fs.realpathSync(bank), bank);
  const dest = join(bank, "lens-" + rev.slice(0, 12));
  fs.mkdirSync(dest);
  for (const [k, rows] of files) {
    const file = join(dest, k + ".jsonl");
    fs.writeFileSync(file, rows.map((r) => JSON.stringify(r)).join("\n") + "\n", { flag: "wx" });
    const buf = fs.readFileSync(file);
    assert.equal(digest(buf), hashes[k]);
    assert.equal(
      buf
        .toString()
        .trim()
        .split("\n")
        .map((row) => JSON.parse(row)).length,
      sizes[k],
    );
  }
  fs.writeFileSync(join(dest, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n", {
    flag: "wx",
  });
  console.log(dest);
}
fs.writeFileSync(
  mediaPath(join(local, "index.html")),
  '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><meta charset="utf-8"><title>Lens · Recordings</title><style>body{background:#111;color:#fff9ed;font:16px system-ui;margin:5vw}h1{font:clamp(42px,6vw,100px)/1 Georgia;letter-spacing:-.06em}main{display:grid;gap:2rem 1rem;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr))}a{color:inherit;text-decoration:none}b,small{display:block;margin-top:.3em}img{width:100%;aspect-ratio:1.765}a:hover{color:#ff785a}</style><a href="' +
    host +
    '/lens/">← Lens</a><h1>Scroll recordings</h1><p>500 wheel captures · 24 chapters each</p><main>' +
    index.join("") +
    "</main>",
);
console.log(manifest);
