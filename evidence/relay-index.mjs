import { banks, source, sectionFor, read, save, hash, takes, link, two } from "./relay-common.mjs";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { zstdCompressSync, zstdDecompressSync } from "node:zlib";
import assert from "node:assert/strict";
const baseline = read("sections-physical"),
  inventory = read("sections");
assert.equal(hash(fs.readFileSync("evidence/sections-physical.zip")), baseline.sha256);
assert.equal(banks.length, baseline.physicalSectionIndex.length);
assert.equal(new Set(takes).size, 100);
const files = [];
let journeys = 0,
  individual = 0,
  editions = 0n,
  chapters = 0n;
const selected = takes.map((_, i) => String(i + 1) + "\n");
for (const [b, bank] of banks.entries()) {
  const ref = baseline.physicalSectionIndex[b],
    entry = inventory.results[b];
  assert.equal(ref.bank, bank.key);
  assert.equal(BigInt(entry.editions), BigInt(bank.count));
  assert.equal(BigInt(entry.sections), BigInt(bank.sections));
  const step = BigInt(bank.count) / BigInt(ref.pages);
  assert.equal(step * BigInt(ref.pages), BigInt(bank.count));
  const h = createHash("sha256"),
    paths = new Set(),
    rows = [];
  for (let j = 0; j < ref.pages; j++) {
    const id = BigInt(j) * step,
      e = source(b, id);
    paths.add(e.url.split("?")[0]);
    (rows[0] ??= []).push(String(id + 1n));
    for (let i = 0; i < e.labels.length; i++) {
      const url = sectionFor(e, b, id, i).url;
      h.update(url + "\n");
      (rows[i + 1] ??= []).push(String(id + 1n));
    }
  }
  assert.equal(paths.size, ref.pages);
  assert.equal(h.digest("hex"), ref.urlDigest);
  assert.equal(
    rows.slice(1).reduce((sum, r) => sum + r.length, 0),
    ref.sections,
  );
  const root = "evidence/relay-links/" + bank.key;
  fs.mkdirSync(root, { recursive: true });
  for (const [chapter, ids] of rows.entries()) {
    const path = root + "/" + (chapter ? two(chapter) : "full") + ".txt.zst";
    const chunks = [];
    let lines = 0,
      rawBytes = 0;
    for (let j = 0; j < ids.length; j += 2000) {
      const slice = ids.slice(j, j + 2000);
      const buf = Buffer.from(
        slice
          .map((id) => {
            const p = link(bank.key, id, chapter);
            return p + selected.join(p);
          })
          .join(""),
      );
      const packed = zstdCompressSync(buf);
      assert(buf.equals(zstdDecompressSync(packed)));
      assert.equal(buf.toString().split("\n").length - 1, slice.length * 100);
      chunks.push(packed);
      lines += slice.length * 100;
      rawBytes += buf.length;
    }
    const bytes = Buffer.concat(chunks);
    fs.writeFileSync(path, bytes);
    files.push({ path, lines, rawBytes, sha256: hash(bytes) });
    if (chapter) individual += lines;
    else journeys += lines;
  }
  editions += BigInt(bank.count) * 100n;
  chapters += BigInt(bank.sections) * 100n;
  console.log(bank.key, journeys, individual);
}
assert.equal(journeys, inventory.staticPages * 100);
assert.equal(individual, baseline.physicalSectionIndex.reduce((s, b) => s + b.sections, 0) * 100);
assert.equal(editions, BigInt(inventory.editions) * 100n);
assert.equal(chapters, BigInt(inventory.sections) * 100n);
save("relay-links", {
  baseline: "e5b7d7fdaacf089372c94893b1836e486d473562",
  method:
    "One full file and one per chapter number per bank. Each line is a complete relative URL. Recomputed all source URL hashes against sections-physical.json before adding 100 takes per physical path and chapter. The larger configurable totals are address counts only.",
  banks: banks.length,
  journeys,
  individual,
  configurable: { journeys: String(editions), individual: String(chapters) },
  takes,
  files,
});
