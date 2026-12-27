import { verify } from "./film-summary.mjs";
await verify({
  collection: "playbill",
  previous: "afterlight",
  baseline: "24badfbdaab059b6af0984165496147eb5faacec",
  labelsExpected: 2083,
  isolatedPerSize: 1400,
});
