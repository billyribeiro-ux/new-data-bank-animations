import { verify } from "./film-summary.mjs";
await verify({
  collection: "vitrine",
  previous: "overdrive",
  baseline: "f1decb0f20d25f37676453fc8ee46a0014f32ba6",
  labelsExpected: 2971,
  isolatedPerSize: 3176,
});
