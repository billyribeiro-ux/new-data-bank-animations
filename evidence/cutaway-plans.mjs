import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import { registerHooks } from "node:module";
const hooks = registerHooks({
  resolve(name, context, next) {
    return next(name.startsWith(".") && !name.endsWith(".ts") ? name + ".ts" : name, context);
  },
});
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
const { worlds, plan, plans, link, read, perSite, perWork, address } =
  await import("../src/lib/cutaway/catalog.ts");
hooks.deregister();
if (isMainThread) {
  assert.equal(plans, 28800000);
  for (const n of [0, 1.1, NaN, plans + 1]) assert.throws(() => plan(n));
  const districts = await Promise.all(
    worlds.map(
      ({ r }) =>
        new Promise((ok, fail) => {
          const worker = new Worker(new URL(import.meta.url), { workerData: r });
          worker.on("error", fail);
          worker.on("message", ok);
          worker.on("exit", (code) => {
            if (code) fail(new Error(String(code)));
          });
        }),
    ),
  );
  const count = districts.reduce((n, d) => n + d.count, 0),
    sections = districts.reduce((n, d) => n + d.sections, 0);
  assert.equal(count, plans);
  assert.equal(sections, 1036800000);
  assert.equal(new Set(districts.flatMap((d) => d.sites.map((s) => s.sha256))).size, 1440);
  const method =
    "Enumerate all numbered plans. On each path confirm 20,000 unique edition IDs and URL round trips. Verify the four preset fields map back to their ordinal. Hash the relative URLs in plan order with an LF after each. The section count multiplies the plans by the fixed label count, with all 36 chapter selectors tested at the first and last plan on each path. No additional pages or configurations are counted.";
  fs.writeFileSync(
    "evidence/cutaway-plans.json",
    JSON.stringify({ method, count, sections, districts }, null, 2) + "\n",
  );
  console.log(count, sections);
} else {
  const r = workerData,
    room = worlds[r],
    sites = [];
  let count = 0;
  for (const [d, work] of room.works.entries()) {
    const seen = new Set(),
      hash = createHash("sha256"),
      first = (240 * r + d) * perSite + 1;
    for (let j = 0; j < perSite; j++) {
      const n = first + j,
        item = plan(n),
        id = item.id;
      assert.equal(item.r, r);
      assert.equal(item.d, d);
      assert.equal(id / perWork, BigInt(d));
      const a = address(id);
      assert.equal(((a[0] * 20 + a[1]) * 10 + a[9]) * 5 + a[15], j);
      const url = link(r, id);
      assert(url.startsWith("/cutaway/" + room.key + "/" + work.slug + "/?"));
      assert.equal(read(r, d, new URLSearchParams(url.slice(url.indexOf("?") + 1))), id);
      seen.add(id);
      hash.update(url + "\n");
      count++;
      if (j === 0 || j === perSite - 1)
        for (let k = 0; k < room.labels.length; k++)
          assert.equal(link(r, id, k), url + "&section=" + (k + 1));
    }
    assert.equal(seen.size, perSite);
    sites.push({ slug: work.slug, first, last: first + perSite - 1, sha256: hash.digest("hex") });
    if ((d + 1) % 60 === 0) console.log(room.key, d + 1, count);
  }
  parentPort.postMessage({ key: room.key, count, sections: count * room.labels.length, sites });
}
