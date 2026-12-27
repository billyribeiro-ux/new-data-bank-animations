import { verify } from "./film-summary.mjs";
await verify({
  collection: "nocturne",
  previous: "playbill",
  baseline: "dbd3ca008a1d7b95bb6b3ccb4657c2abbbf24d16",
  labelsExpected: 2287,
  isolatedPerSize: 1808,
});
