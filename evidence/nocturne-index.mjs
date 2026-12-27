import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import { registerHooks } from "node:module";
const hooks = registerHooks({
  resolve(name, context, next) {
    return next(name.startsWith(".") && !name.endsWith(".ts") ? name + ".ts" : name, context);
  },
});
const { worlds, sample, link, index, address, read } =
  await import("../src/lib/nocturne/catalog.ts");
const { shot, cut } = await import("../src/lib/nocturne/motion.ts");
const { banks, entry } = await import("../src/lib/sections.ts");
hooks.deregister();

const groups = [],
  seen = new Set();
let rows = 0;
for (const { r, key, labels, works } of worlds) {
  const bank = banks.findIndex((b) => b.key === key);
  const hashes = labels.map(() => createHash("sha256"));
  for (const d of works.keys()) {
    const a = address(sample(r, d));
    for (let trajectory = 0; trajectory < 12; trajectory++)
      for (let swarm = 0; swarm < 10; swarm++) {
        a[12] = trajectory;
        a[13] = swarm;
        const id = index(d, a),
          base = link(r, id);
        assert(!seen.has(base));
        seen.add(base);
        assert.equal(read(r, d, new URLSearchParams(base.split("?")[1])), id);
        for (const [i] of labels.entries()) {
          const item = entry(bank, id, i);
          assert.equal(item.url, base + "&section=" + (i + 1));
          assert.equal(item.key, [bank, id, i].join("-"));
          hashes[i].update(
            [item.url, item.key, shot(r, id, i), i === 33 ? "" : cut(r, id, i)].join("\t") + "\n",
          );
          rows++;
        }
      }
  }
  for (const [i, label] of labels.entries())
    groups.push({
      key,
      section: i + 1,
      label,
      rows: works.length * 120,
      sha256: hashes[i].digest("hex"),
    });
  console.log(key, rows);
}
assert.equal(seen.size, 172800);
assert.equal(new Set(groups.map((g) => g.sha256)).size, 204);
assert.equal(rows, 5875200);
fs.writeFileSync(
  "evidence/nocturne-index.json",
  JSON.stringify(
    {
      method:
        "For every page, vary trajectory and swarm over the gallery settings. Round-trip each edition and verify every section URL and sequence key. Hash UTF-8 rows of URL, sequence key, motion ID and next cut ID separated by tabs with LF, in catalog, trajectory and swarm order. The last cut is empty. These are address checks.",
      editions: seen.size,
      rows,
      groups,
    },
    null,
    2,
  ) + "\n",
);
