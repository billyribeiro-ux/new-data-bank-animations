import { expect, test } from "vite-plus/test";
import {
  sites,
  scene,
  find,
  decode,
  link,
  project,
  categories,
  formats,
  studios,
  scripts,
  palettes,
  csv,
  reels,
  count,
} from "./catalog";
import { initial, restore } from "./preferences";
import { transition } from "./optics";
import { prompts } from "./copy";
test("each duet has a distinct URL, title and ordered pair", () => {
  expect(sites).toHaveLength(2000);
  expect(new Set(sites.map((s) => s.name)).size).toBe(2000);
  expect(new Set(sites.map((s) => s.slug)).size).toBe(2000);
  expect(new Set(sites.map((s) => s.lead.id + "/" + s.partner.id)).size).toBe(2000);
  expect(
    sites.every(
      (s) =>
        s.lead.id !== s.partner.id &&
        s.lead.medium === s.partner.medium &&
        /^[a-z]+(?:-[a-z]+)*$/.test(s.slug),
    ),
  ).toBe(true);
  expect(new Set(categories).size).toBe(200);
  expect(new Set(palettes.map((c) => c.join())).size).toBe(200);
  expect(new Set(sites.map((s) => formats[s.skin] + "/" + scripts[s.script])).size).toBe(100);
  expect(() => project(2000)).toThrow();
  expect(() => project(-1)).toThrow();
});
for (const medium of ["2D", "3D"])
  test(medium + " filtering and shot plans", () => {
    const list = find("", medium, "", "", "");
    expect(list).toHaveLength(1000);
    for (const studio of studios) expect(find("", medium, "", "", studio)).toHaveLength(100);
    for (const s of list.slice(0, 10)) {
      expect(find(s.slug, medium, s.category, formats[s.skin], studios[s.studio])).toEqual([s]);
      const plan = Array.from({ length: count }, (_, i) => scene(s, i));
      expect(plan.every((h) => h.title && h.cue && reels[h.reel])).toBe(true);
      expect(new Set(plan.map((h) => h.fx + "/" + h.reel)).size).toBe(160);
      expect(new Set(plan.map((h) => h.cut + "/" + h.move)).size).toBe(80);
      const byReel = reels.map((_, i) => csv(s, "", i)).join("");
      expect(csv(s, "")).toEqual(byReel);
      expect(
        byReel
          .trim()
          .split("\n")
          .every((row, i) => row.endsWith(link(s, i) + "," + link(s, i, false))),
      ).toBe(true);
    }
  });
test("all direct links round trip, invalid scenes cannot start playback", () => {
  for (let n = 0; n < count; n++) expect(decode(link(sites[0], n).split("=")[1])).toBe(n);
  expect(decode(null)).toBe(-1);
  for (const v of ["", "000", "0", "-01", "1", "1e2", "641", "999", " 03"])
    expect(decode(v)).toBe(-2);
  expect(prompts.every((row) => row.length === 6)).toBe(true);
  expect(new Set(prompts.flat()).size).toBe(60);
});
test("the transition covers each cut symmetrically", () => {
  const variants = new Set();
  for (let i = 0; i < 80; i++) {
    const sample = (t: number) => transition(i % 8, Math.floor(i / 8), t);
    expect(sample(0).reveal).toBe(0);
    expect(sample(0.5).reveal).toBe(1);
    expect(sample(-0.34)).toEqual(sample(0.34));
    variants.add(sample(0.34).style);
  }
  expect(variants.size).toBe(80);
});
test("browser preferences validate values, deduplicate and bound scene IDs", () => {
  expect(restore("{")).toEqual(initial());
  expect(restore("null")).toEqual(initial());
  expect(
    restore(
      JSON.stringify({
        saved: [0, 0, -1, 3.5, 639, 640, "1"],
        tone: 7,
        speed: 25,
        level: -4,
        caption: "A".repeat(50),
      }),
    ),
  ).toEqual({ ...initial(), speed: 25, saved: [0, 639], caption: "A".repeat(24) });
});
