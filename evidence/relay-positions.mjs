import { read, save, banks, source, sectionFor, link } from "./relay-common.mjs";
import { open, live, resolvePosition } from "./relay-extract.mjs";
import { zipSync, strToU8 } from "fflate";
import fs from "node:fs";
import assert from "node:assert/strict";
const rows = read("sections-physical").physicalSectionIndex;
const urls = [];
for (const physical of [false, true])
  for (const chapter of [false, true]) {
    let first = 1n;
    for (const [i, bank] of banks.entries()) {
      const count = physical
        ? BigInt(chapter ? rows[i].sections : rows[i].pages)
        : BigInt(chapter ? bank.sections : bank.count);
      const last = first + count * 100n - 1n;
      for (const position of [first, last]) {
        const id =
          position === first
            ? 0n
            : BigInt(bank.count) - (physical ? BigInt(bank.count) / BigInt(rows[i].pages) : 1n);
        const src = source(i, id);
        const s = chapter ? (position === first ? 1 : src.labels.length) : 0;
        const expected = link(bank.key, id + 1n, s) + (position === first ? 1 : 100);
        assert.equal(live(position, chapter, physical), expected);
        urls.push({
          physical,
          chapter,
          position: String(position),
          url: expected,
          original: s ? sectionFor(src, i, id, s - 1).url : src.url,
        });
      }
      first = last + 1n;
    }
    assert.throws(() => live(first, chapter, physical));
    assert.throws(() => live(0n, chapter, physical));
  }
const books = read("relay-books");
for (const f of books.files) {
  const N = (f.last - f.first + 1) * 100;
  assert.deepEqual(resolvePosition(f.firstSection), [f.firstJourney, 1]);
  assert.deepEqual(resolvePosition(f.firstSection + N * f.size - 1), [
    f.firstJourney + N - 1,
    f.size,
  ]);
}
assert.throws(() => resolvePosition(books.individual + 1));
assert.throws(() => open(0));
assert.throws(() => open(books.journeys + 1));
assert.throws(() => open(1, 41));
const samples = [];
for (const [i, f] of books.files.entries()) {
  if (i % 240 !== 0) continue;
  const n = f.firstJourney + (((i / 240) * 39 + 7) % 100);
  const { volume, folio, take, files } = open(n);
  const name = "evidence/relay-" + f.path.split("/")[2] + ".zip";
  const zip = zipSync(
    Object.fromEntries(
      Object.entries(files).map(([k, v]) => [k, typeof v === "string" ? strToU8(v) : v]),
    ),
    { mtime: new Date(2026, 11, 26, 0, 0, 0) },
  );
  fs.writeFileSync(name, zip);
  samples.push({ name, n, volume, folio, take, sections: f.size });
}
save("relay-positions", { urls, samples, dictionaryBoundaryChecks: books.files.length * 2 });
console.log(urls.length, samples.length);
