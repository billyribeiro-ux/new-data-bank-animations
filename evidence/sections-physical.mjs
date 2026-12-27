import assert from "node:assert/strict";
import fs from "node:fs";
import { spawn, execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { createInterface } from "node:readline";
import { once } from "node:events";
const script = "evidence/sections.mjs";
import { zipSync, unzipSync, strToU8 } from "fflate";
const read = (n) => JSON.parse(fs.readFileSync("evidence/" + n + ".json", "utf8"));
const ranges = read("section-ranges").ranges;
const inventory = read("sections");
assert.equal(inventory.source, "build");
const collections = inventory.results.map(({ editions, sections, staticPages }, j) => ({
  bank: ranges[j].bank,
  pages: staticPages,
  sections: Number((BigInt(sections) * BigInt(staticPages)) / BigInt(editions)),
}));
const index = { collections, total: collections.reduce((a, b) => a + b.sections, 0) };
const files = {},
  chunks = new Map();
const quote = (s) => '"' + s.replaceAll('"', '""') + '"';
const proc = spawn(
  process.execPath,
  [script, "--physical", "--from-section", "1", "--limit", String(index.total + 1)],
  { stdio: ["ignore", "pipe", "inherit"] },
);
const done = once(proc, "close");
const lines = createInterface({ input: proc.stdout, crlfDelay: Infinity });
let count = 0,
  i = 0,
  offset = 0,
  hash = createHash("sha256");
const boundaries = new Map();
for await (const line of lines) {
  const row = JSON.parse(line),
    group = index.collections[i];
  assert.equal(row.bank, group.bank);
  assert.equal(row.sectionId, String(++count));
  if (!offset || offset === group.sections - 1) boundaries.set(count, row);
  assert(row.url.startsWith("http://127.0.0.1:4480/"));
  if (!chunks.has(row.section)) chunks.set(row.section, ["Physical position,Section,Label,URL\n"]);
  chunks
    .get(row.section)
    .push(row.sectionId + "," + row.section + "," + quote(row.label) + "," + quote(row.url) + "\n");
  hash.update(row.url.slice("http://127.0.0.1:4480".length) + "\n");
  if (++offset === group.sections) {
    group.urlDigest = hash.digest("hex");
    for (const [chapter, records] of chunks) {
      const path = group.bank + "/" + String(chapter).padStart(2, "0") + ".csv";
      files[path] = strToU8(records.join(""));
    }
    chunks.clear();
    hash = createHash("sha256");
    i++;
    offset = 0;
  }
}
assert.equal((await done)[0], 0);
assert.equal(count, index.total);
assert.equal(i, index.collections.length);
const run = (...args) =>
  execFileSync(process.execPath, [script, "--physical", ...args], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
for (const [n, row] of boundaries)
  assert.deepEqual(JSON.parse(run("--from-section", String(n))), row);
assert.throws(() => run("--from-section", String(count + 1)), /No matching sections/);
for (const arg of ["--plan", "--edition", "--run"])
  assert.throws(() => run(arg, "1"), /Select --physical/);
const sample = run("--bank", "boreal", "--section", "42", "--format", "csv", "--limit", "241")
  .trim()
  .split("\n");
assert.equal(sample.length, 241);
assert(sample.slice(1).every((x) => x.includes("section=42")));
const archive = zipSync(files, { level: 6, mtime: new Date(2000, 0, 1) });
assert(archive.length < 100000000);
const unpacked = unzipSync(archive);
assert.deepEqual(Object.keys(unpacked).sort(), Object.keys(files).sort());
for (const [path, buf] of Object.entries(files)) assert.deepEqual(unpacked[path], buf, path);
fs.writeFileSync("evidence/sections-physical.zip", archive);
const report = {
  sha256: createHash("sha256").update(archive).digest("hex"),
  csvFiles: Object.keys(files).length,
  physicalSectionIndex: collections,
  method:
    "Stream physical section records through the CLI, hash ordered relative URLs by collection and verify decompressed CSVs by chapter position. The Wildlight summary checks the URL hashes against the build inventory. Read the first and last section of every collection by position and match the complete JSON record.",
  sections: count,
  collections: i,
  boundaries: boundaries.size,
  filteredCSV: sample.length - 1,
};
fs.writeFileSync("evidence/sections-physical.json", JSON.stringify(report, null, 2) + "\n");
console.log(report);
