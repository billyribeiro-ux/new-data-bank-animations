import assert from "node:assert/strict";
import fs from "node:fs";
import { registerHooks } from "node:module";
const hooks = registerHooks({
  resolve(name, context, next) {
    return next(name.startsWith(".") && !name.endsWith(".ts") ? name + ".ts" : name, context);
  },
});
const { worlds, sample, link, two } = await import("../src/lib/afterlight/catalog.ts");
const { shot, cut } = await import("../src/lib/afterlight/motion.ts");
const { banks, entry, parse } = await import("../src/lib/sections.ts");
hooks.deregister();
const seen = new Set(),
  motions = new Set();
for (const { r, key, labels, works } of worlds) {
  const bank = banks.findIndex((x) => x.key === key);
  const origin = new URL(
    process.argv.slice(2).find((s) => !s.startsWith("--")) ?? "http://127.0.0.1:4480",
  ).origin;
  if (!/^https?:/.test(origin)) throw Error("Supply an HTTP or HTTPS origin");
  const dir = "evidence/afterlight-sections/" + key + "/";
  fs.mkdirSync(dir, { recursive: true });

  for (const [s, label] of labels.entries()) {
    const rows = [
      "Study,Family" + ",Edition,Section,Label,URL,Sequence key,Motion ID,Next transition ID",
    ];
    for (let n = 0; n < works.length; n++) {
      const d = (n % 24) * 10 + (((n % 24) + Math.floor(n / 24)) % 10);
      const work = works[d],
        id = sample(r, d),
        item = entry(bank, id, s);
      assert.equal(item.url, link(r, id, s));
      assert.deepEqual(parse(item.key), [item]);
      assert.ok(!seen.has(item.url));
      seen.add(item.url);
      motions.add(shot(r, id, s));
      rows.push(
        [
          work.title,
          work.family,
          id + 1n,
          s + 1,
          label,
          origin + item.url,
          item.key,
          shot(r, id, s),
          s + 1 < labels.length ? cut(r, id, s) : "",
        ]
          .map((x) => '"' + String(x).replaceAll('"', '""') + '"')
          .join(","),
      );
    }
    fs.writeFileSync(
      dir + two(s + 1) + "-" + label.toLowerCase().replaceAll(" ", "-") + ".csv",
      rows.join("\n") + "\n",
    );
  }
}
assert.equal(seen.size, 43200);
assert.equal(motions.size, 43200);
console.log("180 CSVs", seen.size, "links", motions.size, "motion IDs");
