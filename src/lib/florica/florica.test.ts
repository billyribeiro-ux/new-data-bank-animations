import { test, expect } from "vite-plus/test";
import { banks, entry, parse } from "../sections";
import {
  works,
  inks,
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
test("Florica materials and paths are complete", () => {
  expect(traits.length).toBe(families.length);
  for (const v of inks)
    for (const c of [v.glow, v.base, v.high]) expect(c).toMatch(/^#[a-f0-9]{6}$/);
  for (const v of [...axes, ...gates, labels, works.map((w) => w.slug)])
    expect(new Set(v).size).toBe(v.length);
  expect([pages, total, cuts, labels.length]).toEqual([
    429981696000000,
    41278242816000000n,
    27518828544000,
    26,
  ]);
  for (let d = 0; d < works.length; d++) {
    expect(
      read(d, new URLSearchParams("lean=20&job=-1&leaf=NaN&garden=3.1&heart=54&wind=108&ink=")),
    ).toBe(sample(d));
    for (const id of [d * perWork, sample(d), (d + 1) * perWork - 1]) {
      const url = new URL(link(id), "https://example.org");
      expect(read(d, url.searchParams)).toBe(id);
      expect(index(d, address(id))).toBe(id);
      expect(decode(shot(id, 25)).slice(0, 8)).toEqual([works[d].kind, ...address(id).slice(0, 7)]);
    }
  }
});
test("15 digit edition IDs and large transition numbers retain precision", () => {
  const b = banks.findIndex((x) => x.key === "florica");
  const old = entry(8, 3981311999999, 23);
  for (const id of [4294967295, 1000000000000, pages - 1]) {
    const items = [old, ...labels.map((_, s) => entry(b, id, s))];
    expect(parse(items.map((x) => x.key).join(","))).toEqual(items);
    for (let i = 0; i < 25; i++) {
      const x = cut(id, i);
      const precise = Number(((BigInt(id) * 25n + BigInt(i)) * 3571n + 1053n) % BigInt(cuts));
      expect(x).toBe(precise);
      expect(encode(decode(x, gates), gates)).toBe(String(x));
    }
  }
  expect(parse(b + "-" + pages + "-0," + b + "-0-26")).toEqual([]);
  for (const id of [2n ** 53n - 1n, 2n ** 53n, 2n ** 53n + 1n, total - 2n, total - 1n])
    expect(encode(decode(id))).toBe(String(id));
  expect(encode(decode(cuts - 1, gates), gates)).toBe(String(cuts - 1));
});
test("Each family reserves distinct default shots and independent veils", () => {
  const rows = new Set<bigint>();
  for (let d = 0; d < 10; d++)
    for (let i = 0; i < 60; i++)
      for (let s = 0; s < 26; s++) rows.add(BigInt(shot(d * perWork + i, s)) % span);
  expect(rows.size).toBe(15600);
  const veils = gates[8].map((_, i) => travel(i, 0.42, true));
  expect(new Set(veils.map((f) => f.petals)).size).toBe(108);
  expect(new Set(veils.map((f) => f.pattern)).size).toBe(1);
});

test("the gallery does not occupy a legacy website path", () => {
  const originals = banks.findIndex((b) => b.key === "original");
  const root = link(0).split("/")[1];
  for (let i = 0; i < banks[originals].count; i++)
    expect(entry(originals, i, 0).url.split("?")[0]).not.toBe("/" + root + "/");
  expect(entry(originals, 2, 0).url).toBe("/pelagic/?section=1");
});
