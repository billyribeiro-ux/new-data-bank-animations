import { test, expect } from "vite-plus/test";
import { worlds, link, read, address, pages, sample, index } from "./catalog";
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
      pages - 2n,
      pages - 1n,
    ]) {
      const e = entry(b, n, 33);
      expect(e.id).toBe(String(n));
      expect(parse(e.key)).toEqual([e]);
      expect(JSON.parse(JSON.stringify(e))).toEqual(e);
      const url = new URL(link(r, n, 33), "https://example.org");
      const d = works.findIndex((w) => url.pathname.endsWith("/" + w.slug + "/"));
      expect(index(d, address(n))).toBe(n);
      expect(read(r, d, url.searchParams)).toBe(n);
      expect(url.searchParams.get("section")).toBe("34");
      expect(new Set(Array.from({ length: 34 }, (_, i) => shot(r, n, i))).size).toBe(34);
      expect(new Set(Array.from({ length: 33 }, (_, i) => cut(r, n, i))).size).toBe(33);
    }
    expect(parse([b + "-" + pages + "-0", b + "-0-34", b + "-1e5-1"].join(","))).toEqual([]);
    expect(() => entry(b, Number(pages - 1n), 1)).toThrow();
    expect(
      read(r, 2, new URLSearchParams("wave=108&path=12&swarm=10&score=60&tint=-2&light=4.2")),
    ).toBe(sample(r, 2));
  });
}
test("Both lab controls retain adjacent large settings", () => {
  for (const id of [total - 1n, total - 2n, 2n ** 64n + 1n])
    expect(encode(decode(id))).toBe(String(id));
  for (const id of [cuts - 1n, cuts - 2n, 2n ** 53n + 1n])
    expect(encode(decode(id, gates), gates)).toBe(String(id));
  expect(
    new Set(Array.from({ length: 120 }, (_, n) => travel(String(n), 0.42, true).slit)).size,
  ).toBe(120);
});
