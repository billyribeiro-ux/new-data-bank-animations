import { registerHooks } from "node:module";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import assert from "node:assert/strict";
const hooks = registerHooks({
  resolve(name, context, next) {
    return next(name.startsWith(".") && !name.endsWith(".ts") ? name + ".ts" : name, context);
  },
});
const { banks, entry, total } = await import("../src/lib/sections.ts");
hooks.deregister();
const run = (start, limit) =>
  execFileSync(
    process.execPath,
    ["evidence/sections.mjs", "--from-section", String(start), "--limit", String(limit)],
    { encoding: "utf8" },
  )
    .trim()
    .split("\n")
    .map((s) => JSON.parse(s));
const ranges = [];
let position = 1n;
for (const [i, b] of banks.entries()) {
  const end = position + BigInt(b.sections) - 1n;
  const [first] = run(position, 1),
    [last, next] = run(end, 2);
  assert.equal(first.sectionId, String(position));
  assert.equal(last.sectionId, String(end));
  assert.equal(new URL(first.url).pathname + new URL(first.url).search, entry(i, 0, 0).url);
  const final = entry(i, BigInt(b.count) - 1n, last.section - 1);
  assert.equal(new URL(last.url).pathname + new URL(last.url).search, final.url);
  assert.equal(last.bank, b.key);
  assert.equal(BigInt(last.edition), BigInt(b.count));
  if (i + 1 === banks.length) assert.equal(next, undefined);
  else {
    assert.equal(next.bank, banks[i + 1].key);
    assert.equal(next.edition, 1);
    assert.equal(next.section, 1);
    assert.equal(next.sectionId, String(end + 1n));
  }
  ranges.push({
    bank: b.key,
    first: String(position),
    last: String(end),
    count: String(b.sections),
    firstURL: first.url,
    lastURL: last.url,
  });
  position = end + 1n;
}
assert.equal(position, total + 1n);
const final = banks.at(-1),
  length = 2 * final.size;
const tail = run(total - BigInt(length - 1), length);
assert.equal(tail.length, length);
assert.equal(new Set(tail.map((x) => x.motion)).size, length);
for (const [j, item] of tail.entries()) {
  assert.equal(item.sectionId, String(total - BigInt(length - 1) + BigInt(j)));
  assert.equal(item.edition, String(BigInt(final.count) - 1n + BigInt(Math.floor(j / final.size))));
  assert.equal(item.section, (j % final.size) + 1);
}
const originals = ranges.find((r) => r.bank === "original");
const all = run(originals.first, Number(originals.count));
assert.equal(new Set(all.map((x) => x.url)).size, 1936);
for (const row of all) {
  const item = entry(
    banks.findIndex((b) => b.key === "original"),
    row.edition - 1,
    row.section - 1,
  );
  assert.ok(row.url.endsWith(item.url));
}
const start = 2n ** 53n - 2n;
const precise = run(start, 6);
assert.equal(new Set(precise.map((x) => x.url)).size, 6);
for (const [i, item] of precise.entries()) {
  const n = start + BigInt(i);
  assert.equal(item.sectionId, String(n));
  const offset = n - BigInt(ranges.find((r) => r.bank === "florica").first);
  assert.equal(item.edition, Number(offset / 26n) + 1);
  assert.equal(item.section, Number(offset % 26n) + 1);
  assert.equal(typeof item.motion, "string");
}
fs.writeFileSync(
  "evidence/section-ranges.json",
  JSON.stringify(
    {
      method:
        "One-based inclusive ranges in collection, edition and section order. Verify direct CLI access at each boundary and across 2^53 and stream all variable-length originals.",
      total: String(total),
      ranges,
    },
    null,
    2,
  ) + "\n",
);
console.log("Checked", ranges.length, "ranges through", total);
