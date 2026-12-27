import { test, expect } from "vite-plus/test";
import {
  fields,
  studios,
  directions,
  features,
  project,
  link,
  parseRoute,
  score,
  total,
  restore,
  fresh,
  titles,
} from "./catalog";
import { print } from "./print";
import { kinetic } from "./kinetic";
import { sites } from "../dispatch/catalog";
import { editions } from "../catalog";
test("Vista adds 49 sets the size of the existing directory", () => {
  expect(total).toBe(49 * (sites.length + editions.length));
  expect(total).toBe(fields.flatMap((f) => f.topics).length * directions.length * studios.length);
  const ids = new Set<number>(),
    names = new Set([...sites, ...editions].map((s) => s.name.toLowerCase()));
  let positions = 0;
  for (let i = 0; i < total; i++) {
    const id = (i * 30323) % total;
    const s = project(id);
    ids.add(id);
    names.add(s.name.toLowerCase());
    positions += s.length;
  }
  expect(ids.size).toBe(total);
  expect(names.size).toBe(100000);
  expect(positions).toBe(3332000);
});
test("chapter order preserves the three studio steps, proof and footer", () => {
  const roles = new Set();
  for (const s of features) {
    const order = score(s);
    expect(order.length).toBe(s.length);
    expect(new Set(order).size).toBe(order.length);
    expect(order[0]).toBe("cover");
    expect(order.filter((k) => k.startsWith("param"))).toEqual(["param0", "param1", "param2"]);
    expect(order.slice(-4)).toEqual(["proof", "review", "save", "footer"]);
    for (const [i, k] of order.entries()) {
      roles.add(k);
      for (const solo of [true, false]) {
        const result = parseRoute(link(s, i, solo));
        expect(result?.site.id).toBe(s.id);
        expect(result?.i).toBe(i);
        expect(result?.solo).toBe(solo);
      }
    }
  }
  expect(roles.size).toBe(Object.keys(titles).length);
});
test("guards invalid addresses, per-site storage and SVG values", () => {
  const s = features[0];
  for (const link of [
    "#/bad",
    "#/",
    "/foo",
    "#/" + s.slug + "/00",
    "#/" + s.slug + "/solo/99",
    "#/" + s.slug + "/-1",
  ])
    expect(parseRoute(link)).toBeUndefined();
  expect(() => project(-1)).toThrow();
  expect(() => project(total)).toThrow();
  for (const d of ["{}", "[]", "null", "oops", JSON.stringify({ ...fresh(s), values: [1, 2, 3] })])
    expect(restore(s, d)).toEqual(fresh(s));
  const data = { ...fresh(s), note: "<script>alert(1)</script>", rotation: 270, tone: 2 };
  expect(restore(s, JSON.stringify(data))).toEqual(data);
  expect(print(s, data)).not.toContain("script");
});
for (const s of features)
  test(s.name + " controls change the print and support a reduced-motion loop", () => {
    const original = print(s, fresh(s));
    expect(kinetic(s, original)).toContain("@media (prefers-reduced-motion:no-preference)");
    expect(kinetic(s, original)).toContain('class="pulse' + s.id + '"');
    for (const [i, step] of s.studio.steps.entries()) {
      const p = fresh(s);
      p.values[i] = step.max;
      expect(print(s, p)).not.toBe(original);
      expect(print(s, p)).not.toMatch(/NaN|undefined|Infinity/);
    }
  });
