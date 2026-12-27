import { test, expect } from "vite-plus/test";
import { cues, scenes, titles, stamp, validCue } from "./cue";
import { takes } from "./score";
import { paper, print } from "./volume";
test("unique artwork, typography, and take tuples", () => {
  expect(new Set(scenes).size).toBe(10);
  expect(new Set(titles).size).toBe(10);
  expect(new Set(cues.flatMap((c) => takes.map((t) => [c.scene, c.title, t].join("/")))).size).toBe(
    10000,
  );
  for (const [i, c] of cues.entries()) {
    expect(c.number).toBe(i + 1);
    expect(validCue(String(c.number))).toBe(true);
  }
});
test("malformed cue identifiers", () => {
  for (const code of ["", "0", "01", "+1", "-1", "101", "7.5", "1e1", "abc"])
    expect(validCue(code)).toBe(false);
  expect(() => stamp("broken", 2)).toThrow();
});
for (const volume of ["vitrine", "wildlight"] as const)
  test(volume + " keeps every individual chapter isolated", () => {
    for (let i = 0; i <= (volume === "vitrine" ? 40 : 42); i++) {
      const doc = print(paper(volume, 0, 0, i), 1, 100);
      expect(stamp(doc, 0)).toBe(doc);
      const seen = new Set<string>();
      for (const { number } of cues) {
        const html = stamp(doc, number);
        expect(html).toContain('data-cue="' + number + '" data-folio="1"');
        expect(html).toContain('data-take="100" data-chapter="' + i + '"');
        expect(html.split("<main>")[1]).toBe(doc.split("<main>")[1]);
        seen.add(html);
      }
      expect(seen.size).toBe(100);
    }
  });
