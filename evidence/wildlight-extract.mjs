import fs from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { registerHooks } from "node:module";
import { zstdDecompressSync } from "node:zlib";
import assert from "node:assert/strict";
import { cat, digest, decodeTrack } from "./wildlight-ledger.mjs";
const hooks = registerHooks({
  resolve: (s, c, f) =>
    f(
      s.startsWith(".") && c.parentURL?.includes("/src/lib/") && !s.endsWith(".ts") ? s + ".ts" : s,
      c,
    ),
});
const { template } = await import("../src/lib/wildlight/book.ts");
hooks.deregister();
const read = (kind) => JSON.parse(fs.readFileSync("evidence/wildlight-" + kind + ".json", "utf8"));
export const manifest = read("books"),
  ledger = read("ledger");
export const filename = (i) => String(i + 1).padStart(2, "0") + ".html";
function unpack(file) {
  const input = fs.readFileSync(file.path ?? file.filename);
  assert.equal(digest(input), file.sha256);
  return zstdDecompressSync(input);
}
export function openFolio(n) {
  assert(Number.isSafeInteger(n) && n >= 1 && n <= manifest.documents, "Invalid folio");
  const file = manifest.files[Math.floor((n - 1) / cat.perBook)],
    data = unpack(file);
  assert.equal(file.rawBytes, data.length);
  let at = 0;
  const member = (name) => {
    assert.equal(data.toString("ascii", at, at + 100).split("\0")[0], name);
    const size = parseInt(data.toString("ascii", at + 124, at + 135), 8),
      start = at + 512;
    at = start + Math.ceil(size / 512) * 512;
    return data.subarray(start, start + size);
  };
  const player = Buffer.from(member("player.js"));
  assert.equal(digest(player), manifest.player);
  assert.equal(at, file.offset);
  at += file.recordBytes * (n - file.first);
  const start = at,
    code = "F" + String(n).padStart(8, "0");
  const get = (name) =>
    member(code + "/" + name)
      .toString()
      .replace('src="../player.js"', 'src="player.js"');
  const html = get("index.html"),
    pages = Array.from({ length: 42 }, (_, i) => get(filename(i)));
  assert.equal(at - start, file.recordBytes);
  const { r, d } = cat.folio(n);
  assert.equal(html, template(r, d).join(code));
  pages.forEach((s, i) => assert.equal(s, template(r, d, i).join(code)));
  return { html, pages, player };
}
export function openTrail(n) {
  const pick = cat.trail(n),
    file = ledger.files[Math.floor((n - 1) / cat.perPath)];
  const { r, d } = decodeTrack(unpack(file), n - file.first);
  assert.equal(r, pick.r);
  assert.equal(d, pick.d);
  const player = fs.readFileSync("static/wildlight/player.js");
  assert.equal(digest(player), manifest.player);
  const get = (i) => template(r, d, i).join("T" + n);
  return { html: get(-1), pages: Array.from({ length: 42 }, (_, i) => get(i)), player };
}
if (import.meta.main) {
  const fields = ["folio", "trail", "position", "trail-position"];
  const { values: v } = parseArgs({
    options: Object.fromEntries(
      [...fields, "section", "output-dir"].map((k) => [k, { type: "string" }]),
    ),
  });
  const dir = v["output-dir"],
    sel = fields.filter((k) => v[k] !== undefined);
  assert(
    dir && sel.length === 1,
    "Choose --output-dir and one of --folio, --position, --trail, --trail-position",
  );
  const key = sel[0],
    val = v[key],
    direct = key.endsWith("position");
  assert(!direct || v.section === undefined, "Use --section with a folio or trail number");
  assert(/^[1-9]\d{0,11}$/.test(val), "Invalid selector");
  const n = direct ? Math.ceil(+val / 42) : +val;
  const s = direct ? ((+val - 1) % 42) + 1 : v.section === undefined ? 0 : Number(v.section);
  if (v.section !== undefined) assert(Number.isInteger(s) && s >= 1 && s <= 42, "Invalid section");
  const { player, html, pages } = key.startsWith("trail") ? openTrail(n) : openFolio(n);
  fs.mkdirSync(dir);
  const save = (name, data) => fs.writeFileSync(join(dir, name), data, { flag: "wx" });
  if (s) {
    const solo = pages[s - 1]
      .replace('<script defer src="player.js"></script>', "")
      .replace("</body>", () => "<script>" + player + "</script></body>");
    assert(!solo.includes('src="player.js"'));
    save(filename(s - 1), solo);
  } else {
    save("index.html", html);
    save("player.js", player);
    pages.forEach((html, i) => save(filename(i), html));
  }
  console.log(dir, n, s || "all");
}
