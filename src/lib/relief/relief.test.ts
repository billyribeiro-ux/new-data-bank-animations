import { expect, test } from "vite-plus/test";
import { places } from "./places";
import {
  routes,
  studios,
  pages,
  chapterNames,
  edition,
  link,
  shot,
  wipe,
  itinerary,
} from "./catalog";
import { decode, encode, total, cuts, gates, pose } from "./motion";

test("every guide has a distinct address, four landmarks and a usable plan", () => {
  expect(new Set(places.map((p) => p.name)).size).toBe(200);
  expect(new Set(routes.map((r) => r.name)).size).toBe(30);
  expect(new Set(studios.map((s) => s.name)).size).toBe(30);
  expect(pages).toBe(180000);
  expect(chapterNames).toHaveLength(13);
  const names = new Set<string>();
  let invalid = 0;
  for (let i = 0; i < pages; i++) {
    const site = edition(i);
    names.add(site.title);
    if (
      site.slug.slice(0, 6) !== String(i + 1).padStart(6, "0") ||
      site.marks.some((p) => !p.title || !p.cue) ||
      new Set(site.marks.map((m) => m.k)).size !== 4
    )
      invalid++;
  }
  expect(invalid).toBe(0);
  expect(names.size).toBe(pages);
  expect(link(-1)).toBe(link(pages - 1));
  expect(link(pages)).toBe(link(0));
});
test("all default scenes use unique motion addresses within their terrain family", () => {
  const used = new Uint8Array(total),
    edits = new Uint8Array(cuts);
  let unique = 0;
  for (let i = 0; i < pages; i++)
    for (let j = 0; j < chapterNames.length; j++) {
      const n = shot(i, j);
      if (!used[n] && Math.floor(n / 500000) === Math.floor(i / 9000)) unique++;
      used[n] = 1;
      if (j < 12) edits[wipe(i, j)] = 1;
    }
  expect(unique).toBe(2340000);
  expect(edits.every((n) => n === 1)).toBe(true);
});
test("every motion and cut can be edited without address collisions", () => {
  let ok = 0;
  for (let i = 0; i < total; i++) if (encode(decode(i)) === i) ok++;
  expect(ok).toBe(10000000);
  for (let i = 0; i < cuts; i++) if (encode(decode(i, gates), gates) === i) ok++;
  expect(ok).toBe(10010000);
});
test("pose returns to the same eye, light source and wind after one loop", () => {
  for (let i = 0; i < 500; i++) {
    const a = decode((i * 397139) % total);
    const first = pose(a, 0.73),
      end = pose(a, 0.73 + 2 * Math.PI);
    for (const key of ["eye", "cloud", "lamp"] as const)
      expect(first[key].every((v, k) => Math.abs(v - end[key][k]) < 1e-8)).toBe(true);
  }
});
for (const s of studios)
  test(s.name + " updates all four stops when quantity and medium change", () => {
    for (const r of routes) {
      const site = edition(s.i + r.i * 30);
      const one = itinerary(site, 0, s.min),
        two = itinerary(site, 2, s.min + 9 * s.step);
      expect(one.choice).not.toBe(two.choice);
      expect(one.total).not.toBe(two.total);
      expect(two.stops.every((stop, k) => stop.label !== one.stops[k].label)).toBe(true);
    }
  });
