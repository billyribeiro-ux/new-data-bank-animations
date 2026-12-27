import { verify } from "./film-summary.mjs";
await verify({
  collection: "wildlight",
  previous: "vitrine",
  baseline: "b0a83e1b7929919dace259007ea9557cc3cc7c6b",
  labelsExpected: 3223,
  isolatedPerSize: 3680,
});
