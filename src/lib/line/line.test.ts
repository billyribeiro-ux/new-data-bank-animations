import { test, expect } from "vite-plus/test";
import {
  cities,
  regions,
  routes,
  stock,
  skies,
  guides,
  labels,
  edition,
  index,
  read,
  link,
  sample,
  ticket,
  pages,
  perCity,
} from "./atlas";
import { axes, gates, encode, decode, total, cuts, shot, cut, travel, typeMove } from "./motion";
import { parse, entry } from "../sections";

test("every component of the address has distinct meaning", () => {
  for (const a of [
    cities.map((c) => c.slug),
    regions,
    routes,
    stock,
    skies.map((s) => s.name),
    guides.map((g) => g.name),
    labels,
    ...axes,
    ...gates,
  ])
    expect(new Set(a).size).toBe(a.length);
  expect(pages).toBe(69120000);
  expect(total).toBe(5308416000);
  expect(cuts).toBe(4608000);
  expect(labels.length).toBe(18);
  expect(perCity).toBe(288000);
});
test("all 240 landing pages link to the right city and chapter", () => {
  for (const [n, c] of cities.entries()) {
    for (const id of [n * perCity, sample(n), (n + 1) * perCity - 1]) {
      const u = new URL(link(id, 17), "https://example.org");
      expect(u.pathname).toBe("/line/" + c.slug + "/");
      expect(read(n, u.searchParams)).toBe(id);
      expect(entry(5, id, 17).url).toBe(link(id, 17));
      expect(parse(entry(5, id, 17).key)).toEqual([entry(5, id, 17)]);
    }
  }
  expect(parse("5-69120000-0,5-0-18,5-123456789-1")).toEqual([]);
  expect(index(239, 19, 19, 19, 35)).toBe(pages - 1);
});
test("all 18 default shots match the destination, route, train and sky", () => {
  for (const i of [0, 15, 91, 134, 239]) {
    const site = edition(sample(i));
    const ids = labels.map((_, j) => shot(site.id, j));
    expect(new Set(ids).size).toBe(labels.length);
    for (const id of ids)
      expect(decode(id).slice(0, 4)).toEqual([site.place.land, site.line, site.train, site.light]);
  }
});
test("addresses above 32 bits remain exact", () => {
  for (const id of [0, 2147483647, 2147483648, 4294967295, 4294967296, total - 1]) {
    expect(encode(decode(id))).toBe(id);
  }
  expect(encode(axes.map((a) => a.length - 1))).toBe(total - 1);
});
test("all cuts occur by default", () => {
  const seen = new Uint8Array(cuts);
  for (let i = 0; i < cuts; i++) seen[cut(Math.floor(i / 17), i % 17)] = 1;
  expect(seen.every(Boolean)).toBe(true);
});
test("all cuts start and end with the active artwork and type at rest", () => {
  const style = (i: number, p: number, enter: boolean) => {
    const t = travel(i, p, enter);
    return [t.alpha, t.art, typeMove(t, 3, 7)];
  };
  for (let i = 0; i < cuts; i += 17431) {
    expect(style(i, 0, false)).toEqual(style(i, 1, true));
  }
});
for (const [j, g] of guides.entries())
  test(g.name + " itinerary responds to seat, station and transfer length", () => {
    const e = edition(index(j, j % 20, j % 20, j % 20, j)),
      a = ticket(e, 0, 0, 10, 1, ""),
      b = ticket(e, 2, 3, 60, 3, "Via the ridge");
    expect(new Set(e.stops.map((s) => s.name)).size).toBe(4);
    expect(a.stops.slice(0, 2)).toEqual(b.stops.slice(0, 2));
    expect(a.stops[2].arrival).not.toBe(b.stops[2].arrival);
    expect(a.note).toBe(g.cue);
    expect(b.note).toBe("Via the ridge");
    expect(b.party).toBe(3);
    expect(b.favourite).toBe(e.stops[3].name);
    expect(a.seat).not.toBe(b.seat);
  });
