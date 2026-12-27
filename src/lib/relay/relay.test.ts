import { test, expect } from "vite-plus/test";
import { gate, camera, smooth, takes } from "./score";
import { film, volumes, paper, print } from "./volume";
test("each take has distinct entrance geometry at both aspect ratios", () => {
  expect(new Set(takes).size).toBe(100);
  for (const [w, h] of [
    [360, 730],
    [1440, 830],
  ]) {
    const seen = new Set();
    for (let i = 1; i <= 100; i++) {
      expect(gate(i, 0, w, h)).toBe("inset(100%)");
      expect(gate(i, 1, w, h)).toBe("none");
      const motion = JSON.stringify([gate(i, 0.37, w, h), camera(i, 0.63)]);
      expect(motion).not.toMatch(/NaN|undefined|Infinity/);
      seen.add(motion);
    }
    expect(seen.size).toBe(100);
  }
});
test("the cut starts and lands softly", () => {
  expect(smooth(0)).toBe(0);
  expect(smooth(0.01)).toBeLessThan(0.00002);
  expect(smooth(0.5)).toBe(0.5);
  expect(smooth(0.99)).toBeGreaterThan(0.99998);
  expect(smooth(1)).toBe(1);
});
for (const key of ["wildlight", "vitrine"] as const)
  test(key + " chapters have the same shot and text as their full journey", () => {
    for (const n of [1, volumes[key].folios]) {
      const work = film(key, n);
      const doc = (i: number) => print(paper(key, work.r, work.d, i), n, 100);
      expect(new Set(work.ids).size).toBe(work.labels.length);
      for (let i = 1; i <= work.labels.length; i++) {
        const section = doc(i);
        expect(section).toContain(
          'data-folio="' + n + '" data-take="100" data-chapter="' + i + '"',
        );
        expect(section).not.toContain("@folio@");
        const matches = section.match(/<section .*?<\/section>/g)!;
        expect(matches).toHaveLength(1);
        expect(doc(0)).toContain(matches[0]);
      }
    }
  });
