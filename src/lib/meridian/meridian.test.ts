import { test, expect } from "vite-plus/test";
import {
  themes,
  subjects,
  total,
  edition,
  lookup,
  labs,
  roles,
  find,
  looks,
  programmes,
  path,
  intro,
} from "./catalog";
import { edition as overture, initial, brief } from "../overture/catalog";
import { csvRow } from "../overture/exports";
test("every theme is represented with five projects and all programme and visual pairs", () => {
  expect([themes.length, subjects.length, programmes.length, looks.length, labs.length]).toEqual([
    60, 300, 20, 20, 18,
  ]);
  expect(themes.every((t) => t.subjects.length === 5 && t.stops.length === 3)).toBe(true);
  expect(total).toBe(120000);
  const ids = find("", -1, -1, -1, null);
  expect(new Set(ids).size).toBe(total);
  expect(ids.every((id) => lookup(intro(id).slug) === id)).toBe(true);
  expect(find("", 23, -1, -1, null)).toHaveLength(2000);
  expect(find("", 0, 3, 7, null)).toHaveLength(5);
  expect(find("sleeper-open-copper", -1, -1, -1, null)).toEqual([10]);
  expect(find("", -1, -1, -1, [3, 17])).toEqual([3, 17]);
  expect(lookup("wrong-wrong-wrong")).toBeUndefined();
  expect(() => edition(total)).toThrow(RangeError);
});
test("every new role appears once with a standalone and a deep link", () => {
  for (let i = 0; i < subjects.length; i++) {
    const s = edition(i * 400 + ((i * 37) % 400));
    expect(s.chapters.map((c) => c.key).sort()).toEqual(Object.keys(roles).sort());
    expect(s.chapters.every((c, x) => c.index === x && c.title.length > 0)).toBe(true);
    expect(s.chapters[47].key).toBe("end");
    expect(csvRow(s, 47, "https://example.test")).toContain(path(s, 47));
    expect(brief(s, initial()).route).toHaveLength(3);
  }
});
test("the original collection keeps its slug, chapter numbers and links", () => {
  const s = overture(0);
  expect(path(s)).toBe("/overture/undertow-open-lagoon/");
  expect(path(s, 19)).toBe("/overture/undertow-open-lagoon/?solo=20");
  expect(s.chapters[19].key).toBe("draw");
  expect(s.chapters).toHaveLength(30);
  expect(edition(0).chapters[37].key).toBe("draw");
});
