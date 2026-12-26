// Export each section in gallery order for Prism, Hadal, Sidera or Florica.
const collection = process.argv.includes("--florica")
  ? "florica"
  : process.argv.includes("--sidera")
    ? "sidera"
    : process.argv.includes("--hadal")
      ? "hadal"
      : "prism";
import assert from "node:assert/strict";
import fs from "node:fs";
import { registerHooks } from "node:module";
const hooks = registerHooks({
  resolve(name, context, next) {
    return next(name.startsWith(".") && !name.endsWith(".ts") ? name + ".ts" : name, context);
  },
});
const { works, sample, link, labels, two } = await import(
  "../src/lib/" + collection + "/catalog.ts"
);
const { shot, cut } = await import("../src/lib/" + collection + "/motion.ts");
const { banks, entry, parse } = await import("../src/lib/sections.ts");
hooks.deregister();
const bank = banks.findIndex((x) => x.key === collection);
const origin = new URL(
  process.argv.slice(2).find((s) => !s.startsWith("--")) ?? "http://127.0.0.1:4480",
).origin;
if (!/^https?:/.test(origin)) throw Error("Supply an HTTP or HTTPS origin");
const dir = "evidence/" + collection + "-sections/";
fs.mkdirSync(dir, { recursive: true });
const seen = new Set();
for (const [s, label] of labels.entries()) {
  const rows = [
    (collection === "prism"
      ? "Print,Structure"
      : collection === "florica"
        ? "Flower,Family"
        : collection === "sidera"
          ? "World,Class"
          : "Specimen,Family") +
      ",Edition,Section,Label,URL,Sequence key,Motion ID,Next transition ID",
  ];
  for (let n = 0; n < works.length; n++) {
    const d = (n % 24) * 10 + (((n % 24) + Math.floor(n / 24)) % 10);
    const work = works[d],
      id = sample(d),
      item = entry(bank, id, s);
    assert.equal(item.url, link(id, s));
    assert.deepEqual(parse(item.key), [item]);
    assert.ok(!seen.has(item.url));
    seen.add(item.url);
    rows.push(
      [
        work.name,
        work.family,
        id + 1,
        s + 1,
        label,
        origin + item.url,
        item.key,
        shot(id, s),
        s + 1 < labels.length ? cut(id, s) : "",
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
assert.equal(
  seen.size,
  collection === "prism"
    ? 4800
    : collection === "florica"
      ? 6240
      : collection === "sidera"
        ? 5760
        : 5280,
);
console.log(labels.length, "section files,", seen.size, "distinct gallery links");
