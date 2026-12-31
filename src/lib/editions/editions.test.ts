import { expect, test } from "vite-plus/test";
import { collection as paper } from "./paper";
import { collection as volume } from "./volume";
import {
  entry,
  decode,
  route,
  link,
  filter,
  total,
  perLead,
  sections,
  palettes,
  types,
  tours,
  motions,
  csv,
} from "./catalog";
test("original subjects and a complete edition grid", () => {
  expect(new Set([...paper.subjects, ...volume.subjects].map((x) => x.slug)).size).toBe(24);
  expect(perLead).toBe(palettes.length * types.length * tours.length * motions.length);
});
for (const c of [paper, volume]) {
  test(c.title + " covers each edition exactly once with reversible slugs", () => {
    expect(c.subjects).toHaveLength(12);
    expect(c.subjects.every((x) => Object.values(x).every((v) => v.trim()))).toBe(true);
    const ids = filter(c, -1, -1, -1, -1, -1, "", null);
    expect(new Set(ids).size).toBe(total);
    expect(ids.every((i) => decode(c, entry(c, i).slug) === i)).toBe(true);
    expect(new Set(ids.slice(0, 12).map((i) => entry(c, i).lead)).size).toBe(12);
    expect(filter(c, 4, 3, 2, 1, 0, "", null)).toEqual([42310]);
    expect(filter(c, -1, -1, -1, -1, -1, entry(c, 4000).slug, null)).toEqual([4000]);
    expect(filter(c, -1, -1, -1, -1, -1, "", [1, -1, NaN, total, 10])).toEqual([1, 10]);
    expect(() => entry(c, total)).toThrow(RangeError);
    expect(decode(c, c.subjects[0].slug + "-12345")).toBeUndefined();
  });
  test(c.title + " has 48 ordered beats and individually addressable sections", () => {
    const orders = new Set<string>();
    for (let i = 0; i < perLead; i++) {
      const e = route(c, i);
      orders.add(e.order.join("-"));
      if (e.order[0] !== 0 || new Set(e.order).size !== 12 || e.chapters.length !== 48)
        throw Error(e.slug);
    }
    expect(orders.size).toBe(perLead);
    const e = route(c, total - 1);
    const rows = csv(c, e, "").trim().split("\n");
    expect(rows).toHaveLength(sections);
    expect(rows.every((row, i) => row.endsWith(link(e, i) + "," + link(e, i, false)))).toBe(true);
    expect(
      e.chapters.every((x, i) => x.beat === i % 4 && x.world === e.order[Math.floor(i / 4)]),
    ).toBe(true);
    expect(link(e, 0)).toBe("/" + c.key + "/" + e.slug + "/?solo=01");
    expect(link(e, 47, false)).toBe("/" + c.key + "/" + e.slug + "/?chapter=48");
  });
}
