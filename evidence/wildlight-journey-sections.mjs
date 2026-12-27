import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import fs from "node:fs";
const run = (...args) =>
  execFileSync(process.execPath, ["evidence/sections.mjs", ...args], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
const summary = JSON.parse(fs.readFileSync("evidence/wildlight-plans.json", "utf8"));
const boundaries = summary.series.flatMap(({ sites }) => [sites[0].first, sites.at(-1).last]);
let checked = 0;
for (const n of [...boundaries, 2, 120, 121, 34560000000, 34560000001, 2147483648]) {
  const all = run("--journey", String(n))
    .trim()
    .split("\n")
    .map((r) => JSON.parse(r));
  assert.equal(all.length, 42);
  for (const s of [1, 22, 23, 42]) {
    const row = JSON.parse(run("--journey-section", String((n - 1) * 42 + s)));
    assert.deepEqual(row, all[s - 1]);
    assert(row.url.endsWith("&section=" + s));
    checked++;
  }
}
for (const pos of ["0", "1.1", "013", String(summary.sections + 1)])
  assert.throws(() => run("--journey-section", pos));
for (const flag of ["--section", "--journey", "--plan", "--edition", "--from-section"])
  assert.throws(() => run("--journey-section", "12", flag, "3"));
assert.throws(() => run("--journey-section", "1", "--physical"));
const out = {
  method:
    "Compare direct one-based journey section positions to the full 42-row export on series, path and numeric boundaries. Reject invalid positions and conflicting filters.",
  boundaries: boundaries.length,
  checked,
  last: summary.sections,
};
fs.writeFileSync("evidence/wildlight-journey-sections.json", JSON.stringify(out, null, 2) + "\n");
console.log(out);
