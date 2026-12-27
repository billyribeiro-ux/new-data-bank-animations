import { read, save, volumes, paper, hash, takes, two } from "./relay-common.mjs";
import { zstdCompressSync, zstdDecompressSync } from "node:zlib";
import fs from "node:fs";
import assert from "node:assert/strict";
const files = [];
let sources = 0,
  fullTemplates = 0,
  chapterTemplates = 0,
  journeys = 0,
  individual = 0;
const player = hash(fs.readFileSync("static/relay/player.js"));
const verify = process.argv.includes("--verify");
for (const volume of ["vitrine", "wildlight"]) {
  const lib = volumes[volume],
    base = read(volume + "-books");
  let count = 0;
  for (const [index, ref] of base.files.entries()) {
    const tar = fs.readFileSync(ref.filename);
    assert.equal(hash(tar), ref.sha256);
    const data = zstdDecompressSync(tar);
    assert.equal(data.length, ref.rawBytes);
    const { r, d } = lib.folio(ref.first),
      room = lib.worlds[r],
      work = room.works[d],
      size = room.labels.length;
    const dir = "evidence/relay-books/" + room.key,
      path = dir + "/" + work.slug + ".json.zst";
    const folios = [];
    for (let n = ref.first; n <= ref.last; n++) {
      const pos = ref.offset + (n - ref.first) * ref.recordBytes;
      const code = data.toString("ascii", pos, pos + 9);
      assert.equal(code, "F" + String(n).padStart(8, "0"));
      assert.equal(n, ++count);
      assert.equal(data.toString("ascii", pos + 9, pos + 10), volume === "vitrine" ? "." : "/");
      folios.push(code);
    }
    const scripts = Array.from({ length: size + 1 }, (_, i) => paper(volume, r, d, i));
    for (let i = 1; i <= size; i++) {
      const parts = scripts[i].match(/<section .*?<\/section>/g);
      assert.equal(parts.length, 1);
      assert(parts[0].startsWith('<section id="s' + i + '">') && scripts[0].includes(parts[0]));
    }
    const pages = Object.fromEntries(
      scripts.map((script, i) => [
        i ? "section-" + two(i) + ".html" : "index.html",
        takes.map((_, j) => script.replaceAll("@take@", String(j + 1))),
      ]),
    );
    const raw = Buffer.from(JSON.stringify({ volume, folios, pages }));
    if (!verify) {
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path, zstdCompressSync(raw));
    }
    const bytes = fs.readFileSync(path);
    assert(raw.equals(zstdDecompressSync(bytes)));
    const full = folios.length * takes.length;
    files.push({
      path,
      volume,
      first: ref.first,
      last: ref.last,
      size,
      firstJourney: journeys + 1,
      firstSection: individual + 1,
      sha256: hash(bytes),
    });
    journeys += full;
    individual += full * size;
    sources += folios.length;
    fullTemplates += takes.length;
    chapterTemplates += size * takes.length;
    if (index % 240 === 239) console.log(room.key, count, journeys, individual);
  }
  assert.equal(count, base.documents);
}
const summary = {
  method:
    "Each Zstandard JSON dictionary contains actual source member keys read from a verified tar plus 100 take-specific HTML templates per page name. Expand @folio@ with the numeric part of a key. Counts are combinations of stored fields. No individual HTML file is counted from a template alone.",
  player,
  sources,
  fullTemplates,
  chapterTemplates,
  journeys,
  individual,
  files,
};
assert.equal(journeys, sources * 100);
assert.equal(individual, (read("vitrine-books").sections + read("wildlight-books").sections) * 100);
if (verify) assert.deepEqual(summary, read("relay-books"));
else save("relay-books", summary);
