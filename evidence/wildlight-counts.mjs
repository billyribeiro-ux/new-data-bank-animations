import assert from "node:assert/strict";
import fs from "node:fs";
import { registerHooks } from "node:module";
const hooks = registerHooks({
  resolve(name, context, next) {
    return next(name.startsWith(".") && !name.endsWith(".ts") ? name + ".ts" : name, context);
  },
});

const { worlds, options, keys, index, address, link, read, perWork, pages, sample } =
  await import("../src/lib/wildlight/catalog.ts");
const { axes, gates, decode, encode, total, shot, cut, cuts, span } =
  await import("../src/lib/wildlight/motion.ts");
const { banks, entry, parse } = await import("../src/lib/sections.ts");
hooks.deregister();
const dims = (a) => a.map((v) => v.length),
  prod = (a) => a.reduce((p, n) => p * BigInt(n), 1n);
const widths = [
  20, 20, 20, 20, 32, 54, 108, 18, 12, 10, 12, 10, 12, 10, 12, 10, 12, 10, 12, 10, 12, 10, 60,
];
assert.deepEqual(dims(options), widths);
assert.deepEqual(dims(axes), [6, 24, ...widths.slice(0, 22), 20, 16, 15, 12]);
assert.deepEqual(
  dims(gates),
  [24, 20, 20, 16, 30, 32, 32, 54, 108, 108, 120, 120, 120, 120, 120, 120, 120],
);
assert.equal(prod(widths), perWork);
assert.equal(pages, perWork * 240n);
for (const v of [keys, ...axes, ...gates, ...options]) assert.equal(new Set(v).size, v.length);
const paths = new Set(),
  motions = new Set();
let sectionsChecked = 0;
for (const { r, key, works, labels } of worlds) {
  const b = banks.findIndex((x) => x.key === key);
  assert.equal(banks[b].count, pages);
  assert.equal(works.length, 240);
  assert.equal(new Set(labels).size, 42);
  assert.equal(banks[b].sections, pages * 42n);
  for (const [d, work] of works.entries()) {
    const path = "/wildlight/" + key + "/" + work.slug + "/";
    assert(!paths.has(path));
    paths.add(path);
    const start = BigInt(d) * perWork;
    for (const id of [start, sample(r, d), start + perWork - 1n]) {
      const url = new URL(link(r, id), "https://example.org");
      assert.equal(url.pathname, path);
      assert.equal(read(r, d, url.searchParams), id);
      const a = address(id);
      assert.equal(index(d, a), id);
      for (let i = 0; i < 42; i++) {
        const item = entry(b, id, i),
          m = shot(r, id, i);
        assert.equal(item.url, link(r, id, i));
        assert.equal(item.name, labels[i]);
        assert.deepEqual(parse(item.key), [item]);
        assert.equal(encode(decode(m)), m);
        const digits = decode(m);
        assert.deepEqual(digits.slice(0, 24), [r, work.k, ...a.slice(0, 22)]);
        assert(!motions.has(m));
        motions.add(m);
        if (i < 41) {
          const v = cut(r, id, i);
          assert.equal(encode(decode(v, gates), gates), v);
        }
        sectionsChecked++;
      }
    }
  }
}
const radix = [
  20, 20, 20, 20, 32, 54, 108, 18, 12, 10, 12, 10, 12, 10, 12, 10, 12, 10, 12, 10, 12, 10, 60,
];
let checks = 0;
// Vary independent contiguous groups, keeping the other controls at maximum.
const groups = [
  [0, 4],
  [4, 7],
  [7, 10],
  [10, 12],
  [12, 14],
  [14, 16],
  [16, 18],
  [18, 20],
  [20, 23],
];
for (const [start, end] of groups) {
  const n = Number(prod(radix.slice(start, end)));
  for (let x = 0; x < n; x++) {
    const a = radix.map((v) => v - 1);
    for (let j = end - 1, q = x; j >= start; j--) {
      a[j] = q % radix[j];
      q = Math.floor(q / radix[j]);
    }
    const id = index(239, a),
      q = new URLSearchParams(link(5, id).split("?")[1]);
    assert.equal(read(5, 239, q), id);
    assert.deepEqual(address(id), a);
    assert.equal(encode(decode(shot(5, id, 41))), shot(5, id, 41));
    checks++;
  }
}
const suffixes = new Set();
for (let v = 0; v < 10; v++)
  for (let story = 0; story < 60; story++)
    for (let i = 0; i < 42; i++) {
      const id = BigInt(v) * perWork + BigInt(story),
        m = BigInt(shot(0, id, i));
      assert(m >= 0n && m < span);
      suffixes.add(String(m));
    }
assert.equal(suffixes.size, 25200);
assert.equal(span, 57600n);
for (let i = 0n; i < span; i++)
  assert.equal(encode(decode(total - 1n - i)), String(total - 1n - i));
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
assert.equal(gcd(3571n, cuts), 1n);
const editions = pages * BigInt(worlds.length),
  sections = editions * 42n,
  prefixes = prod(dims(axes).slice(0, 24));
assert.equal(prefixes * BigInt(suffixes.size), sections);
assert.equal(prefixes * span, total);
assert.equal(prod(dims(gates)), cuts);
assert(editions * 41n >= cuts);
const report = {
  method:
    "Verify all paths and three editions per path at every section. Test independent groups of four, three, three, two, two, two, two, two and three query fields at the maximum study. Each motion prefix uses a distinct suffix for every variant, story and chapter. Enumerate every suffix in the highest block. The transition stride is coprime with the count. Visual comparisons are recorded separately.",
  pages: paths.size,
  sectionsChecked,
  queryChecks: checks,
  queryDimensions: widths,
  motionDimensions: dims(axes),
  transitionDimensions: dims(gates),
  prefixes,
  span,
  assignedSuffixes: suffixes.size,
  editions,
  sections,
  motionSettings: total,
  transitionSettings: cuts,
};
fs.writeFileSync(
  "evidence/wildlight-counts.json",
  JSON.stringify(report, (_, v) => (typeof v === "bigint" ? String(v) : v), 2) + "\n",
);
console.log(report);
