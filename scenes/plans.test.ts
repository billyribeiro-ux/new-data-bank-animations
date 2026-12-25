import { test, expect } from "vite-plus/test";
import { editions, address } from "../src/lib/catalog";
import { collections, summary } from "./collection";
import { stories } from "./editorial";
import { plans, duration, estimate, outcome } from "./plans";

test("every route, transition and chapter has a unique key in its own list", () => {
  expect(new Set(editions.map(address)).size).toBe(editions.length);
  expect(new Set(editions.map((s) => s.cut)).size).toBe(editions.length);
  for (const site of editions) {
    expect(new Set(site.chapters).size).toBe(site.chapters.length);
    if ("family" in site) expect(site.chapters.length).toBe(9);
  }
});
test("all 168 sites have ten chapters, three offers and a usable outcome for every valid selection", () => {
  expect(collections.length).toBe(168);
  expect(editions.length).toBe(200);
  expect(editions.reduce((total, s) => total + s.chapters.length, 0)).toBe(1936);
  for (const site of collections) {
    expect(site.chapters.length).toBe(10);
    expect(site.offers.length).toBe(3);
    expect(site.art.every((i) => i >= 1056 && i < 11056)).toBe(true);
    for (let mask = 1; mask <= 7; mask++) {
      const picked = [0, 1, 2].filter((i) => (1 << i) & mask);
      if (site.sector === 10 && picked.length !== 1) continue;
      for (let n = 0; n < 27; n++) {
        const outcome = summary(site, picked, [n % 3, Math.floor(n / 3) % 3, Math.floor(n / 9)]);
        if (
          !outcome.content ||
          /undefined|NaN|Infinity/.test(outcome.content) ||
          !picked.every((i) => outcome.content.includes(site.offers[i]))
        )
          throw Error(site.slug);
      }
    }
  }
});
test("each editorial chapter resolves its photography and choices", () => {
  for (const story of Object.values(stories)) {
    expect(story.photos.length).toBe(story.copy.length + 1);
    expect(story.spreads.split(" ").length).toBe(story.photos.length);
    expect(story.order.length).toBe(story.options.length);
    for (const step of story.order) expect(story.copy[step - 1]).toBeDefined();
  }
});
test("the final work interval leads straight into the cooldown", () => {
  expect(duration([5, 40, 10, 60, 60])).toBe(360);
  expect(duration([1, 40, 30, 0, 0])).toBe(40);
});
test("a model battery cannot store more than its capacity or a negative surplus", () => {
  expect(estimate([16, 6, 90, 8, 4], 2).stored).toBe(4);
  expect(estimate([4, 3, 70, 22, 8], 0).stored).toBe(0);
});
test("all planner combinations produce a finite summary", () => {
  for (const [id, plan] of Object.entries(plans)) {
    const check = (choices: number[]) => {
      if (choices.length < plan.settings.length) {
        for (let i = 0; i < Math.max(1, plan.settings[choices.length].length); i++)
          check([...choices, i]);
      } else {
        const values = plan.settings.map((settings, i) => settings[choices[i]] ?? "Demo");
        const summary = outcome(id, values, choices);
        if (!summary || /NaN|Infinity|undefined/.test(summary)) throw Error(id + " " + summary);
      }
    };
    check([]);
  }
});
