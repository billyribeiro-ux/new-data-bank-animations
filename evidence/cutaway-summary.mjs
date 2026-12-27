import { verify } from "./film-summary.mjs";
await verify({
  collection: "cutaway",
  previous: "nocturne",
  baseline: "0d3a917a6aa560f2c2fd6ff0a0369656985b22ae",
  labelsExpected: 2503,
  isolatedPerSize: 2240,
});
