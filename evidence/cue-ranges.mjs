import { read, save, banks, source, link, two, hash, takes } from "./relay-common.mjs";
import { extract, positionOfChapter, split, url } from "./cue-extract.mjs";
import { cues } from "../src/lib/relay/cue.ts";
import { zipSync, unzipSync, strToU8 } from "fflate";
import fs from "node:fs";
import assert from "node:assert/strict";
const book = read("relay-books"),
  relay = read("relay-links"),
  base = read("sections-physical").physicalSectionIndex;
assert.equal(cues.length, 100);
assert.equal(new Set(takes).size, 100);
const count = { physical: {}, configured: {} },
  ranges = [],
  files = {},
  seen = new Set();
for (const physical of [true, false]) {
  const type = physical ? "physical" : "configured";
  for (const chapter of [false, true]) {
    const key = chapter ? "sections" : "journeys";
    let first = 1n;
    for (const [i, bank] of banks.entries()) {
      const row = base[i],
        size = BigInt(
          physical ? (chapter ? row.sections : row.pages) : chapter ? bank.sections : bank.count,
        ),
        end = first + size * 10000n - 1n;
      const lastId = BigInt(bank.count) - (physical ? BigInt(bank.count) / BigInt(row.pages) : 1n);
      const lastSection = chapter ? source(i, lastId).labels.length : 0;
      const begin = url(first, chapter, physical),
        last = url(end, chapter, physical);
      assert.equal(begin, link(bank.key, 1, chapter ? 1 : 0) + "1&cue=1");
      assert.equal(last, link(bank.key, lastId + 1n, lastSection) + "100&cue=100");
      assert.equal(url(first + 99n, chapter, physical), begin.replace("&cue=1", "&cue=100"));
      assert.equal(url(first + 100n, chapter, physical), begin.replace("take=1", "take=2"));
      ranges.push({
        bank: bank.key,
        type,
        unit: key,
        first: String(first),
        last: String(end),
        begin,
        lastURL: last,
      });
      first = end + 1n;
    }
    count[type][key] = String(first - 1n);
    assert.throws(() => url(first, chapter, physical));
    const prior = physical ? relay : relay.configurable;
    assert.equal(first - 1n, BigInt(chapter ? prior.individual : prior.journeys) * 100n);
  }
}
const offline = [];
for (const [i, f] of book.files.entries()) {
  const length = BigInt(f.last - f.first + 1) * 10000n;
  const first = BigInt(f.firstJourney - 1) * 100n + 1n;
  const start = BigInt(f.firstSection - 1) * 100n + 1n;
  const last = first + length - 1n,
    end = start + length * BigInt(f.size) - 1n;
  assert.deepEqual(positionOfChapter(start), [first, 1]);
  assert.deepEqual(positionOfChapter(end), [last, f.size]);
  if (i % 240 === 0 || i % 240 === 239) {
    for (const pos of [first, last]) {
      const section = pos === first ? 1 : f.size;
      const { cue, folio, take, files } = extract(pos, section);
      const html = Object.values(files)[0];
      assert.equal(folio, pos === first ? f.first : f.last);
      assert.equal(cue, pos === first ? 1 : 100);
      assert.equal(take, cue);
      assert(
        html.includes('data-chapter="' + section + '"') && html.includes('data-cue="' + cue + '"'),
      );
      offline.push({ journey: String(pos), section, cue, folio, take });
    }
  }
}
count.offline = {
  journeys: String(BigInt(book.journeys) * 100n),
  sections: String(BigInt(book.individual) * 100n),
};
assert.throws(() => split(0n));
assert.throws(() => extract(BigInt(count.offline.journeys) + 1n));
assert.throws(() => positionOfChapter(BigInt(count.offline.sections) + 1n));
let journeySamples = 0,
  sectionSamples = 0;
for (const [i, bank] of banks.entries()) {
  const positions = new Map();
  for (let id = 0n; id < (bank.size ? 1n : BigInt(bank.count)); id++) {
    const s = source(i, id);
    for (let j = 0; j <= s.labels.length; j++) if (!positions.has(j)) positions.set(j, id);
  }
  for (const [section, id] of positions) {
    const name = bank.key + "/" + (section ? two(section) : "full") + ".csv";
    const prefix = "http://127.0.0.1:4480" + link(bank.key, id + 1n, section);
    let text = "Cue,Artwork,Title motion,Take,URL\n";
    for (const { number, scene, title } of cues) {
      const take = 1 + ((number * 37 + section * 9 + i * 7) % 100),
        href = prefix + take + "&cue=" + number;
      assert(!seen.has(href));
      seen.add(href);
      text += [number, scene, title, take, href].join(",") + "\n";
      if (section) sectionSamples++;
      else journeySamples++;
    }
    files[name] = strToU8(text);
  }
}
assert.equal(Object.keys(files).length, relay.files.length);
const zip = zipSync(files, { mtime: new Date(2026, 11, 27, 0, 0, 0) });
for (const [file, bytes] of Object.entries(unzipSync(zip)))
  assert.equal(hash(bytes), hash(files[file]));
fs.writeFileSync("evidence/cue-samples.zip", zip);
save("cue-ranges", {
  method:
    "One-based indices. Live order is collection, edition, chapter if present, take, cue. Offline order is volume, work, folio, take, chapter if present, cue. Physical uses the first configured edition of each static path. Extractable positions overlap the live library. The sample ZIP holds one URL per cue per collection and chapter number.",
  count,
  cues,
  journeySamples,
  sectionSamples,
  files: Object.keys(files).length,
  sha256: hash(zip),
  offlineBoundaryChecks: book.files.length * 2,
  offline,
  ranges,
});
console.log(count, journeySamples, sectionSamples);
