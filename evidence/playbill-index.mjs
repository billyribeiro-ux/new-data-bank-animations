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
  await import("../src/lib/playbill/catalog.ts");
const { shot, cut } = await import("../src/lib/playbill/motion.ts");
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
    for (let pattern = 0; pattern < 12; pattern++)
      for (let letters = 0; letters < 10; letters++) {
        a[10] = pattern;
        a[11] = letters;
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
            [item.url, item.key, shot(r, id, i), i === 31 ? "" : cut(r, id, i)].join("\t") + "\n",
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
assert.equal(new Set(groups.map((g) => g.sha256)).size, 192);
assert.equal(rows, 5529600);
fs.writeFileSync(
  "evidence/playbill-index.json",
  JSON.stringify(
    {
      method:
        "For every page, vary pattern and lettering over the gallery settings. Round-trip each edition and verify every section URL and sequence key. Hash UTF-8 rows of URL, sequence key, motion ID and next cut ID separated by tabs with LF, in catalog, pattern and lettering order. The last cut is empty. These are address checks.",
      editions: seen.size,
      rows,
      groups,
    },
    null,
    2,
  ) + "\n",
);
