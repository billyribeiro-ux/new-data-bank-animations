import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import fs from "node:fs";
const run = (...args) =>
  execFileSync(process.execPath, ["evidence/sections.mjs", ...args], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
const summary = JSON.parse(fs.readFileSync("evidence/vitrine-plans.json", "utf8"));
const boundaries = summary.series.flatMap(({ sites }) => [sites[0].first, sites.at(-1).last]);
let checked = 0;
for (const n of [...boundaries, 2, 120, 121, 288000000, 288000001, 2147483648]) {
  const all = run("--piece", String(n))
    .trim()
    .split("\n")
    .map((r) => JSON.parse(r));
  assert.equal(all.length, 40);
  for (const s of [1, 22, 23, 40]) {
    const row = JSON.parse(run("--piece-section", String((n - 1) * 40 + s)));
    assert.deepEqual(row, all[s - 1]);
    assert(row.url.endsWith("&section=" + s));
    checked++;
  }
}
for (const pos of ["0", "1.1", "013", String(summary.sections + 1)])
  assert.throws(() => run("--piece-section", pos));
for (const flag of ["--section", "--piece", "--plan", "--edition", "--from-section"])
  assert.throws(() => run("--piece-section", "12", flag, "3"));
assert.throws(() => run("--piece-section", "1", "--physical"));
for (const n of [1, 16200, 16201, 3888000, 3888001, 23328000]) {
  const rows = run("--folio", String(n))
    .trim()
    .split("\n")
    .map((x) => JSON.parse(x));
  for (const j of [1, 40])
    assert.deepEqual(rows[j - 1], JSON.parse(run("--folio-section", String((n - 1) * 40 + j))));
}
assert.throws(() => run("--folio-section", "933120001"));
const out = {
  method:
    "Compare direct one-based piece section positions to the full 40-row export on series, path and numeric boundaries. Reject invalid positions and conflicting filters.",
  boundaries: boundaries.length,
  checked,
  last: summary.sections,
};
fs.writeFileSync("evidence/vitrine-piece-sections.json", JSON.stringify(out, null, 2) + "\n");
console.log(out);
