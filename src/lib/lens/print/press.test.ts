import { expect, test } from "vite-plus/test";
import { surface } from "./press";
import { sites } from "../editorial/index.ts";

test("a splash propagates to adjacent water, with anchored ends and damping", () => {
  const water = surface();
  water.drop(0.5);
  water.tick();
  expect(water.y[60]).toBeGreaterThan(1);
  expect(water.y[50]).toBe(0);
  for (let n = 0; n < 20; n++) water.tick();
  expect(Math.abs(water.y[50])).toBeGreaterThan(0.01);
  expect(water.y[70]).toBeCloseTo(water.y[50], 5);
  for (let n = 0; n < 120; n++) {
    water.drop(n % 2);
    water.tick();
  }
  expect(water.y[0]).toBe(0);
  expect(water.y[120]).toBe(0);
  for (let n = 0; n < 900; n++) water.tick();
  expect(Math.max(...water.y.map(Math.abs))).toBeLessThan(0.001);
});

test("every chapter has a distinct body with both motif placeholders resolved", () => {
  const bodies = sites.flatMap((s) => s.sections.map((section) => section.body));
  expect(bodies).toHaveLength(12000);
  expect(new Set(bodies).size).toBe(bodies.length);
  expect(bodies.some((body) => /[@~]/.test(body))).toBe(false);
});
