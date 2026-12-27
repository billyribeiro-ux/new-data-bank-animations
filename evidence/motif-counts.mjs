import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import fs from "node:fs";
const hooks = registerHooks({
  resolve(name, context, next) {
    return next(name.startsWith(".") && !name.endsWith(".ts") ? name + ".ts" : name, context);
  },
});
const { rooms, perWork, pages, options, link, read, index, address } =
  await import("../src/lib/motif/catalog.ts");
const { shot, span, total, cut, cuts, decode, encode, gates, axes } =
  await import("../src/lib/motif/motion.ts");
const { banks, entry, parse } = await import("../src/lib/sections.ts");
const { selected } = await import("../src/lib/isolated.ts");
hooks.deregister();
const sizes = (a) => a.map((x) => x.length),
  product = (a) => a.reduce((p, n) => p * n, 1);
assert.deepEqual(sizes(options), [20, 20, 20, 20, 32, 54, 108, 18, 60]);
assert.deepEqual(sizes(axes), [6, 24, 20, 20, 20, 20, 32, 54, 108, 18, 20, 16, 15, 12]);
assert.deepEqual(sizes(gates), [24, 20, 20, 16, 30, 32, 32, 54, 108, 108]);
assert.equal(product(sizes(options)), perWork);
let samples = 0;
for (const { r, key, labels, works } of rooms) {
  const bank = banks.findIndex((b) => b.key === key);
  for (const v of [works.map((x) => x.slug), labels, ...options, ...axes, ...gates])
    assert.equal(new Set(v).size, v.length);
  assert.equal(works.length, 240);
  assert.equal(labels.length, 28);
  assert.equal(banks[bank].count, pages);
  assert.equal(pages, perWork * 240);
  assert.equal(banks[bank].sections, BigInt(pages) * 28n);
  for (const [d, work] of works.entries()) {
    assert.match(work.slug, /^[a-z]+$/);
    for (const offset of [0, perWork - 1, (d * 98171) % perWork]) {
      const id = d * perWork + offset;
      const book = new URL(link(r, id), "https://example.org");
      assert.equal(book.pathname, "/motif/" + key + "/" + work.slug + "/");
      assert.equal(book.search, new URL(link(r, offset), "https://example.org").search);
      assert.equal(read(r, d, book.searchParams), id);
      for (const [j, label] of labels.entries()) {
        const item = entry(bank, id, j);
        assert.equal(link(r, id, j), item.url);
        assert.equal(item.url, link(r, id) + "&section=" + (j + 1));
        assert.equal(item.name, label);
        assert.equal(selected(new URL(item.url, "https://example.org").searchParams, 28), j);
        assert.deepEqual(parse(item.key), [item]);
        samples++;
      }
    }
  }
}
// Exercise both components at the top of the safe per-studio integer range.
const d = 239,
  width = 54 * 108 * 18 * 60,
  prefixes = perWork / width;
for (let i = 0; i < prefixes + width; i++) {
  const offset = i < prefixes ? i * width : perWork - width + i - prefixes;
  const id = d * perWork + offset,
    path = link(5, id),
    q = new URLSearchParams(path.split("?")[1]);
  const suffix =
    "&light=" +
    (Math.floor(offset / 116640) % 54) +
    "&move=" +
    (Math.floor(offset / 1080) % 108) +
    "&offset=" +
    (Math.floor(offset / 60) % 18) +
    "&brief=" +
    (offset % 60);
  if (!path.endsWith(suffix) || read(5, d, q) !== id || index(d, address(id)) !== id)
    throw Error("Lost query " + id);
}
const prefixCount = product(sizes(axes.slice(0, 10))),
  pair = width / 60;
for (let i = 0; i < prefixes + pair + 144; i++) {
  const block =
    i < prefixes
      ? i * pair
      : i < prefixes + pair
        ? i - prefixes
        : (i - prefixes - pair) * prefixes * pair;
  const model = Math.floor(block / (prefixes * pair)),
    r = Math.floor(model / 24),
    first = (model % 24) * 10 * perWork + (block % (prefixes * pair)) * 60;
  const id = shot(r, first, 0),
    start = BigInt(block) * span;
  if (
    BigInt(id) !== start + 23n ||
    encode(decode(id)) !== id ||
    BigInt(shot(r, first + 9 * perWork + 59, 27)) !== start + ((16799n * 15401n + 23n) % span)
  )
    throw Error("Lost motion prefix " + block);
}
const seats = new Set();
for (let variant = 0; variant < 10; variant++)
  for (let brief = 0; brief < 60; brief++)
    for (let j = 0; j < 28; j++) {
      const id = shot(0, variant * perWork + brief, j);
      assert.ok(BigInt(id) >= 0n && BigInt(id) < span);
      seats.add(id);
    }
assert.equal(seats.size, 16800);
for (let i = 0n; i < span; i++)
  assert.equal(encode(decode(total - span + i)), String(total - span + i));
assert.equal(BigInt(prefixCount) * span, total);

const editions = BigInt(pages) * 6n,
  sections = editions * 28n;
assert.equal(BigInt(prefixCount) * BigInt(seats.size), sections);
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
assert.equal(gcd(3571, cuts), 1);
assert.ok(
  Number.isSafeInteger(pages) && Number.isSafeInteger(cuts) && editions * 27n >= BigInt(cuts),
);
assert.equal(product(sizes(gates)), cuts);
for (const { r } of rooms)
  for (const id of [0, 1, pages - 1, Math.floor(cuts / 27), Math.floor(pages / 2)])
    for (let j = 0; j < 27; j++) {
      const exact = Number(
        (((BigInt(r) * BigInt(pages) + BigInt(id)) * 27n + BigInt(j)) * 3571n + 1053n) %
          BigInt(cuts),
      );
      assert.equal(cut(r, id, j), exact);
      assert.equal(encode(decode(exact, gates), gates), String(exact));
    }
const result = {
  method:
    "Factorized audit of the five-field query prefix and four-field suffix at the last work. Check every selector for three editions per work. Test both ends of each independent studio/model, prefix and light/move/offset component of motion IDs. Enumerate all 57,600 suffixes and the 16,800 distinct assigned values in one block. Stride 3571 permutes boundaries modulo the transition count. Rendering is sampled separately.",
  queryPrefixesChecked: prefixes,
  querySuffixesChecked: width,
  node: process.version,
  works: rooms.flatMap((r) => r.works).length,
  queries: perWork,
  sectionSelectors: rooms.length * 28,
  sectionChecks: samples,
  editionAxes: sizes(options),
  motionAxes: sizes(axes),
  prefixCount,
  suffixes: span,
  usedSuffixes: seats.size,
  uniqueDefaultIds: BigInt(prefixCount) * BigInt(seats.size),
  transitionAxes: sizes(gates),
  editions,
  sections,
  motionSettings: total,
  transitionSettings: cuts,
};
fs.writeFileSync(
  "evidence/motif-counts.json",
  JSON.stringify(result, (_, v) => (typeof v === "bigint" ? String(v) : v), 2) + "\n",
);
console.log(result);
