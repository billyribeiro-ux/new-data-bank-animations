import { test, expect } from "vite-plus/test";
import { sites, sectors, address, initial, restore, cost, receipt, bySlug } from "./catalog";
import { pose, snap } from "./timeline";
test("ten projects in every discipline, each with its own named control and programme", () => {
  expect(sites).toHaveLength(120);
  expect(bySlug.size).toBe(120);
  for (const name of sectors) expect(sites.filter((s) => s.industry === name)).toHaveLength(10);
  expect(new Set(sites.map((s) => s.control)).size).toBe(120);
  expect(new Set(sites.map((s) => s.chapters.map((c) => c.key).join())).size).toBe(120);
});
test("all chapter addresses are canonical and separate", () => {
  const paths = new Set<string>();
  for (const s of sites) {
    expect(s.chapters.length).toBeGreaterThanOrEqual(20);
    expect(s.chapters.at(-1)?.key).toBe("s");
    expect(new Set(s.chapters.map((c) => c.key)).size).toBe(s.chapters.length);
    for (const c of s.chapters) {
      expect(c.title.length).toBeGreaterThan(0);
      paths.add(address(s, c.index));
    }
  }
  expect(paths.size).toBe(2514);
});
test("settings survive a save and bad storage is contained", () => {
  for (const s of sites) {
    const p = {
      ...initial(s),
      level: 96,
      offer: 2,
      note: "hello",
      drawing: ["23,27 41,10"],
      bits: [1, 4],
      shots: [-60, 45],
      day: "2027-04-01",
      words: "TEST",
      dial: 73,
      choice: "A",
    };
    expect(restore(s, JSON.stringify(p))).toEqual(p);
    expect(restore(s, "bad")).toEqual(initial(s));
    expect(
      restore(
        s,
        JSON.stringify({
          bits: [1, -1, 1, 24, null],
          shots: [3, "test", 90],
          day: "invalid",
          dial: 300,
        }),
      ),
    ).toEqual({ ...initial(s), bits: [1], shots: [90] });
    expect(restore(s, '{"level":200,"tier":3,"drawing":["<bad>"]}')).toEqual(initial(s));
  }
});
test("estimate changes with each tier and quantity, and receipts match quotes", () => {
  for (const s of sites) {
    const p = initial(s);
    expect(cost(s, p)).toBeLessThan(cost(s, { ...p, tier: 1 }));
    expect(cost(s, p)).toBeLessThan(cost(s, p, 2));
    p.count = 8;
    p.offer = 2;
    p.tier = 2;
    p.amount += s.spec.step;
    expect(receipt(s, p).estimateUSD).toBe(cost(s, p));
    expect(Number.isFinite(cost(s, p))).toBe(true);
  }
});
test("continuous camera positions meet at chapter boundaries", () => {
  for (const s of sites)
    for (const c of s.chapters.slice(1)) {
      const a = pose(s, c.index - 0.00001),
        b = pose(s, c.index);
      expect(
        Math.abs(a.side - b.side) + Math.abs(a.zoom - b.zoom) + Math.abs(a.open - b.open),
      ).toBeLessThan(0.00001);
    }
  expect(snap(0.13, 0)).toBe(1);
  expect(snap(0.98, 1)).toBe(1);
  expect(snap(2.93, 3)).toBe(2);
});
