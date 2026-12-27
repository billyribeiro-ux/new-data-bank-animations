import fs from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import assert from "node:assert/strict";
import { stamp, cues } from "../src/lib/relay/cue.ts";
import { open, resolvePosition, live } from "./relay-extract.mjs";
import { read } from "./relay-common.mjs";
const books = read("relay-books"),
  width = BigInt(cues.length);
export function split(position) {
  const i = BigInt(position);
  assert(i >= 1n, "Positions start at 1");
  return [(i - 1n) / width + 1n, Number((i - 1n) % width) + 1];
}
export function url(position, solo, physical = true) {
  const [n, cue] = split(position);
  return live(n, solo, physical) + "&cue=" + cue;
}
export function positionOfChapter(position) {
  const [base, cue] = split(position);
  assert(base <= BigInt(books.individual), "Chapter out of range");
  const [journey, section] = resolvePosition(Number(base));
  return [BigInt(journey - 1) * width + BigInt(cue), section];
}
export function extract(position, chapter = 0) {
  const [n, cue] = split(position);
  assert(n <= BigInt(books.journeys), "Journey out of range");
  const { files, volume, folio, take } = open(Number(n), chapter);
  for (const [key, html] of Object.entries(files))
    if (key.endsWith(".html")) files[key] = stamp(html, cue);
  return { files, volume, folio, take, cue };
}
if (import.meta.main) {
  const { values: v } = parseArgs({
    options: {
      configured: { type: "boolean" },
      ...Object.fromEntries(
        ["journey", "position", "section", "live-journey", "live-section", "output-dir"].map(
          (k) => [k, { type: "string" }],
        ),
      ),
    },
  });
  const keys = ["journey", "position", "live-journey", "live-section"].filter((k) => k in v);
  assert.equal(keys.length, 1, "Use one position");
  const k = keys[0];
  assert(/^[1-9]\d{0,48}$/.test(v[k]));
  const p = BigInt(v[k]);
  if (k.startsWith("live-")) {
    assert(!("output-dir" in v || "section" in v));
    console.log("http://127.0.0.1:4480" + url(p, k === "live-section", !v.configured));
  } else {
    assert(!v.configured && v["output-dir"], "Use --output-dir with a new directory");
    assert(v.section === undefined || (k === "journey" && /^[1-9]\d?$/.test(v.section)));
    const [n, s] = k === "position" ? positionOfChapter(p) : [p, +(v.section ?? 0)];
    const { files, volume, folio, take, cue } = extract(n, s);
    const dir = v["output-dir"];
    fs.mkdirSync(dir);
    for (const [name, data] of Object.entries(files))
      fs.writeFileSync(join(dir, name), data, { flag: "wx" });
    console.log({ volume, folio, take, cue, section: s, dir });
  }
}
