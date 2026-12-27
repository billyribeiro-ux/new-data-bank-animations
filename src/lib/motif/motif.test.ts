import { test, expect } from "vite-plus/test";
import { rooms, link, sample, index, read, address, pages, perWork } from "./catalog";
import { cut, cuts, shot, total, axes, decode, encode, gates } from "./motion";
import { entry, parse, source, banks } from "../sections";
for (const { key, r, labels, works } of rooms) {
  const b = banks.findIndex((v) => v.key === key);
  test(key + " stores the first and last section of every study", () => {
    expect(new Set(works.map((w) => w.slug)).size).toBe(240);
    expect(new Set(labels).size).toBe(28);
    for (const [d] of works.entries()) {
      const id = sample(r, d);
      expect(index(d, address(id))).toBe(id);
      expect(read(r, d, new URLSearchParams("brief=60&pitch=-1&move=NaN&light=1.2"))).toBe(id);
      for (const i of [0, 27]) {
        const item = entry(b, id, i);
        expect(item.url).toBe(link(r, id, i));
        expect(parse(item.key)).toEqual([item]);
      }
    }
  });
  test(key + " preserves maximum edition and rejects out-of-range keys", () => {
    expect(banks[b].sections).toBe(216710774784000000n);
    const id = pages - 1;
    expect(read(r, 239, new URLSearchParams(link(r, id).split("?")[1]))).toBe(id);
    expect(Math.floor(id / perWork)).toBe(239);
    expect(parse(b + "-" + id + "-27")).toEqual([entry(b, id, 27)]);
    expect(
      parse([b + "-" + pages + "-0", b + "-" + id + "-28", b + "-9007199254740993-0"].join(",")),
    ).toEqual([]);
    expect(() => source(b, pages)).toThrow(RangeError);
    expect(() => entry(b, id, 28)).toThrow(RangeError);
    for (let s = 0; s < 28; s++) {
      const m = shot(r, id, s);
      expect(encode(decode(m))).toBe(m);
      expect(decode(m)[0]).toBe(r);
      if (s < 27) {
        const transition = cut(r, id, s);
        expect(transition).toBe(
          Number(
            (((BigInt(r + 1) * BigInt(pages) - 1n) * 27n + BigInt(s)) * 3571n + 1053n) %
              BigInt(cuts),
          ),
        );
        expect(encode(decode(transition, gates), gates)).toBe(String(transition));
      }
    }
  });
}
test("Motif lab distinguishes neighbouring IDs above Number precision", () => {
  expect(encode(axes.map((a) => a.length - 1))).toBe(String(total - 1n));
  for (const id of [0n, 9007199254740992n, 9007199254740993n, total - 2n, total - 1n])
    expect(encode(decode(String(id)))).toBe(String(id));
});
