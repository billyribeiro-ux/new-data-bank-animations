import { expect, test } from "vite-plus/test";
import { banks, entry, parse } from "../sections";
import {
  address,
  works,
  index,
  link,
  read,
  pages,
  sample,
  perWork,
  options,
  labels,
} from "./catalog";
import { axes, total, encode, decode, shot, span, cut, cuts, gates, travel } from "./motion";
test("Prism products and paths are unambiguous", () => {
  for (const list of [works.map((w) => w.slug), labels, ...options, ...axes, ...gates])
    expect(new Set(list).size).toBe(list.length);
  expect([works.length, perWork, pages, labels.length, total, cuts]).toEqual([
    240, 9600000, 2304000000, 20, 221184000000, 147456000,
  ]);
  const keys = works.map((_, d) => sample(d));
  expect(new Set(keys).size).toBe(240);
  for (const [d, id] of keys.entries()) {
    expect(read(d, new URLSearchParams())).toBe(id);
    expect(index(d, address(id))).toBe(id);
    expect(read(d, new URL(link(id), "https://example.org").searchParams)).toBe(id);
  }
});
test("Prism selectors and motion settings stay exact above signed 32-bit", () => {
  const b = banks.findIndex((x) => x.key === "prism");
  for (const id of [0, 2147483647, 2147483648, pages - 1]) {
    const items = labels.map((_, j) => entry(b, id, j));
    expect(parse(items.map((x) => x.key).join(","))).toEqual(items);
    const codes = items.map((x) => shot(id, x.s));
    expect(new Set(codes).size).toBe(20);
    for (const [j, v] of codes.entries()) {
      expect(encode(decode(v))).toBe(v);
      expect(decode(v).slice(0, 5)).toEqual([
        Math.floor(id / (perWork * 10)),
        ...address(id).slice(0, 4),
      ]);
      if (j < 19) expect(encode(decode(cut(id, j), gates), gates)).toBe(cut(id, j));
    }
  }
  expect(parse(b + "-" + pages + "-0," + b + "-0-20")).toEqual([]);
  expect(encode(decode(total - 1))).toBe(total - 1);
  expect(encode(decode(cuts - 1, gates), gates)).toBe(cuts - 1);
});
test("Each default suffix is distinct, and screens are independently controllable", () => {
  const defaults = new Set<number>();
  for (let variant = 0; variant < 10; variant++)
    for (let brief = 0; brief < 60; brief++)
      for (let j = 0; j < 20; j++) defaults.add(shot(variant * perWork + brief, j) % span);
  expect(defaults.size).toBe(12000);
  const screens = gates[5].map((_, j) => travel(j, 0.31, true));
  expect(new Set(screens.map((x) => x.pattern)).size).toBe(32);
  expect(new Set(screens.map((x) => x.mask)).size).toBe(1);
});
