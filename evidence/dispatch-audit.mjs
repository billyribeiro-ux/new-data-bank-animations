import {
  sites,
  subjects,
  formats,
  images,
  address,
  editions,
  legacy,
  digest,
  save,
  root,
} from "./dispatch-common.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
import { zipSync, strToU8, unzipSync } from "fflate";
import { createHash } from "node:crypto";
const base = process.argv.includes("--staging") ? ".svelte-kit/output/prerendered/pages" : "build";
const old = JSON.parse(fs.readFileSync("evidence/sections.json", "utf8")).results.find(
  (row) => row.collection === "Originals",
);
assert.equal(old.staticPages, editions.length);
assert.equal(
  old.sections,
  editions.reduce((n, e) => n + e.chapters.length, 0),
);
assert.equal(
  new Set([...editions, ...sites].map((s) => s.name)).size,
  editions.length + sites.length,
);
const all = new Set(),
  raw = new Set(),
  sections = new Map(),
  sequences = new Set(),
  standalone = new Set(),
  covers = new Set(),
  counts = {},
  checks = createHash("sha256");
const quote = (row) => row.map((s) => '"' + String(s).replaceAll('"', '""') + '"').join(",") + "\n";
const full = [quote(["Collection", "Site", "Field", "Format", "Focus", "URL", "Chapters"])];
const header = quote([
  "Site",
  "Field",
  "Format",
  "Focus",
  "Number",
  "Section",
  "Kind",
  "Standalone URL",
  "Full URL",
  "HTML SHA-256",
]);
let n = 0;
for (const e of editions) {
  const url = legacy(e);
  assert(fs.statSync(base + url + "index.html").size > 0, url);
  all.add(url);
  full.push(quote(["Originals", e.name, e.subject, "", "", root + url, e.chapters.length]));
}
for (const path of images) {
  const src = fs.readFileSync("static" + path);
  assert(src.length > 0 && src.toString("ascii", 8, 12) === "WEBP", path);
  if (base === "build") assert.equal(digest(src), digest(fs.readFileSync(base + path)), path);
}
for (const s of sites) {
  const name = address(s),
    line = [s.name, s.field.field, s.format.label, s.topic.subject];
  full.push(quote(["Dispatch", ...line, root + name, s.chapters.length]));
  sequences.add(s.chapters.map((c) => c.type).join(","));
  const fullPage = fs.readFileSync(base + name + "index.html", "utf8");
  assert.equal(s.chapters.length, 24);
  for (let i = -1; i < s.chapters.length; i++) {
    const url = address(s, i),
      chapter = s.chapters[Math.max(0, i)];
    assert(!all.has(url));
    all.add(url);
    const doc = i < 0 ? fullPage : fs.readFileSync(base + url + "index.html", "utf8");
    assert(
      doc.includes('data-site="' + s.slug + '"') &&
        doc.includes('data-part="' + Math.max(1, i + 1) + '"') &&
        doc.includes('data-solo="' + (i >= 0) + '"'),
      url,
    );
    assert.equal(doc.split('class="sheet"').length, 2, url);
    assert(doc.includes('data-kind="' + chapter.type + '"'), url);
    const body = doc.split('class="sheet"')[1].split("</nav>")[0].split("<nav")[0];
    const text = body
      .slice(body.indexOf(">") + 1)
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    assert(text.length > 4 && !text.includes("undefined") && !text.includes("NaN"), url);
    assert(doc.includes("reader-stage"), url);
    if (i === 23) assert(body.includes("<footer") && body.includes("Browse Dispatch"), url);
    const hash = digest(doc);
    assert(!raw.has(hash), url);
    raw.add(hash);
    checks.update(url + " " + hash + "\n");
    if (i < 0) {
      assert(body.includes(s.name), url);
      covers.add(digest(text));
      continue;
    }
    assert(fullPage.includes('href="' + url + '"'), url);
    const marker = "chapter-" + String(i + 1).padStart(2, "0");
    assert(fullPage.includes('id="' + marker + '"'), url);
    assert(doc.includes('href="' + name + "#" + marker + '"'), url);
    standalone.add(digest(text));
    counts[chapter.type] = (counts[chapter.type] ?? 0) + 1;
    if (!sections.has(chapter.type)) sections.set(chapter.type, [header]);
    sections
      .get(chapter.type)
      .push(quote([...line, i + 1, chapter.label, chapter.type, root + url, root + name, hash]));
    n++;
  }
}
assert.equal(covers.size, sites.length);
assert.equal(n, 43200);
assert.equal(all.size, 45200);
assert.equal(sites.length + editions.length, 10 * old.staticPages);
const files = { "websites.csv": strToU8(full.join("")) };
for (const [type, rows] of sections) files["sections/" + type + ".csv"] = strToU8(rows.join(""));
const index = zipSync(files, { mtime: new Date(2026, 11, 27, 0, 0, 0), level: 6 });
for (const [f, a] of Object.entries(unzipSync(index))) assert.equal(digest(files[f]), digest(a));
const report = {
  baseline: "62c3b878d41e01f9a5be09935783a8177c579ff9",
  method:
    "Count named sites in the Originals and Dispatch directories. Check distinct names, paths and production HTML hashes. Verify the correct role, site, section, visible text, menu link and footer in each standalone page. Text fingerprints include the section number and visible words but exclude navigation and images. Counts of pages are separate from design patterns. Other animation collections are outside this directory.",
  previous: { sites: old.staticPages, sections: old.sections },
  added: {
    sites: sites.length,
    sections: n,
    perSite: 24,
    fields: subjects.length,
    topics: new Set(sites.map((s) => s.topic.subject)).size,
    formats: formats.length,
    orders: sequences.size,
    sectionRoles: sections.size,
    uniqueCoverText: covers.size,
    sectionTextFingerprints: standalone.size,
    uniqueFiles: raw.size,
    artworkFiles: images.length,
  },
  combined: {
    sites: full.length - 1,
    sections: n + old.sections,
    siteMultiplier: (full.length - 1) / old.staticPages,
  },
  catalogSha256: digest(index),
  pageDigest: checks.digest("hex"),
  counts,
  fields: subjects.map((s) => ({
    field: s.field,
    sites: sites.filter((t) => s.index === t.field.index).length,
  })),
};
if (base === "build") {
  fs.writeFileSync("evidence/dispatch-directory.zip", index);
  save("audit", report);
}
console.log(base, report.added, report.combined, report.pageDigest);
