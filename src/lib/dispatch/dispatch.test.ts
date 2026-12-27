import { test, expect } from "vite-plus/test";
import { editions } from "../catalog";
import { address, sites, bySlug, formats, subjects, group, duration, image } from "./catalog";
import { fresh, localKey, sum, writePlan, summary } from "./plan";
test("tenfold named site inventory with unique paths", () => {
  expect(editions).toHaveLength(200);
  expect(editions.reduce((n, s) => n + s.chapters.length, 0)).toBe(1936);
  expect(subjects).toHaveLength(30);
  expect(formats).toHaveLength(6);
  expect(sites).toHaveLength(1800);
  expect(bySlug.size).toBe(1800);
  expect(new Set([...editions, ...sites].map((s) => s.name)).size).toBe(2000);
  expect(new Set(sites.map(localKey)).size).toBe(sites.length);
  expect(new Set(sites.map((s) => s.topic.subject)).size).toBe(300);
});
test("all sequences keep 24 distinct roles, steps in order and a reachable footer", () => {
  const paths = new Set(),
    flows = new Set();
  for (const s of sites) {
    paths.add(address(s));
    expect(s.chapters[0].type).toBe("cover");
    expect(s.chapters.at(-1)?.type).toBe("footer");
    expect(s.chapters).toHaveLength(24);
    expect(new Set(s.chapters.map((c) => c.type)).size).toBe(24);
    expect(s.chapters.filter((c) => s.format.steps.includes(c.label)).map((c) => c.label)).toEqual(
      s.format.steps,
    );
    expect(s.chapters[s.action].label).toBe(s.format.steps[0]);
    flows.add(s.chapters.map((c) => c.type).join("/"));
    s.chapters.forEach((_, i) => paths.add(address(s, i)));
  }
  expect(paths.size).toBe(45000);
  expect(flows.size).toBe(60);
});
test("art references, readings and export IDs", () => {
  const plans = new Set();
  for (const s of sites) {
    expect(new Set(Array.from({ length: 8 }, (_, i) => image(s, i))).size).toBeGreaterThanOrEqual(
      5,
    );
    const p = fresh();
    p.favorites = [1];
    p.note = "A field note";
    const text = writePlan(s, p);
    expect(text).toContain(s.name);
    expect(text).toContain("★ " + s.chapters[1].label);
    expect(text).toContain(p.note);
    plans.add(text);
  }
  expect(plans.size).toBe(1800);
});
test("reading time and print quote use the selected pieces", () => {
  const p = fresh();
  p.selected = [0, 2];
  expect(sum(sites[0], p)).toBe(duration(sites[0], 0) + duration(sites[0], 2) + " min read");
  p.size = 2;
  p.count = 2;
  p.frame = 1;
  p.stock = 2;
  expect(sum(sites[1], p)).toBe("$" + (2 * sites[1].price + 24 + 2 * (36 + 32 + 12)) * 2);
});
test("stay, gallery, syllabus and pass calculations", () => {
  const p = fresh();
  p.selected = [2];
  p.guests = 4;
  p.nights = 3;
  expect(sum(sites[2], p)).toBe("$" + 3 * (88 + sites[2].price + 24 + 50));
  p.minutes = 20;
  p.selected = [2, 0];
  expect(sum(sites[3], p)).toBe("40 min visit");
  expect(summary(sites[3], p)).toContain(
    group(sites[3])[2].title + " → " + group(sites[3])[0].title,
  );
  expect(sum(sites[4], p)).toBe("2 / 3 complete");
  p.pass = 1;
  expect(sum(sites[5], p)).toBe("$" + 4 * (sites[5].price + 25));
  p.selected = [];
  expect(sum(sites[5], p)).toBe("$0");
});
