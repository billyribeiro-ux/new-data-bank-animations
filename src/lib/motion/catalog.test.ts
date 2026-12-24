import { test, expect } from "vite-plus/test";
import { studies, groups, match } from "./catalog";
import { firstEdition, suites, editions, variety, volume, limitText } from "./editions";
test("stable links and favorites across the full index", () => {
  expect(groups).toHaveLength(24);
  expect(studies).toHaveLength(1056);
  expect(new Set(studies.map((s) => s.key)).size).toBe(studies.length);
  expect(studies.every((s, i) => s.id === i && /^[a-z0-9-]+$/.test(s.key))).toBe(true);
  expect(studies[24].key).toBe("orbit-track");
  expect(studies.filter((s) => limitText(s.group) > 0)).toHaveLength(376);
  expect(studies.filter((s) => match(s, "new"))).toHaveLength(editions.length);
  expect(studies.filter((s) => match(s, "globe D3 Geo"))).toHaveLength(8);
});
test("mixed browsing is a complete permutation", () => {
  expect(new Set(studies.map((_, i) => (firstEdition + i * 181) % studies.length)).size).toBe(
    studies.length,
  );
});
for (const [i, suite] of suites.entries()) {
  test(suite.name + " has 10 compositions with 8 motion options per composition", () => {
    const rows = editions.filter((s) => s.group === 12 + i);
    expect(rows).toHaveLength(80);
    expect(new Set(suite.forms).size).toBe(10);
    expect(new Set(suite.verbs).size).toBe(8);
    for (const s of rows) {
      expect(volume(s.id)).toBe(i);
      expect(s.title).toBe(suite.forms[variety(s.id)] + " · " + suite.verbs[s.slot]);
      if (limitText(s.group)) expect(s.copy.length).toBeLessThanOrEqual(limitText(s.group));
    }
  });
}
