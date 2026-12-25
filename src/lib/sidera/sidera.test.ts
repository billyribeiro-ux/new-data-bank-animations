import { test, expect } from "vite-plus/test";
import { banks, entry, parse } from "../sections";
import {
  works,
  stars,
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
test("Sidera materials and paths are complete", () => {
  expect(traits.length).toBe(families.length);
  for (const v of stars)
    for (const c of [v.glow, v.base, v.high]) expect(c).toMatch(/^#[a-f0-9]{6}$/);
  for (const v of [...axes, ...gates, labels, works.map((w) => w.slug)])
    expect(new Set(v).size).toBe(v.length);
  expect([pages, total, cuts, labels.length]).toEqual([
    3981312000000, 382205952000000, 254803968000, 24,
  ]);
  for (let d = 0; d < works.length; d++) {
    expect(read(d, new URLSearchParams("axis=20&flight=-1&rings=NaN&sector=3.1&moon=54"))).toBe(
      sample(d),
    );
    for (const id of [d * perWork, sample(d), (d + 1) * perWork - 1]) {
      const url = new URL(link(id), "https://example.org");
      expect(read(d, url.searchParams)).toBe(id);
      expect(index(d, address(id))).toBe(id);
      expect(decode(shot(id, 23)).slice(0, 7)).toEqual([works[d].kind, ...address(id).slice(0, 6)]);
    }
  }
});
test("13 digit edition IDs and large transition numbers retain precision", () => {
  const b = banks.findIndex((x) => x.key === "sidera");
  const old = entry(7, 73727999999, 21);
  for (const id of [4294967295, 1000000000000, pages - 1]) {
    const items = [old, ...labels.map((_, s) => entry(b, id, s))];
    expect(parse(items.map((x) => x.key).join(","))).toEqual(items);
    for (let i = 0; i < 23; i++) {
      const x = cut(id, i);
      const precise = Number(((BigInt(id) * 23n + BigInt(i)) * 3571n + 1053n) % BigInt(cuts));
      expect(x).toBe(precise);
      expect(encode(decode(x, gates), gates)).toBe(x);
    }
  }
  expect(parse(b + "-" + pages + "-0," + b + "-0-24")).toEqual([]);
  expect(encode(decode(total - 1))).toBe(total - 1);
  expect(encode(decode(cuts - 1, gates), gates)).toBe(cuts - 1);
});
test("Each family reserves distinct default shots and independent streaks", () => {
  const rows = new Set<number>();
  for (let d = 0; d < 10; d++)
    for (let i = 0; i < 60; i++)
      for (let s = 0; s < 24; s++) rows.add(shot(d * perWork + i, s) % span);
  expect(rows.size).toBe(14400);
  const streaks = gates[7].map((_, i) => travel(i, 0.42, true));
  expect(new Set(streaks.map((f) => f.streak)).size).toBe(54);
  expect(new Set(streaks.map((f) => f.pattern)).size).toBe(1);
});

test("the gallery does not occupy a legacy website path", () => {
  const originals = banks.findIndex((b) => b.key === "original");
  const root = link(0).split("/")[1];
  for (let i = 0; i < banks[originals].count; i++)
    expect(entry(originals, i, 0).url.split("?")[0]).not.toBe("/" + root + "/");
  expect(entry(originals, 2, 0).url).toBe("/pelagic/?section=1");
});
