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
const { worlds, plan, plans, link, read, perSite, pieceNumber, folio, perBook, perWork, address } =
  await import("../src/lib/wildlight/catalog.ts");
hooks.deregister();
if (isMainThread) {
  assert.equal(plans, 49766400000000);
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
  assert.equal(sections, 2090188800000000);
  assert.equal(new Set(series.flatMap((d) => d.sites.map((s) => s.sha256))).size, 1440);
  const urlChecks = series.reduce((sum, x) => sum + x.checks, 0);
  assert.equal(urlChecks, 34519 * 1440);
  const method =
    "Per path, independently vary groups of four, four and two control values through all 20,000, 14,400 and 120 combinations. Deduplicate the origin and include the final preset. Check the inverse and hash every sampled URL in ascending order, with LF. Verify the 400 archive selectors separately and check the 42 chapter selectors at both ends. Totals use the product of the three disjoint groups.";
  fs.writeFileSync(
    "evidence/wildlight-plans.json",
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
    for (let j = 0; j < perBook; j++) {
      const page = folio((r * 240 + d) * perBook + j + 1);
      assert.equal(page.r, r);
      assert.equal(page.d, d);
      const a = address(page.id);
      assert.equal(a[0] * 20 + a[1], j);
    }
    for (let v = 0; v < 34519; v++) {
      const j =
        v < 120
          ? v
          : v < 14519
            ? (v - 119) * 120
            : v === 34518
              ? perSite - 1
              : (v - 14518) * 1728000;
      const n = first + j,
        item = plan(n),
        id = item.id;
      assert.equal(item.r, r);
      assert.equal(item.d, d);
      assert.equal(id / perWork, BigInt(d));
      const a = address(id);
      assert.equal(pieceNumber(r, id), n);
      assert.equal(
        ((((a[0] * 20 + a[1]) * 10 + a[9]) * 5 + a[15]) * 14400 +
          (a[16] * 10 + a[17]) * 120 +
          a[18] * 10 +
          a[19]) *
          120 +
          a[20] * 10 +
          a[21],
        j,
      );
      const url = link(r, id);
      assert(url.startsWith("/wildlight/" + room.key + "/" + work.slug + "/?"));
      assert.equal(read(r, d, new URLSearchParams(url.slice(url.indexOf("?") + 1))), id);
      seen.add(id);
      hash.update(url + "\n");
      checks++;
      if (j === 0 || j === perSite - 1)
        for (let k = 0; k < room.labels.length; k++)
          assert.equal(link(r, id, k), url + "&section=" + (k + 1));
    }
    assert.equal(seen.size, 34519);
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
