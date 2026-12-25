import { expect, test } from "vite-plus/test";
import { catalog, bySlug, graphic, formats, plan, size } from "./books";
import { subjects } from "./subjects";
import { compose, parts, total } from "./score";

test("every published numeric address decodes without aliasing", () => {
  expect(total).toBe(224000);
  let correct = 0;
  for (let id = 0; id < total; id++) if (compose(parts(id)) === id) correct++;
  expect(correct).toBe(total);
});
test("the directory permutation reaches all subjects and formats", () => {
  expect(subjects).toHaveLength(200);
  expect(formats).toHaveLength(20);
  expect(catalog).toHaveLength(4000);
  expect(bySlug.size).toBe(4000);
  expect(new Set(catalog.map((_, i) => (i * 221) % catalog.length)).size).toBe(catalog.length);
  const scores = new Set<number>();
  for (const b of catalog) {
    for (let i = 0; i < size; i++) scores.add(graphic(b.id, i));
  }
  expect(scores.size).toBe(catalog.length * size);
});
test("each edition supports reordering and changing the production quantities", () => {
  for (const b of catalog) {
    const f = b.format;
    const a = plan(b, [0, 1, 2], 0, f.min);
    const z = plan(b, [2, 1, 0], 2, f.max);
    expect(a.total).not.toBe(z.total);
    expect(a.direction).not.toBe(z.direction);
    expect(z.lines.every((l) => l.title && l.span && !l.text.includes("undefined"))).toBe(true);
    expect(z.lines[0].title.toLowerCase()).toBe(b.subject.motifs[2].toLowerCase());
    expect(new Set(b.subject.motifs).size).toBe(3);
  }
});
