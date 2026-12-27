import fs from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { createHash } from "node:crypto";
import { zstdDecompressSync } from "node:zlib";
import assert from "node:assert/strict";
export const manifest = JSON.parse(fs.readFileSync("evidence/vitrine-books.json", "utf8"));
const hash = (b) => createHash("sha256").update(b).digest("hex");
export function openFolio(n) {
  assert(Number.isSafeInteger(n) && n >= 1 && n <= manifest.documents, "Invalid folio");
  const file = manifest.files.find((f) => f.first <= n && f.last >= n);
  const bytes = fs.readFileSync(file.filename);
  assert.equal(hash(bytes), file.sha256);
  const data = zstdDecompressSync(bytes);
  assert.equal(data.length, file.rawBytes);
  const member = (at, name) => {
    assert.equal(data.toString("ascii", at, at + 100).split("\0")[0], name);
    const size = parseInt(data.toString("ascii", at + 124, at + 135), 8);
    return data.subarray(at + 512, at + 512 + size);
  };
  const player = member(0, "player.js");
  assert.equal(hash(player), manifest.player);
  const html = member(
    file.offset + (n - file.first) * file.recordBytes,
    "F" + String(n).padStart(8, "0") + ".html",
  ).toString();
  const sections = html.match(/<section .*?<\/section>/g);
  assert.equal(sections.length, 40);
  const pages = sections.map((s, i) => {
    assert(s.startsWith('<section id="s' + (i + 1) + '">'));
    return html.replace(/<main>.*?<\/main>/, () => "<main>" + s + "</main>");
  });
  return { player: Buffer.from(player), html, pages };
}
export const filename = (i) => String(i + 1).padStart(2, "0") + ".html";
if (import.meta.main) {
  const { values: v } = parseArgs({
    options: Object.fromEntries(
      ["folio", "position", "section", "output-dir"].map((k) => [k, { type: "string" }]),
    ),
  });
  const dir = v["output-dir"];
  assert(
    dir && (v.position !== undefined) !== (v.folio !== undefined),
    "Specify --output-dir and either --folio or --position",
  );
  let n = Number(v.folio),
    s = Number(v.section);
  if (v.position !== undefined) {
    const x = Number(v.position);
    assert(
      v.section === undefined && Number.isSafeInteger(x) && x >= 1 && x <= manifest.sections,
      "Invalid position",
    );
    n = Math.ceil(x / 40);
    s = ((x - 1) % 40) + 1;
  }
  const one = v.section !== undefined || v.position !== undefined;
  if (one) assert(Number.isInteger(s) && s >= 1 && s <= 40, "Invalid section");
  const { player, html, pages } = openFolio(n);
  fs.mkdirSync(dir);
  const save = (name, b) => fs.writeFileSync(join(dir, name), b, { flag: "wx" });
  if (one) {
    assert(!player.toString().toLowerCase().includes("</script"));
    save(
      filename(s - 1),
      pages[s - 1]
        .replace('<script defer src="player.js"></script>', "")
        .replace("</body>", () => "<script>" + player + "</script></body>"),
    );
  } else {
    save("player.js", player);
    save("index.html", html);
    pages.forEach((body, i) => save(filename(i), body));
  }
  console.log(dir, n, one ? s : "all");
}
