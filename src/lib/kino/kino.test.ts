import { test, expect } from "vite-plus/test";
import {
  edition,
  pack,
  total,
  perWork,
  perTopic,
  program,
  worlds,
  works,
  topics,
  featured,
  size,
  decode,
  url,
  title,
} from "./catalog";
import { saved } from "./io";
import { defaultSettings, restore } from "./view";
import { total as forma } from "../forma/catalog";
import { total as pulse, prior } from "../pulse/catalog";
import { sites } from "../dispatch/catalog";
import { editions } from "../catalog";
test("Kino adds 99 times the named website inventory", () => {
  const previous = forma + pulse + prior + sites.length + editions.length;
  expect(total).toBe(previous * 99);
  expect(total).toBe(4950000000);
  expect(works.length).toBe(150);
  expect(new Set(topics.map((x) => x.name)).size).toBe(500);
  expect(perTopic).toBe(66000);
  expect(perWork).toBe(33000000);
  expect(size).toBe(180);
});
test("IDs survive the unsigned 32-bit boundary in full and solo links", () => {
  for (const id of [
    0,
    1,
    perTopic - 1,
    perTopic,
    perWork - 1,
    perWork,
    2 ** 31 - 1,
    2 ** 31,
    2 ** 32 - 1,
    2 ** 32,
    total - 1,
  ]) {
    const s = edition(id);
    expect(pack(s.work, s.topic, s.color, s.camera, s.air, s.cut, s.format)).toBe(id);
    for (const i of [0, 1, 179])
      for (const solo of [false, true]) expect(decode(url(id, i, solo))).toEqual({ id, i, solo });
  }
  expect(url(total - 1, 179, true)).toBe("#s890999999999");
});
test("Malformed paths and invalid IDs are rejected", () => {
  for (const x of [
    "#s891000000000",
    "#k4950000000",
    "#k0-180",
    "#s1-1",
    "#s01",
    "#k10-0",
    "#s-1",
    "#k1-1.1",
    "#s1e2",
    "#s0-000",
    "#k0?",
  ])
    expect(decode(x)).toBeUndefined();
  for (const id of [-1, 1.4, Infinity, NaN, total]) expect(() => edition(id)).toThrow();
});
test("Each featured programme includes every film, act and editorial role exactly once", () => {
  for (const s of featured) {
    const order = program(s.id);
    expect(order).toEqual(program(s.id));
    expect(order.slice(0, 2)).toEqual([150, s.work]);
    expect(order.slice(-3)).toEqual([162, 163, 164]);
    expect(order.filter((k) => k >= 165).length).toBe(worlds.length);
    expect(order.every((k) => k >= 0 && k < size && title(k))).toBe(true);
    expect(order.length).toBe(new Set(order).size);
    expect(order.length).toBe(180);
  }
});
test("Same lead and subject still produce distinct act orders", () => {
  const unique = new Set();
  for (let id = 0; id < perTopic; id += 67)
    unique.add(
      program(id)
        .filter((k) => k >= 165)
        .join("."),
    );
  expect(unique.size).toBe(Math.ceil(perTopic / 67));
});
test("Settings, sketches and saved reels tolerate malformed local storage", () => {
  const s = featured[0];
  expect(
    restore(s, '{"ink":[["bad"]],"cut":-1,"zoom":10,"rate":0,"camera":12,"color":3.1}'),
  ).toEqual(defaultSettings(s));
  const o = {
    ...defaultSettings(s),
    ink: [
      [
        [0, 0],
        [12, 34],
      ],
    ],
    note: "ready",
    rate: 1.5,
  };
  expect(restore(s, JSON.stringify(o))).toEqual(o);
  expect(saved('["#s890999999999","#s10","#s10","#k1",null,"bad"]')).toEqual([
    "#s890999999999",
    "#s10",
  ]);
});
