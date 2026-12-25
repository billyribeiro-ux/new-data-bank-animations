import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import fs from "node:fs";
const hooks = registerHooks({
  resolve(name, context, next) {
    return next(name.startsWith(".") && !name.endsWith(".ts") ? name + ".ts" : name, context);
  },
});
const { works, labels, perWork, pages, options, link, read, index, address } =
  await import("../src/lib/sidera/catalog.ts");
const { shot, span, total, cut, cuts, decode, encode, gates, axes } =
  await import("../src/lib/sidera/motion.ts");
const { banks, entry, parse } = await import("../src/lib/sections.ts");
const { selected } = await import("../src/lib/isolated.ts");
hooks.deregister();
const bank = banks.findIndex((b) => b.key === "sidera");
const sizes = (a) => a.map((x) => x.length);
const product = (a) => a.reduce((p, n) => p * n, 1);
for (const v of [works.map((x) => x.slug), labels, ...options, ...axes, ...gates])
  assert.equal(new Set(v).size, v.length);
assert.deepEqual(sizes(options), [20, 20, 20, 20, 32, 54, 60]);
assert.equal(product(sizes(options)), perWork);
assert.equal(works.length, 240);
assert.equal(labels.length, 24);
assert.equal(pages, banks[bank].count);
assert.equal(pages, works.length * perWork);
assert.deepEqual(sizes(axes), [24, 20, 20, 20, 20, 32, 54, 20, 16, 15, 12]);
assert.deepEqual(sizes(gates), [24, 20, 20, 16, 30, 32, 32, 54]);
// The URL has independent work, query and section components.
let samples = 0;
for (const [d, work] of works.entries()) {
  assert.match(work.slug, /^[a-z]+$/);
  for (const offset of [0, perWork - 1, (d * 98171) % perWork]) {
    const id = d * perWork + offset;
    const book = new URL(link(id), "https://example.org");
    assert.equal(book.pathname, "/sidera/" + work.slug + "/");
    assert.equal(book.search, new URL(link(offset), "https://example.org").search);
    assert.equal(read(d, book.searchParams), id);
    for (const [j, label] of labels.entries()) {
      const item = entry(bank, id, j);
      assert.equal(link(id, j), item.url);
      assert.equal(item.url, link(id) + "&section=" + (j + 1));
      assert.equal(item.name, label);
      assert.equal(selected(new URL(item.url, "https://example.org").searchParams, 24), j);
      assert.deepEqual(parse(item.key), [item]);
      samples++;
    }
  }
}
// Link concatenates three independent fields: path, query and section.
const d = works.length - 1,
  width = 54 * 60,
  prefixes = perWork / width;
for (let i = 0; i < prefixes + width; i++) {
  const offset = i < prefixes ? i * width : perWork - width + i - prefixes;
  const id = d * perWork + offset;
  const path = link(id);
  const q = new URLSearchParams(path.split("?")[1]);
  const suffix = "&moon=" + (Math.floor(offset / 60) % 54) + "&flight=" + (offset % 60);
  if (!path.endsWith(suffix) || read(d, q) !== id || index(d, address(id)) !== id)
    throw Error("Lost query " + id);
}
// Each independent motion prefix consists of class, five query fields and moon.
const prefixCount = product(sizes(axes.slice(0, 7)));
for (let i = 0; i < prefixes + 54 + 24; i++) {
  const block =
    i < prefixes ? i * 54 : i < prefixes + 54 ? i - prefixes : (i - prefixes - 54) * prefixes * 54;
  const first = Math.floor(block / (prefixes * 54)) * 10 * perWork + (block % (prefixes * 54)) * 60;
  const id = shot(first, 0);
  if (
    id !== block * span + 23 ||
    encode(decode(id)) !== id ||
    shot(first + 9 * perWork + 59, 23) !== block * span + ((14399 * 15401 + 23) % span)
  )
    throw Error("Invalid motion prefix " + block);
}
const seats = new Set();
for (let variant = 0; variant < 10; variant++)
  for (let brief = 0; brief < 60; brief++)
    for (let j = 0; j < 24; j++) {
      const id = shot(variant * perWork + brief, j);
      assert.ok(id >= 0 && id < span);
      seats.add(id);
    }
assert.equal(seats.size, 14400);
for (let i = 0; i < span; i++) assert.equal(encode(decode(total - span + i)), total - span + i);
assert.equal(prefixCount * span, total);
const sections = pages * labels.length;
assert.equal(prefixCount * seats.size, sections);
assert.equal(sections, banks[bank].sections);
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
assert.equal(gcd(3571, cuts), 1);
assert.ok(Number.isSafeInteger(pages * 23) && Number.isSafeInteger(cuts * 3571 + 1053));
assert.ok(pages * 23 >= cuts);
assert.equal(product(sizes(gates)), cuts);
for (const id of [0, 1, pages - 1, Math.floor(cuts / 23), Math.floor(pages / 2)])
  for (let j = 0; j < 23; j++) {
    const exact = Number(((BigInt(id) * 23n + BigInt(j)) * 3571n + 1053n) % BigInt(cuts));
    assert.equal(cut(id, j), exact);
    assert.equal(encode(decode(exact, gates), gates), exact);
  }
const result = {
  method:
    "Factorized address audit. Test all five-field query prefixes and all moon and flight suffixes independently on the highest slug. Test three editions and every selector per slug. Verify independent class, query and moon components of motion prefixes at both row extremes and enumerate all 57,600 suffixes. Each prefix has 14,400 distinct assigned shots. Coprime stride 3571 permutes section boundaries modulo the transition count. Rendering is sampled separately.",
  queryPrefixesChecked: prefixes,
  querySuffixesChecked: width,
  node: process.version,
  works: works.length,
  queries: perWork,
  sectionSelectors: labels.length,
  sectionChecks: samples,
  editionAxes: sizes(options),
  motionAxes: sizes(axes),
  prefixCount,
  suffixes: span,
  usedSuffixes: seats.size,
  uniqueDefaultIds: prefixCount * seats.size,
  transitionAxes: sizes(gates),
  editions: pages,
  sections,
  motionSettings: total,
  transitionSettings: cuts,
};
fs.writeFileSync("evidence/sidera-counts.json", JSON.stringify(result, null, 2) + "\n");
console.log(result);
