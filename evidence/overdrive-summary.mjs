import { verify } from "./film-summary.mjs";
await verify({
  collection: "overdrive",
  previous: "cutaway",
  baseline: "f49a8d8cf090bad5ab6f47ee1c094d0b0ad77d73",
  labelsExpected: 2731,
  isolatedPerSize: 2696,
});
