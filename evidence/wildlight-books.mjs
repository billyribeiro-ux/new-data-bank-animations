import fs from "node:fs";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { createHash } from "node:crypto";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { zstdCompressSync, zstdDecompressSync, constants } from "node:zlib";
const hooks = registerHooks({
  resolve: (s, c, f) => f(s.startsWith(".") && !s.endsWith(".ts") ? s + ".ts" : s, c),
});
const { template } = await import("../src/lib/wildlight/book.ts");
const { worlds, perBook, folios, folio } = await import("../src/lib/wildlight/catalog.ts");
hooks.deregister();
const dir = "evidence/wildlight-books",
  player = fs.readFileSync("static/wildlight/player.js");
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
  const M = 43;
  const blocks = [];
  let offset = 0;
  const fields = [];
  const [hero, body] = template(r, d);
  assert.equal(body.split("<section ").length, 43);
  const tag = (i) => (i === 0 ? "index.html" : String(i).padStart(2, "0") + ".html");
  for (let i = 0; i < M; i++) {
    const [p, q] = template(r, d, i - 1);
    assert.equal(p, hero);
    if (i) {
      assert.equal(q.split("<section ").length, 2);
      const part = q.match(/<section .*?<\/section>/)[0];
      assert(body.includes(part) && part.startsWith('<section id="s' + i + '">'));
    }
    const b = member(
      "F00000000/" + tag(i),
      Buffer.from((p + "F00000000" + q).replace('src="player.js"', 'src="../player.js"')),
    );
    fields.push({
      at: offset,
      pos: offset + 512 + Buffer.byteLength(p) + 1,
      sum: parseInt(b.toString("ascii", 148, 154), 8),
    });
    offset += b.length;
    blocks.push(b);
  }
  const group = Buffer.concat(blocks),
    raw = Buffer.alloc(common.length + perBook * group.length + 1024);
  common.copy(raw);
  raw.fill(group, common.length, raw.length - 1024);
  for (let j = 0; j < perBook; j++) {
    const n = code(first + j),
      base = common.length + group.length * j;
    let v = 0;
    for (let a = 1; a < 9; a++) v += n.charCodeAt(a) - 48;
    for (const { at, pos, sum } of fields) {
      const start = base + at;
      for (let a = 1; a < 9; a++) raw[start + a] = raw[base + pos + a - 1] = n.charCodeAt(a);
      let x = sum + v;
      for (let a = 153; a >= 148; a--) {
        raw[start + a] = 48 + (x & 7);
        x >>= 3;
      }
    }
  }
  const filename = dir + "/" + room.key + "/" + work.slug + ".tar.zst";
  if (!process.argv.includes("--verify")) {
    fs.mkdirSync(dir + "/" + room.key, { recursive: true });
    fs.writeFileSync(
      filename,
      zstdCompressSync(raw, { params: { [constants.ZSTD_c_compressionLevel]: 4 } }),
    );
  }
  const packed = fs.readFileSync(filename),
    data = zstdDecompressSync(packed);
  assert(data.equals(raw));
  for (let j = 0; j < perBook; j++) {
    const name = code(first + j),
      base = common.length + group.length * j;
    for (let i = 0; i < M; i++) {
      const { at, pos } = fields[i],
        key = name + "/" + tag(i);
      assert.equal(data.toString("ascii", base + at, base + at + key.length), key);
      assert.equal(data.toString("ascii", base + pos - 1, base + pos + 8), name);
    }
  }
  for (const n of [first, last]) {
    const s = folio(n);
    assert.equal(s.r, r);
    assert.equal(s.d, d);
  }
  return {
    filename,
    first,
    last,
    recordBytes: group.length,
    offset: common.length,
    bytes: packed.length,
    rawBytes: raw.length,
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
      "Each compressed tar contains one local player, 400 journeys and 16,800 separate chapter HTML files. Verify every member name and title, compare all decompressed bytes and check section IDs against the full document.",
    player: digest(player),
    documents: total,
    sections: total * 42,
    bytes: sum("bytes"),
    rawBytes: sum("rawBytes"),
    files,
  };
  console.log(report.documents, report.sections, report.bytes, report.rawBytes);
  fs.writeFileSync(dir + ".json", JSON.stringify(report, null, 2) + "\n");
}
