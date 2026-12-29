import { test, expect } from "vite-plus/test";
import {
  edition,
  project,
  prior,
  featured,
  combine,
  decode,
  link,
  program,
  scores,
  sectionUrl,
  total,
  title,
} from "./catalog";
import { config, savedList } from "./tools";
import { sites } from "../dispatch/catalog";
import { editions } from "../catalog";
test("50x named directory from Originals, Dispatch and Vista", () => {
  const baseline = sites.length + editions.length + prior;
  expect(baseline).toBe(100000);
  expect(total + baseline).toBe(50 * baseline);
  expect(new Set(scores.map((m) => m.slug)).size).toBe(50);
  const lengths = new Map<number, number>();
  for (let d = 0; d < prior; d += 1000) {
    const sizes = scores.map((m) => combine(project(d), m.index).length);
    expect(sizes.reduce((n, s) => n + s, 0)).toBe(2350);
    for (const n of sizes) lengths.set(n, (lengths.get(n) ?? 0) + 1);
  }
  expect(lengths.size).toBe(10);
  expect(new Set(lengths.values()).size).toBe(1);
});
test("unfiltered pagination visits every Vista base exactly once per motion", () => {
  const ids = Array.from({ length: prior }, (_, i) => (i * 30323) % prior);
  expect(new Set(ids).size).toBe(prior);
});
test("unknown editions, chapter numbers and malformed saved lists are rejected", () => {
  for (const id of [-1, 0.1, total]) expect(() => edition(id)).toThrow();
  for (const path of [
    "#/",
    "#/xyz",
    "#/" + featured[0].slug + "/00",
    "#/" + featured[0].slug + "/solo/99",
  ])
    expect(decode(path)).toBeUndefined();
  expect(savedList("{")).toEqual([]);
  const path = link(featured[0], 2, true);
  expect(savedList(JSON.stringify([path, link(featured[1]), path, false, null, "url"]))).toEqual([
    path,
  ]);
  const defaults = config(featured[0]);
  expect(
    config(featured[0], JSON.stringify({ ...defaults, speed: 999, tone: -1, gain: 0 })),
  ).toEqual(defaults);
});
for (const s of featured)
  test(s.name + " resolves complete and isolated chapters", () => {
    const order = program(s);
    expect(order).toHaveLength(s.length);
    expect(new Set(order).size).toBe(order.length);
    expect(order[0]).toBe(50);
    expect(order[3]).toBe(s.lead);
    expect(order.slice(-3)).toEqual([65, 66, 67]);
    expect(order.filter((k) => k >= 50)).toHaveLength(18);
    expect(order.filter((k) => k >= 60 && k <= 63)).toEqual([60, 61, 62, 63]);
    for (const [i, k] of order.entries()) {
      const solo = decode(sectionUrl(s, k)),
        full = decode(link(s, i));
      if (
        !solo?.solo ||
        solo.i !== i ||
        solo.site.id !== s.id ||
        !full ||
        full.solo ||
        full.i !== i ||
        full.site.id !== s.id ||
        !title(s, k)
      )
        throw Error(link(s, i));
    }
  });
