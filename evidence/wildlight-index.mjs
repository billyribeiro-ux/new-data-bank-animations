import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import { registerHooks } from "node:module";
const hooks = registerHooks({
  resolve(name, context, next) {
    return next(name.startsWith(".") && !name.endsWith(".ts") ? name + ".ts" : name, context);
  },
});
import { zipSync, unzipSync, strToU8 } from "fflate";
const archives = [];
const { worlds, two, options, sample, link, index, address, read } =
  await import("../src/lib/wildlight/catalog.ts");
const { shot, cut } = await import("../src/lib/wildlight/motion.ts");
const { banks, entry } = await import("../src/lib/sections.ts");
hooks.deregister();

const groups = [],
  seen = new Set();
let rows = 0;
for (const { r, key, labels, works } of worlds) {
  const bank = banks.findIndex((b) => b.key === key);
  const csv = labels.map(() => ["Study,Beacon,Orbit,URL\n"]);
  const hashes = labels.map(() => createHash("sha256"));
  for (const d of works.keys()) {
    const a = address(sample(r, d));
    for (let beacon = 0; beacon < 12; beacon++)
      for (let orbit = 0; orbit < 10; orbit++) {
        a[20] = beacon;
        a[21] = orbit;
        const id = index(d, a),
          base = link(r, id);
        assert(!seen.has(base));
        seen.add(base);
        assert.equal(read(r, d, new URLSearchParams(base.split("?")[1])), id);
        for (const [i] of labels.entries()) {
          const item = entry(bank, id, i);
          assert.equal(item.url, base + "&section=" + (i + 1));
          assert.equal(item.key, [bank, id, i].join("-"));
          csv[i].push(
            [
              works[d].title,
              options[20][beacon],
              options[21][orbit],
              "http://127.0.0.1:4480" + item.url,
            ].join(",") + "\n",
          );
          hashes[i].update(
            [item.url, item.key, shot(r, id, i), i === 41 ? "" : cut(r, id, i)].join("\t") + "\n",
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
  const files = {};
  for (const [i, label] of labels.entries()) {
    const file = two(i + 1) + "-" + label.toLowerCase().replaceAll(" ", "-") + ".csv";
    assert.equal(csv[i].length, 28801);
    files[file] = strToU8(csv[i].join(""));
    csv[i] = [];
  }
  const filename = "evidence/wildlight-variants-" + key + ".zip";
  const raw = zipSync(files, { level: 6, mtime: new Date(2000, 0, 1) });
  fs.writeFileSync(filename, raw);
  const check = unzipSync(fs.readFileSync(filename));
  assert.equal(Object.keys(check).length, labels.length);
  for (const [path, bytes] of Object.entries(files)) assert.deepEqual(check[path], bytes, path);
  archives.push({
    key,
    filename,
    files: labels.length,
    rows: labels.length * works.length * 120,
    sha256: createHash("sha256").update(raw).digest("hex"),
  });
  console.log(key, rows, raw.length);
}
assert.equal(seen.size, 172800);
assert.equal(new Set(groups.map((g) => g.sha256)).size, 252);
assert.equal(rows, 7257600);
fs.writeFileSync(
  "evidence/wildlight-index.json",
  JSON.stringify(
    {
      method:
        "For every page, vary beacon and orbit over the gallery settings. Round-trip each edition and verify every section URL and sequence key. Hash UTF-8 rows of URL, sequence key, motion ID and next cut ID separated by tabs with LF, in catalog, beacon and orbit order. The last cut is empty. Verify each CSV inside the per-series archive by decompressing the files and comparing all bytes. These are address checks.",
      archives,
      editions: seen.size,
      rows,
      groups,
    },
    null,
    2,
  ) + "\n",
);
