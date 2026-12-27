import { expect, test } from "vite-plus/test";
import { axes, cut, cuts, decode, encode, gates, glyph, shot, total, transition } from "./motion";
import {
  designs,
  inks,
  pieces,
  prints,
  chapters,
  edition,
  link,
  pages,
  read,
  spec,
} from "./collection";
import { banks, entry, parse, source, total as sectionCount } from "../sections";
import { selected } from "../isolated";

test("catalog dimensions, names and paths", () => {
  for (const list of [
    designs.map((x) => x.slug),
    inks.map((x) => x.name),
    pieces.map((x) => x.name),
    prints,
    chapters,
    ...axes,
    ...gates,
  ])
    expect(new Set(list).size).toBe(list.length);
  expect(pages).toBe(2100000);
  expect(total).toBe(134400000);
  expect(cuts).toBe(138240);
  expect(sectionCount).toBe(704453285809455610969028864629936n);
  expect(banks.map((x) => x.sections)).toEqual([
    33600000,
    2340000,
    480000,
    48000,
    1936,
    1244160000,
    46080000000,
    1622016000000,
    95551488000000,
    11179524096000000n,
    ...Array(6).fill(216710774784000000n),
    ...Array(6).fill(27862813900800000000n),
    ...Array(6).fill(3566440179302400000000n),
    ...Array(6).fill(454721122861056000000000n),
    ...Array(6).fill(57776330904698880000000000n),
    ...Array(6).fill(7318335247928524800000000000n),
    ...Array(6).fill(924421294475182080000000000000n),
    ...Array(6).fill(116477083103872942080000000000000n),
  ]);
});
test("chapter links, defaults and transition coverage", () => {
  const used = new Uint8Array(total),
    seen = new Uint8Array(cuts);
  let unique = 0;
  for (let i = 0; i < pages; i++) {
    for (let j = 0; j < chapters.length; j++) {
      const id = shot(i, j);
      if (
        !used[id] &&
        Math.floor(id / 320000) === Math.floor(i / 100000) * 20 + (Math.floor(i / 25) % 20)
      )
        unique++;
      used[id] = 1;
      if (j < 15) seen[cut(i, j)] = 1;
    }
  }
  expect(unique).toBe(33600000);
  expect(seen.every(Boolean)).toBe(true);
}, 30000);
test("all designs restore an edition and independent section from its URL", () => {
  for (let d = 0; d < designs.length; d++) {
    for (const n of [0, 9999, 7317]) {
      const i = d * 10000 + n,
        url = new URL(link(i, n % 16), "https://example.org");
      expect(url.pathname).toBe("/pleat/" + designs[d].slug + "/");
      expect(read(d, url.searchParams)).toBe(i);
      expect(selected(url.searchParams, 16)).toBe(n % 16);
    }
  }
});
test("production sheet follows quantity and repeat", () => {
  for (let i = 0; i < pieces.length; i++) {
    const e = edition(i),
      v = spec(e, 9, 18, " Test ");
    expect(v.by).toBe("Test");
    expect(v.area).toBe(((9 * pieces[i].w * pieces[i].h) / 10000).toFixed(3));
    expect(v.repeat).toBe(18);
  }
});
test("motion and cut handles can be edited without collisions", () => {
  for (let i = 0; i < total; i += 17033) expect(encode(decode(i))).toBe(i);
  let valid = 0;
  for (let i = 0; i < cuts; i++) if (encode(decode(i, gates), gates) === i) valid++;
  expect(valid).toBe(cuts);
  expect(
    new Set(gates[0].map((_, i) => transition(encode([i, 0, 0, 0], gates), 0.41, true).mask)).size,
  ).toBe(24);
  expect(
    new Set(gates[1].map((_, i) => transition(encode([1, i, 0, 0], gates), 0.41, false).art)).size,
  ).toBe(24);
  expect(
    new Set(gates[2].map((_, i) => transition(encode([1, 0, i, 0], gates), 0.41, true).art)).size,
  ).toBe(24);
  expect(new Set(gates[3].map((_, i) => glyph(i, 3, 0.39))).size).toBe(10);
});
for (const [i, b] of banks.entries())
  test(b.name + " section links survive sequence serialization", () => {
    for (const n of [0n, BigInt(b.count) / 2n, BigInt(b.count) - 1n]) {
      const e = source(i, n),
        items = e.labels.map((_, j) => entry(i, n, j));
      expect(parse(items.map((x) => x.key).join(","))).toEqual(items);
      for (const [j, item] of items.entries())
        expect(selected(new URL(item.url, "https://example.org").searchParams, items.length)).toBe(
          j,
        );
    }
    expect(parse(`3-500000-0,${banks.length}-0-0,0-0-16,garbage`)).toEqual([]);
  });
