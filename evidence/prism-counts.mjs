import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import fs from "node:fs";
const hooks = registerHooks({
  resolve(name, context, next) {
    return next(name.startsWith(".") && !name.endsWith(".ts") ? name + ".ts" : name, context);
  },
});
const { works, labels, perWork, pages, options, link, read, index, address } =
  await import("../src/lib/prism/catalog.ts");
const { shot, span, total, cut, cuts, decode, encode, gates, axes } =
  await import("../src/lib/prism/motion.ts");
const { banks, entry, parse } = await import("../src/lib/sections.ts");
const { selected } = await import("../src/lib/isolated.ts");
hooks.deregister();
const bank = banks.findIndex((b) => b.key === "prism");
const sizes = (a) => a.map((x) => x.length);
const product = (a) => a.reduce((p, n) => p * n, 1);
for (const v of [works.map((x) => x.slug), labels, ...options, ...axes, ...gates])
  assert.equal(new Set(v).size, v.length);
assert.deepEqual(sizes(options), [20, 20, 20, 20, 60]);
assert.equal(product(sizes(options)), perWork);
assert.equal(works.length, 240);
assert.equal(labels.length, 20);
assert.equal(pages, banks[bank].count);
assert.equal(pages, works.length * perWork);
assert.deepEqual(sizes(axes), [24, 20, 20, 20, 20, 20, 16, 15, 12]);
assert.deepEqual(sizes(gates), [24, 20, 20, 16, 30, 32]);
// The URL has independent work, query and section components.
let samples = 0;
for (const [d, work] of works.entries()) {
  assert.match(work.slug, /^[a-z]+$/);
  for (const offset of [0, perWork - 1, (d * 98171) % perWork]) {
    const id = d * perWork + offset;
    const book = new URL(link(id), "https://example.org");
    assert.equal(book.pathname, "/prism/" + work.slug + "/");
    assert.equal(book.search, new URL(link(offset), "https://example.org").search);
    assert.equal(read(d, book.searchParams), id);
    for (const [j, label] of labels.entries()) {
      const item = entry(bank, id, j);
      assert.equal(link(id, j), item.url);
      assert.equal(item.url, link(id) + "&section=" + (j + 1));
      assert.equal(item.name, label);
      assert.equal(selected(new URL(item.url, "https://example.org").searchParams, 20), j);
      assert.deepEqual(parse(item.key), [item]);
      samples++;
    }
  }
}
const last = works.length - 1;
for (let i = 0; i < perWork; i++) {
  const id = last * perWork + i;
  const q = new URLSearchParams(link(id).split("?")[1]);
  if (read(last, q) !== id || index(last, address(id)) !== id) throw Error("Lost query " + id);
}
console.log("Query and section components verified", perWork, samples);
// A default motion has one prefix for the composition/mark/field/ink/format,
// then a suffix for the work variant, brief and chapter. These variables
// exhaust the source digits and are independent across the two loops.
const prefixCount = product(sizes(axes.slice(0, 5)));
for (let i = 0; i < prefixCount; i++) {
  const first = Math.floor(i / 160000) * 96000000 + (i % 160000) * 60;
  const id = shot(first, 0);
  if (
    id !== i * span + 23 ||
    encode(decode(id)) !== id ||
    shot(first + 9 * perWork + 59, 19) !== i * span + ((11999 * 15401 + 23) % span)
  )
    throw Error("Invalid design prefix " + i);
}
const seats = new Set();
for (let variant = 0; variant < 10; variant++)
  for (let brief = 0; brief < 60; brief++)
    for (let j = 0; j < 20; j++) {
      const id = shot(variant * perWork + brief, j);
      assert.ok(id >= 0 && id < span);
      seats.add(id);
    }
assert.equal(seats.size, 12000);
for (let i = 0; i < span; i++) assert.equal(encode(decode(total - span + i)), total - span + i);
assert.equal(prefixCount * span, total);
const sections = pages * labels.length;
assert.equal(prefixCount * seats.size, sections);
assert.equal(sections, banks[bank].sections);
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
assert.equal(gcd(18181, cuts), 1);
assert.ok(Number.isSafeInteger(pages * 19 * 18181 + 1053));
assert.ok(pages * 19 >= cuts);
assert.equal(product(sizes(gates)), cuts);
for (let i = 0; i < cuts; i += 32) {
  const id = i + 31;
  if (
    encode(decode(id, gates), gates) !== id ||
    cut(Math.floor(i / 19), i % 19) !== (i * 18181 + 1053) % cuts
  )
    throw Error("Transition " + i);
}
for (let i = 0; i < 32; i++) assert.equal(encode(decode(i, gates), gates), i);
const result = {
  method:
    "Factorized verification. Round-trip every query tuple on the highest slug index. Verify all distinct slugs and all section selectors on three editions of every work. Check every motion prefix at both end rows, and enumerate every independent suffix. The first 12,000 occupied suffixes per prefix are distinct by construction. Transition assignment permutes consecutive scene boundaries modulo the settings count with coprime stride 18,181. Browser renders are sampled separately.",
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
fs.writeFileSync("evidence/prism-counts.json", JSON.stringify(result, null, 2) + "\n");
console.log(result);
