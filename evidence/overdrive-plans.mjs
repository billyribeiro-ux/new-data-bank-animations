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
const { worlds, plan, plans, link, read, perSite, runNumber, perWork, address } =
  await import("../src/lib/overdrive/catalog.ts");
hooks.deregister();
if (isMainThread) {
  assert.equal(plans, 3456000000);
  for (const n of [0, 1.1, NaN, plans + 1]) assert.throws(() => plan(n));
  const series = await Promise.all(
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
  const count = series.reduce((n, d) => n + d.count, 0),
    sections = series.reduce((n, d) => n + d.sections, 0);
  assert.equal(count, plans);
  assert.equal(sections, 131328000000);
  assert.equal(new Set(series.flatMap((d) => d.sites.map((s) => s.sha256))).size, 1440);
  const urlChecks = series.reduce((sum, x) => sum + x.checks, 0);
  assert.equal(urlChecks, 20120 * 1440);
  const method =
    "For each page verify all 20,000 combinations of livery, width, stripe and weather at fixed course and trail, all 120 course and trail combinations at fixed body settings, and the very last run. Verify each tested URL and its inverse through the catalog. Digests cover that sample in ascending order with LF. Independently check the mixed-radix arithmetic of all 3,456,000,000 ordinals. The total counts the product of the two independent groups per page. The section total multiplies by 38 with first and last selectors tested on each page. Runs form a subset of the configurations.";
  fs.writeFileSync(
    "evidence/overdrive-plans.json",
    JSON.stringify({ method, count, sections, urlChecks, series }, null, 2) + "\n",
  );
  console.log(count, sections);
} else {
  const r = workerData,
    room = worlds[r],
    sites = [];
  let count = 0,
    checks = 0;
  for (const [d, work] of room.works.entries()) {
    const seen = new Set(),
      hash = createHash("sha256"),
      first = (240 * r + d) * perSite + 1;
    // Verify every ordinal separately from the more expensive full link checks.
    for (let j = 0; j < perSite; j++) {
      const n = first + j - 1,
        group = Math.floor(n / 120);
      const paint = Math.floor(group / 1000) % 20,
        width = Math.floor(group / 50) % 20,
        stripe = Math.floor(group / 5) % 10,
        weather = group % 5;
      const route = Math.floor(n / 10) % 12,
        trail = n % 10;
      if (
        ((((paint * 20 + width) * 10 + stripe) * 5 + weather) * 12 + route) * 10 + trail !== j ||
        Math.floor(n / perSite) !== 240 * r + d
      )
        throw Error("Non-contiguous ordinal " + n);
    }
    for (let v = 0; v < 20120; v++) {
      const j = v < 120 ? v : v === 20119 ? perSite - 1 : (v - 119) * 120;
      const n = first + j,
        item = plan(n),
        id = item.id;
      assert.equal(item.r, r);
      assert.equal(item.d, d);
      assert.equal(id / perWork, BigInt(d));
      const a = address(id);
      assert.equal(runNumber(r, id), n);
      assert.equal((((a[0] * 20 + a[1]) * 10 + a[9]) * 5 + a[15]) * 120 + a[16] * 10 + a[17], j);
      const url = link(r, id);
      assert(url.startsWith("/overdrive/" + room.key + "/" + work.slug + "/?"));
      assert.equal(read(r, d, new URLSearchParams(url.slice(url.indexOf("?") + 1))), id);
      seen.add(id);
      hash.update(url + "\n");
      checks++;
      if (j === 0 || j === perSite - 1)
        for (let k = 0; k < room.labels.length; k++)
          assert.equal(link(r, id, k), url + "&section=" + (k + 1));
    }
    assert.equal(seen.size, 20120);
    count += perSite;
    sites.push({ slug: work.slug, first, last: first + perSite - 1, sha256: hash.digest("hex") });
    if ((d + 1) % 60 === 0) console.log(room.key, d + 1, count);
  }
  parentPort.postMessage({
    key: room.key,
    checks,
    count,
    sections: count * room.labels.length,
    sites,
  });
}
