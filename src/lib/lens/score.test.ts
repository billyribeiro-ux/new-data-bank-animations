import { expect, test } from "vite-plus/test";
import { sites, groups } from "./editorial/index.ts";
import { plan, sample, timing, veil, position, url, count, directory } from "./score.ts";
test("every chapter goes to the correct position in full and solo mode", () => {
  expect(sites).toHaveLength(500);
  expect(groups).toHaveLength(20);
  for (const k of ["slug", "name", "intro"] as const)
    expect(new Set(sites.map((s) => s[k])).size).toBe(500);
  for (let i = 0; i < 20; i++) expect(sites.filter((s) => s.group === i)).toHaveLength(25);
  for (const s of sites) {
    expect(s.sections).toHaveLength(count);
    expect(s.sections.every((sec) => sec.title?.trim() && sec.body?.trim())).toBe(true);
    expect(directory(s, "").trim().split("\n")).toHaveLength(count + 1);
  }
  for (let n = 0; n < count; n++)
    for (const solo of [true, false]) {
      const address = new URL(url(sites[n], n, solo), "https://example.org");
      expect(position(address.searchParams)).toEqual({ solo, index: n, valid: true });
    }
  for (const query of ["solo=25", "chapter=0", "solo=-1", "solo=3.9", "chapter="])
    expect(position(new URLSearchParams(query)).valid).toBe(false);
});
test("continuous camera tracks and distinct transition poses", () => {
  const motions = new Set(),
    types = new Set(),
    cuts = new Set();
  for (const s of sites)
    for (let i = 0; i < count - 1; i++) {
      const h = plan(s, i);
      motions.add(h.track + "." + h.tempo);
      types.add(h.type + "." + h.rhythm);
      cuts.add(JSON.stringify(veil(h.form, h.move, 0.6)));
    }
  expect(motions.size).toBe(100);
  expect(types.size).toBe(100);
  expect(cuts.size).toBe(250);
  for (let k = 0; k < 10; k++) {
    let prev = 0;
    for (let j = 0; j <= 100; j++) {
      const y = timing(k, j / 100);
      expect(y).toBeGreaterThanOrEqual(prev);
      prev = y;
    }
    expect(prev).toBeCloseTo(1);
    const f = sample(k, 1, 0);
    expect(f.dx).toBeCloseTo(0);
    expect(f.dy).toBeCloseTo(0);
    expect(f.deg).toBeCloseTo(0);
    expect(f.z).toBeCloseTo(1);
  }
});
