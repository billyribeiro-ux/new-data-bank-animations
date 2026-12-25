import { test, expect } from "vite-plus/test";
import { banks, entry, parse } from "../sections";
import {
  works,
  lights,
  labels,
  traits,
  families,
  index,
  address,
  pages,
  link,
  read,
  perWork,
  sample,
} from "./catalog";
import { axes, gates, travel, shot, cut, decode, encode, span, total, cuts } from "./motion";
test("Hadal materials and paths are complete", () => {
  expect(traits.length).toBe(families.length);
  for (const v of lights)
    for (const c of [v.glow, v.tip, v.ocean]) expect(c).toMatch(/^#[a-f0-9]{6}$/);
  for (const v of [...axes, ...gates, labels, works.map((w) => w.slug)])
    expect(new Set(v).size).toBe(v.length);
  expect([pages, total, cuts, labels.length]).toEqual([73728000000, 7077888000000, 4718592000, 22]);
  for (let d = 0; d < works.length; d++) {
    expect(read(d, new URLSearchParams("form=20&mission=-1&site=NaN&flow=3.1"))).toBe(sample(d));
    for (const id of [d * perWork, sample(d), (d + 1) * perWork - 1]) {
      const url = new URL(link(id), "https://example.org");
      expect(read(d, url.searchParams)).toBe(id);
      expect(index(d, address(id))).toBe(id);
      expect(decode(shot(id, 21)).slice(0, 6)).toEqual([works[d].kind, ...address(id).slice(0, 5)]);
    }
  }
});
test("11 digit edition IDs and large transition numbers retain precision", () => {
  const b = banks.findIndex((x) => x.key === "hadal");
  const old = entry(6, 2303999999, 19);
  for (const id of [4294967295, 10000000000, pages - 1]) {
    const items = [old, ...labels.map((_, s) => entry(b, id, s))];
    expect(parse(items.map((x) => x.key).join(","))).toEqual(items);
    for (let i = 0; i < 21; i++) {
      const x = cut(id, i);
      const precise = Number(((BigInt(id) * 21n + BigInt(i)) * 3571n + 1053n) % BigInt(cuts));
      expect(x).toBe(precise);
      expect(encode(decode(x, gates), gates)).toBe(x);
    }
  }
  expect(parse(b + "-" + pages + "-0," + b + "-0-22")).toEqual([]);
  expect(encode(decode(total - 1))).toBe(total - 1);
  expect(encode(decode(cuts - 1, gates), gates)).toBe(cuts - 1);
});
test("Each family reserves distinct default shots and independent flares", () => {
  const rows = new Set<number>();
  for (let d = 0; d < 10; d++)
    for (let i = 0; i < 60; i++)
      for (let s = 0; s < 22; s++) rows.add(shot(d * perWork + i, s) % span);
  expect(rows.size).toBe(13200);
  const flares = gates[6].map((_, i) => travel(i, 0.42, true));
  expect(new Set(flares.map((f) => f.flare)).size).toBe(32);
  expect(new Set(flares.map((f) => f.pattern)).size).toBe(1);
});

test("the gallery does not occupy a legacy website path", () => {
  const originals = banks.findIndex((b) => b.key === "original");
  const root = link(0).split("/")[1];
  for (let i = 0; i < banks[originals].count; i++)
    expect(entry(originals, i, 0).url.split("?")[0]).not.toBe("/" + root + "/");
  expect(entry(originals, 2, 0).url).toBe("/pelagic/?section=1");
});
