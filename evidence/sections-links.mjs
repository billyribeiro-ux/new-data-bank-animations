import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import fs from "node:fs";
const hooks = registerHooks({
  resolve(name, context, next) {
    if (name.startsWith(".") && !name.endsWith(".ts")) name += ".ts";
    return next(name, context);
  },
});
const { banks, source, entry } = await import("../src/lib/sections.ts");

const { selected } = await import("../src/lib/isolated.ts");
const { designs, read } = await import("../src/lib/pleat/collection.ts");
hooks.deregister();
const slugs = new Map(designs.map((s, i) => [s.slug, i]));
const byPath = new Map(),
  collections = [];
for (const [b, bank] of banks.entries()) {
  const seen = new Uint8Array(bank.count);
  let checked = 0;
  for (let id = 0; id < bank.count; id++) {
    const e = source(b, id);
    const root = new URL(e.url, "https://example.org");
    if (b === 0) {
      const d = slugs.get(root.pathname.split("/")[2]);
      if (d === undefined || read(d, root.searchParams) !== id)
        throw Error("Cannot restore " + e.url);
    } else {
      if (byPath.has(root.pathname)) throw Error("Path collision " + e.url);
      byPath.set(root.pathname, id);
    }
    seen[id] = 1;
    for (let j = 0; j < e.labels.length; j++) {
      const section = entry(b, id, j);
      const { url } = section;
      const splitAt = url.lastIndexOf("&section=");
      const last = splitAt < 0 ? url.lastIndexOf("?section=") : splitAt;
      if (
        last < 0 ||
        url.slice(0, last) !== e.url ||
        section.name !== e.labels[j] ||
        selected(new URLSearchParams(url.slice(last + 1)), e.labels.length) !== j
      )
        throw Error("Cannot restore section " + url);
      checked++;
    }
  }
  assert.equal(checked, bank.sections);
  assert.ok(seen.every(Boolean));
  collections.push({ name: bank.name, editions: bank.count, links: checked });
  console.log(collections.at(-1));
}
for (const s of slugs.keys()) assert.equal(byPath.has("/pleat/" + s + "/"), false);
const links = collections.reduce((n, c) => n + c.links, 0);
assert.equal(links, 36469936);
fs.writeFileSync(
  "evidence/sections-links.json",
  JSON.stringify(
    {
      method:
        "Generate each isolated URL with the same entry function as the library. Check exact parent URL, label and section selector round trip. Require unique parent paths for older sites, disjoint from Pleat. Decode the parent slug and query for every Pleat edition. This is address validation, not HTTP requests.",
      node: process.version,
      collections,
      links,
    },
    null,
    2,
  ) + "\n",
);
