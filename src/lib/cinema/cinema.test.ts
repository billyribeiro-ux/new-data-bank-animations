import { expect, test } from "vite-plus/test";
import { stories } from "./stories";
import { chapters, formats, link, motion, pages, plan, select, splice, views } from "./catalog";
import { cuts, total, decode, encode, cutAxes, form, patch, rhythm, lens, light } from "./motion";

test("the index covers every story, angle and format", () => {
  expect(stories).toHaveLength(200);
  expect(new Set(stories.map((s) => s.title)).size).toBe(200);
  expect(new Set(stories.map((s) => s.pitch)).size).toBe(200);
  expect(formats).toHaveLength(20);
  expect(views).toHaveLength(10);
  expect(pages).toBe(40000);
  expect(chapters).toHaveLength(12);
  expect(link(-1)).toBe(link(pages - 1));
  expect(link(pages)).toBe(link(0));
  const urls = new Set<string>(),
    shots = new Set<number>(),
    wipes = new Set<number>();
  for (let n = 0; n < pages; n++) {
    urls.add(link(n));
    for (let i = 0; i < 12; i++) {
      shots.add(motion(n, i));
      if (i !== 11) wipes.add(splice(n, i));
    }
  }
  expect(urls.size).toBe(40000);
  expect(shots.size).toBe(480000);
  expect(wipes.size).toBe(2000);
});
test("all published addresses are reversible", () => {
  let count = 0;
  for (let n = 0; n < total; n++) if (encode(decode(n)) === n) count++;
  expect(count).toBe(2160000);
  for (let n = 0; n < cuts; n++) expect(encode(decode(n, cutAxes), cutAxes)).toBe(n);
});
for (const f of formats)
  test(f.name + " carries the visitor choices into their export", () => {
    for (const v of views) {
      const site = select(v.i * 20 + f.i);
      const a = plan(site, 0, f.min, 0),
        b = plan(site, 2, f.max, 1);
      expect(a.total).not.toBe(b.total);
      expect(a.choice).not.toBe(b.choice);
      expect(a.end).not.toBe(b.end);
      expect(new Set(a.lines.map((l) => l.image))).toEqual(new Set(site.story.images));
    }
  });
test("sampled vertex, camera and light tracks loop at a full turn", () => {
  const a = new Float32Array(3);
  function sample(n: number, p: number) {
    const t = rhythm(n % 6, p);
    form(n % 20, Math.floor(n / 20), 0.293, 0.735, t, a, 0);
    return [...a, ...lens(n % 15, t), ...light(n % 5, t), ...patch(n % 12, 0.293, 0.735, t)];
  }
  for (let i = 0; i < 400; i++) {
    const start = sample(i, 0);
    const end = sample(i, 2 * Math.PI);
    expect(
      start.every(
        (x, j) =>
          Math.abs(x - end[j]) < 1e-5 || Math.abs(Math.abs(x - end[j]) - 2 * Math.PI) < 1e-5,
      ),
    ).toBe(true);
  }
});
