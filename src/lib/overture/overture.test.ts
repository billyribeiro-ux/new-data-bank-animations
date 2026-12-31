import { test, expect } from "vite-plus/test";
import {
  edition,
  lookup,
  total,
  roles,
  subjects,
  looks,
  programmes,
  path,
  restore,
  initial,
  brief,
  effects,
  fields,
} from "./catalog";
test("the complete inventory has a reversible address, a unique order and all 30 chapters", () => {
  const names = new Set(),
    orders = new Set(),
    pageIds = new Set();
  let scenes = 0,
    broken = 0;
  for (let i = 0; i < total; i++) {
    const s = edition(i);
    names.add(s.slug);
    pageIds.add((i * 2713) % total);
    orders.add(s.chapters.map((c) => c.key).join("|"));
    if (
      lookup(s.slug) !== i ||
      s.chapters.length !== 30 ||
      new Set(s.chapters.map((c) => c.key)).size !== 30
    )
      broken++;
    for (const c of s.chapters) {
      if (!roles[c.key] || !c.title || Number(path(s, c.index).split("=")[1]) !== c.index + 1)
        broken++;
      scenes++;
    }
  }
  expect([names.size, orders.size, pageIds.size, scenes, broken]).toEqual([
    12000, 12000, 12000, 360000, 0,
  ]);
  expect([fields.length, subjects.length, looks.length, programmes.length]).toEqual([
    24, 120, 10, 10,
  ]);
  expect(lookup("unknown")).toBeUndefined();
  expect(() => edition(total)).toThrow(RangeError);
  expect(() => edition(-1)).toThrow(RangeError);
});
test("restore preserves valid input and rejects invalid selections", () => {
  const base = initial();
  expect(restore("broken")).toEqual(base);
  expect(
    restore(
      JSON.stringify({
        party: 0,
        pass: 12,
        day: "2027-02-29",
        picks: [false, false, false],
        dials: [200],
        strokes: ["<markup>"],
      }),
    ),
  ).toEqual(base);
  const valid = {
    ...base,
    party: 12,
    day: "2028-02-29",
    pass: 2,
    picks: [false, true, true],
    strokes: ["2,3 8,9"],
    note: "Hello",
    dials: effects.map(() => 0),
  };
  expect(restore(JSON.stringify(valid))).toEqual(valid);
});
test("each programme allocates the selected rooms and updates estimates", () => {
  for (let i = 0; i < 100; i++) {
    const s = edition(i),
      p = initial();
    p.picks = [true, false, false];
    p.party = 4;
    p.pass = 2;
    const b = brief(s, p);
    expect(b.route).toHaveLength(1);
    expect(b.route[0].room).toBe(s.topic.field.stops[0]);
    expect(b.estimateUSD).toBe((s.program.price + 22) * 4);
    expect(new Set(brief(s, initial()).route.map((r) => r.at)).size).toBe(3);
  }
});
