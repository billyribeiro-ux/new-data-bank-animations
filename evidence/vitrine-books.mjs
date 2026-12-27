import fs from "node:fs";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { createHash } from "node:crypto";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { zstdCompressSync, zstdDecompressSync, constants } from "node:zlib";
const hooks = registerHooks({
  resolve: (s, c, f) => f(s.startsWith(".") && !s.endsWith(".ts") ? s + ".ts" : s, c),
});
const { template } = await import("../src/lib/vitrine/book.ts");
const { worlds, perBook, folios, folio, address } = await import("../src/lib/vitrine/catalog.ts");
hooks.deregister();
const dir = "evidence/vitrine-books",
  player = fs.readFileSync("static/vitrine/player.js");
const digest = (data) => createHash("sha256").update(data).digest("hex");
const oct = (v, w) => v.toString(8).padStart(w - 1, "0") + "\0";
function member(name, data) {
  const block = Buffer.alloc(512 + Math.ceil(data.length / 512) * 512);
  block.write(name);
  block.write(
    oct(420, 8) + oct(0, 8) + oct(0, 8) + oct(data.length, 12) + oct(0, 12) + "        0",
    100,
  );
  block.write("ustar\0" + "00", 257);
  block.write(
    oct(
      block.subarray(0, 512).reduce((a, b) => a + b, 0),
      7,
    ) + " ",
    148,
  );
  data.copy(block, 512);
  return block;
}
const common = member("player.js", player);
const code = (n) => "F" + String(n).padStart(8, "0");
function pack(path) {
  const r = Math.floor(path / 240),
    d = path % 240,
    room = worlds[r],
    work = room.works[d];
  const first = path * perBook + 1,
    last = first + perBook - 1;
  const [p, q] = template(r, d);
  assert.equal(q.split("<section ").length - 1, 40);
  for (let j = 1; j <= 40; j++) assert(q.includes('<section id="s' + j + '">'));
  const record = member("F00000000.html", Buffer.from(p + "F00000000" + q));
  const headerSum = parseInt(record.toString("ascii", 148, 154), 8),
    field = 512 + Buffer.byteLength(p) + 1;
  const raw = Buffer.alloc(common.length + record.length * perBook + 1024);
  common.copy(raw);
  raw.fill(record, common.length, raw.length - 1024);
  for (let j = 0, at = common.length; j < perBook; j++, at += record.length) {
    let n = first + j,
      sum = headerSum;
    for (let digit = 7; digit >= 0; digit--) {
      const v = n % 10;
      n = Math.floor(n / 10);
      sum += v;
      raw[at + digit + 1] = raw[at + field + digit] = 48 + v;
    }
    for (let k = 153; k >= 148; k--) {
      raw[at + k] = 48 + (sum & 7);
      sum >>= 3;
    }
  }
  const filename = dir + "/" + room.key + "/" + work.slug + ".tar.zst";
  if (!process.argv.includes("--verify")) {
    const compressed = zstdCompressSync(raw, {
      params: { [constants.ZSTD_c_compressionLevel]: 3 },
    });
    fs.mkdirSync(dir + "/" + room.key, { recursive: true });
    fs.writeFileSync(filename, compressed);
  }
  const packed = fs.readFileSync(filename);
  const decoded = zstdDecompressSync(packed);
  assert(decoded.equals(raw), filename);
  for (let j = 0, at = common.length; j < perBook; j++, at += record.length) {
    const n = first + j;
    const name = code(n);
    if (
      decoded.toString("ascii", at, at + 14) !== name + ".html" ||
      decoded.toString("ascii", at + field - 1, at + field + 8) !== name
    )
      throw Error(filename + " member " + j);
  }
  for (const n of [first, last]) {
    const target = folio(n);
    assert.equal(target.r, r);
    assert.equal(target.d, d);
    const a = address(target.id);
    assert.equal(((a[0] * 15 + a[1]) * 9 + a[9]) * 6 + a[16], n - first);
  }
  return {
    filename,
    first,
    last,
    bytes: packed.length,
    rawBytes: raw.length,
    recordBytes: record.length,
    offset: common.length,
    sha256: digest(packed),
  };
}
if (!isMainThread) {
  const result = [];
  for (let path = workerData; path < 1440; path += 4) {
    result.push(pack(path));
    if (path % 240 === 0) console.log("Archive", path + 1);
  }
  parentPort.postMessage(result);
} else if (process.argv.includes("--sample")) {
  console.log(pack(0));
} else {
  const files = (
    await Promise.all(
      Array.from(
        { length: 4 },
        (_, workerData) =>
          new Promise((ok, fail) => {
            const w = new Worker(new URL(import.meta.url), {
              workerData,
              argv: process.argv.slice(2),
            });
            w.on("error", fail);
            w.on("message", ok);
            w.on("exit", (i) => {
              if (i) fail(Error(String(i)));
            });
          }),
      ),
    )
  )
    .flat()
    .sort((a, b) => a.first - b.first);
  assert.equal(new Set(files.map((x) => x.sha256)).size, 1440);
  assert.equal(files.length, 1440);
  let total = 0;
  for (const info of files) {
    assert.equal(info.first, total + 1);
    total += perBook;
    assert.equal(info.last, total);
  }
  assert.equal(total, folios);
  const sum = (k) => files.reduce((s, i) => s + i[k], 0);
  const report = {
    method:
      "Each Zstandard-compressed tar contains one shared local player and 16,200 HTML documents. Compare decompressed bytes, read all HTML names and title identifiers, verify each path template has 40 chapter elements, and test each path at both ends. The HTML variants share templates. Sections are separately selectable and exportable.",
    player: digest(player),
    documents: total,
    sections: total * 40,
    bytes: sum("bytes"),
    rawBytes: sum("rawBytes"),
    files,
  };
  console.log(report.documents, report.sections, report.bytes, report.rawBytes);
  fs.writeFileSync(dir + ".json", JSON.stringify(report, null, 2) + "\n");
}
