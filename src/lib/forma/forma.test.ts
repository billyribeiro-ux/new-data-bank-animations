import { test, expect } from "vite-plus/test";
import {
  edition,
  pack,
  program,
  decode,
  featured,
  url,
  total,
  lengthOf,
  works,
  roles,
} from "./catalog";
import { grid, sculpt } from "./geometry";
import { saved } from "./io";
import { restore, defaultSettings } from "./view";
import { total as pulse, prior } from "../pulse/catalog";
import { sites } from "../dispatch/catalog";
import { editions } from "../catalog";

test("Forma adds nine times the prior named inventory", () => {
  expect(total).toBe(9 * (sites.length + editions.length + prior + pulse));
  expect(total).toBe(45000000);
  expect(works).toHaveLength(45);
  expect(roles).toHaveLength(16);
  expect(() => edition(total)).toThrow();
});
test("The length permutation covers every rank once and adds exactly nine times the prior chapter count", () => {
  let a = total,
    b = 15731;
  while (b) [a, b] = [b, a % b];
  expect(a).toBe(1);
  expect(total * 46.5 + 10594224).toBe(9 * 233677136);
});
test("All featured chapters survive direct, standalone and reverse lookup", () => {
  for (const s of [...featured, edition(total - 1)]) {
    expect(pack(s.work, s.topic, s.palette, s.lens, s.finish, s.mode)).toBe(s.id);
    const p = program(s.id);
    expect(p.length).toBe(lengthOf(s.id));
    expect(new Set(p).size).toBe(p.length);
    expect(p.slice(0, 2)).toEqual([45, s.work]);
    expect(p.slice(-3)).toEqual([58, 59, 60]);
    for (const solo of [true, false]) {
      for (const i of p.keys()) expect(decode(url(s.id, i, solo))).toEqual({ id: s.id, i, solo });
      expect(decode(url(s.id, p.length, solo))).toBeUndefined();
    }
  }
});
test("Invalid and duplicate saved routes are discarded", () => {
  for (const path of [
    "#f00",
    "#f45000000",
    "#s-1",
    "#s63",
    "#s2880000000",
    "#f9-0",
    "#f3-1.2",
    "#t1",
    "#s1e4",
  ])
    expect(decode(path)).toBeUndefined();
  expect(saved('["#s0","#f1","#s0",42,null,"#s64"]')).toEqual(["#s0", "#s64"]);
  expect(saved("broken")).toEqual([]);
  const s = featured[0];
  expect(restore(s, '{"phase":-1,"lens":21,"note":[],"zoom":0}')).toEqual(defaultSettings(s));
});
test("All sculpture surfaces stay finite across deformation limits", () => {
  const m = grid(40, 16);
  for (const s of featured) {
    for (const bend of [0.55, 1.35]) {
      sculpt(m, s, s.work, bend / 2, bend);
      expect(m.xyz.every(Number.isFinite) && m.normal.every(Number.isFinite)).toBe(true);
    }
  }
  expect(() => grid(1024, 1024)).toThrow();
});
