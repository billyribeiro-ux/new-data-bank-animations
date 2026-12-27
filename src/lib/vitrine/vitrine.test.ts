import { test, expect } from "vite-plus/test";
import {
  plan,
  plans,
  pieceNumber,
  worlds,
  link,
  read,
  address,
  pages,
  sample,
  index,
} from "./catalog";
import { shot, cut, encode, decode, total, cuts, gates, travel } from "./motion";
import { entry, banks, parse } from "../sections";
for (const { r, key, works } of worlds) {
  test(key + " addresses remain exact across integer boundaries", () => {
    const b = banks.findIndex((v) => v.key === key);
    for (const n of [
      0n,
      2n ** 53n - 1n,
      2n ** 53n,
      2n ** 53n + 1n,
      2n ** 64n,
      2n ** 64n + 1n,
      2n ** 73n,
      2n ** 73n + 1n,
      2n ** 80n,
      2n ** 80n + 1n,
      2n ** 87n,
      2n ** 87n + 1n,
      2n ** 94n - 1n,
      2n ** 94n,
      2n ** 94n + 1n,
      pages - 2n,
      pages - 1n,
    ]) {
      const e = entry(b, n, 39);
      expect(e.id).toBe(String(n));
      expect(parse(e.key)).toEqual([e]);
      expect(JSON.parse(JSON.stringify(e))).toEqual(e);
      const url = new URL(link(r, n, 39), "https://example.org");
      const d = works.findIndex((w) => url.pathname.endsWith("/" + w.slug + "/"));
      expect(index(d, address(n))).toBe(n);
      expect(read(r, d, url.searchParams)).toBe(n);
      expect(url.searchParams.get("section")).toBe("40");
      expect(new Set(Array.from({ length: 40 }, (_, i) => shot(r, n, i))).size).toBe(40);
      expect(new Set(Array.from({ length: 39 }, (_, i) => cut(r, n, i))).size).toBe(39);
    }
    expect(parse([b + "-" + pages + "-0", b + "-0-40", b + "-1e5-1"].join(","))).toEqual([]);
    expect(() => entry(b, Number(pages - 1n), 1)).toThrow();
    expect(
      read(r, 2, new URLSearchParams("spin=108&cut=12&polish=10&score=60&ink=-2&mount=4.2")),
    ).toBe(sample(r, 2));
  });
}
test("Both lab controls retain adjacent large settings", () => {
  for (const id of [total - 1n, total - 2n, 2n ** 64n + 1n])
    expect(encode(decode(id))).toBe(String(id));
  for (const id of [cuts - 1n, cuts - 2n, 2n ** 53n + 1n])
    expect(encode(decode(id, gates), gates)).toBe(String(id));
  expect(
    new Set(Array.from({ length: 120 }, (_, n) => travel(String(n), 0.42, true).prism)).size,
  ).toBe(120);
});
test("Numbered pieces have disjoint site and series boundaries", () => {
  expect(plans).toBe(414720000000);
  const ids = new Set();
  for (let d = 0; d < 1440; d++)
    for (const n of [d * 288000000 + 1, (d + 1) * 288000000]) {
      const { r, id } = plan(n);
      expect(r).toBe(Math.floor(d / 240));
      expect(pieceNumber(r, id)).toBe(n);
      ids.add(link(r, id));
    }
  expect(ids.size).toBe(2880);
  for (const n of [0, plans + 1, 1.5, NaN]) expect(() => plan(n)).toThrow();
});
