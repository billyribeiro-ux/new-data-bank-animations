import { read, hash, two, link, banks, source } from "./relay-common.mjs";
import fs from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { zstdDecompressSync } from "node:zlib";
import assert from "node:assert/strict";
const books = read("relay-books");
const player = fs.readFileSync("static/relay/player.js");
assert.equal(hash(player), books.player);
export function open(n, section = 0) {
  assert(Number.isSafeInteger(n) && n > 0 && n <= books.journeys, "Unknown journey");
  const file = books.files.findLast((f) => f.firstJourney <= n);
  assert(Number.isInteger(section) && section >= 0 && section <= file.size, "Unknown section");
  const bytes = fs.readFileSync(file.path);
  assert.equal(hash(bytes), file.sha256);
  const { volume, folios, pages } = JSON.parse(zstdDecompressSync(bytes));
  const row = n - file.firstJourney,
    slot = row % 100,
    folio = Number(folios[Math.floor(row / 100)].slice(1));
  const files = {};
  for (const [name, scores] of Object.entries(pages)) {
    if (section && name !== "section-" + two(section) + ".html") continue;
    const html = scores[slot].replaceAll("@folio@", String(folio));
    files[name] = section
      ? html
          .replace('<script defer src="player.js"></script>', "")
          .replace("</body>", () => "<script>" + player.toString() + "</script></body>")
      : html;
  }
  if (!section) files["player.js"] = player;
  return { volume, folio, take: slot + 1, files };
}
export function resolvePosition(position) {
  assert(
    Number.isSafeInteger(position) && position > 0 && position <= books.individual,
    "Unknown position",
  );
  const file = books.files.findLast((f) => f.firstSection <= position);
  const row = position - file.firstSection;
  return [file.firstJourney + Math.floor(row / file.size), (row % file.size) + 1];
}
export function live(index, chapter, physical) {
  const rows = read("sections-physical").physicalSectionIndex;
  assert(index >= 1n);
  const take = Number((index - 1n) % 100n) + 1;
  let offset = (index - 1n) / 100n;
  for (const [b, bank] of banks.entries()) {
    const count = physical
      ? BigInt(chapter ? rows[b].sections : rows[b].pages)
      : BigInt(chapter ? bank.sections : bank.count);
    if (offset >= count) {
      offset -= count;
      continue;
    }
    let id = offset,
      s = 0;
    if (chapter) {
      if (bank.size) {
        id = offset / BigInt(bank.size);
        s = Number(offset % BigInt(bank.size)) + 1;
      } else {
        id = 0n;
        while (offset >= BigInt(source(b, id).labels.length)) {
          offset -= BigInt(source(b, id).labels.length);
          id++;
        }
        s = Number(offset) + 1;
      }
    }
    if (physical) id *= BigInt(bank.count) / BigInt(rows[b].pages);
    return link(bank.key, id + 1n, s) + take;
  }
  throw RangeError("Outside live index");
}
if (import.meta.main) {
  const { values: v } = parseArgs({
    options: {
      physical: { type: "boolean" },
      ...Object.fromEntries(
        ["journey", "section", "position", "output-dir", "live-journey", "live-section"].map(
          (k) => [k, { type: "string" }],
        ),
      ),
    },
  });
  const mode = ["journey", "position", "live-journey", "live-section"].filter(
    (k) => v[k] !== undefined,
  );
  assert.equal(mode.length, 1, "Choose one journey or position");
  const key = mode[0];
  assert(/^[1-9]\d*$/.test(v[key]));
  if (key.startsWith("live-")) {
    assert(!v.section && !v["output-dir"]);
    console.log("http://127.0.0.1:4480" + live(BigInt(v[key]), key === "live-section", v.physical));
  } else {
    assert(!v.physical);
    assert(v.section === undefined || (key === "journey" && /^[1-9]\d*$/.test(v.section)));
    const [n, s] =
      key === "position"
        ? resolvePosition(Number(v.position))
        : [Number(v.journey), Number(v.section ?? 0)];
    const { volume, folio, take, files } = open(n, s);
    const dir = v["output-dir"];
    assert(dir, "Supply --output-dir with a new folder name");
    fs.mkdirSync(dir);
    for (const [name, data] of Object.entries(files))
      fs.writeFileSync(join(dir, name), data, { flag: "wx" });
    console.log({ volume, folio, take, section: s, dir });
  }
}
