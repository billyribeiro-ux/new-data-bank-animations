import { expect, test } from "vite-plus/test";
import { subjects, effects, formats, titles, url, locate, sheet, plan } from "./catalog";
import { direction } from "./directions";
test("a distinct brief, hook and URL for every site", () => {
  expect(subjects).toHaveLength(200);
  for (const key of ["slug", "theme", "name", "intro"] as const)
    expect(new Set(subjects.map((s) => s[key])).size).toBe(200);
  expect(new Set(subjects.map((s) => s.category)).size).toBe(20);
  expect(new Set(titles).size).toBe(64);
  expect(new Set(subjects.flatMap((s) => s.marks.map((_, i) => direction(s.id, i + 1)))).size).toBe(
    120,
  );
  expect(
    subjects.every(
      (s) => s.marks.length === 6 && new Set(s.marks).size === 6 && /^[a-z]+$/.test(s.slug),
    ),
  ).toBe(true);
});
for (const medium of ["2D", "3D"])
  test(medium + " search, complete scene plans and deep links", () => {
    const list = locate("", medium, "", "");
    expect(list).toHaveLength(100);
    for (const f of formats) expect(locate("", medium, "", f)).toHaveLength(10);
    const solos = new Set<string>(),
      full = new Set<string>();
    for (const s of list) {
      expect(locate(s.theme.toUpperCase(), medium, s.category, formats[s.skin])).toContain(s);
      const { acts, chapters } = plan(s);
      expect(acts).toHaveLength(8);
      expect(new Set(chapters.map((x) => x.fx)).size).toBe(effects.length);
      expect(chapters).toHaveLength(64);
      const rows = sheet(s, "").trim().split("\n");
      expect(rows.every((line, i) => line.endsWith(url(s, i) + "," + url(s, i, false)))).toBe(true);
      for (let i = 0; i < 64; i++) {
        solos.add(url(s, i));
        full.add(url(s, i, false));
      }
    }
    expect(solos.size).toBe(6400);
    expect(full.size).toBe(6400);
  });
