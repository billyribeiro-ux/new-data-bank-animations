import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import fs from "node:fs";
const hooks = registerHooks({
  resolve(name, context, next) {
    if (name.startsWith(".") && !name.endsWith(".ts")) name += ".ts";
    return next(name, context);
  },
});
import { Worker, isMainThread, workerData, parentPort } from "node:worker_threads";
import { availableParallelism } from "node:os";
const { banks, source, entry, sectionFor } = await import("../src/lib/sections.ts");
const { selected } = await import("../src/lib/isolated.ts");
const { designs, read } = await import("../src/lib/pleat/collection.ts");
const line = await import("../src/lib/line/atlas.ts");
const motion = await import("../src/lib/line/motion.ts");
hooks.deregister();
const rail = banks.findIndex((b) => b.key === "line");
if (isMainThread) {
  const jobs = Math.min(12, Math.max(1, availableParallelism() - 1));
  const workers = Array.from(
    { length: jobs },
    (_, i) =>
      new Promise((ok, fail) => {
        const w = new Worker(new URL(import.meta.url), { workerData: { i, jobs } });
        w.on("message", ok);
        w.on("error", fail);
        w.on("exit", (code) => {
          if (code) fail(Error("Worker failed " + code));
        });
      }),
  );
  const slugs = new Map(designs.map((s, i) => [s.slug, i]));
  const byPath = new Map(),
    collections = [];
  for (const [b, bank] of banks.entries()) {
    if (
      ["calibre", "argile", "lumen", "trame", "strata", "flux"].includes(bank.key) ||
      b === rail ||
      ["prism", "hadal", "sidera", "florica"].includes(bank.key)
    )
      continue;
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

  for (const s of line.cities) assert.equal(byPath.has("/line/" + s.slug + "/"), false);
  const parts = await Promise.all(workers);
  const sum = (k) => parts.reduce((s, p) => s + p[k], 0);
  const data = {
    name: "Nightline",
    editions: sum("editions"),
    links: sum("links"),
    uniqueDefaults: sum("unique"),
    motionIds: sum("motionIds"),
    transitionIds: sum("transitionIds"),
  };
  assert.equal(data.editions, line.pages);
  assert.equal(data.links, banks[rail].sections);
  assert.equal(data.uniqueDefaults, data.links);
  assert.equal(data.motionIds, motion.total);
  assert.equal(data.transitionIds, motion.cuts);
  collections.push(data);
  const links = collections.reduce((s, c) => s + c.links, 0);
  assert.equal(links, 1280629936);
  console.log(data, links);
  fs.writeFileSync(
    "evidence/sections-links.json",
    JSON.stringify(
      {
        method:
          "Enumerate catalog parents, decode each parameterized edition and check unique static paths in the older collections. Generate every isolated URL with the section library and check its parent, name and selector. For Nightline check all 18 suffixes with the parser once and compare each generated URL to its expected string. Within each region, check every default motion in a bitset and require its region to match. Round-trip each new motion and cut ID through the control codec. This is address validation in Node. Live rendering is sampled separately.",
        node: process.version,
        collections,
        links,
      },
      null,
      2,
    ) + "\n",
  );
} else {
  const { i, jobs } = workerData;
  const slugs = new Map(line.cities.map((c, i) => [c.slug, i]));
  const endings = line.labels.map((_, s) => {
    const end = "section=" + (s + 1);
    assert.equal(selected(new URLSearchParams(end), line.labels.length), s);
    return "&" + end;
  });
  const width = motion.total / line.regions.length,
    block = line.pages / line.regions.length;
  const bits = new Uint8Array(Math.ceil(width / 8));
  let editions = 0,
    links = 0,
    unique = 0,
    motionIds = 0,
    transitionIds = 0;
  for (let region = i; region < line.regions.length; region += jobs) {
    bits.fill(0);
    for (let id = region * block; id < (region + 1) * block; id++) {
      const book = source(rail, id),
        url = new URL(book.url, "https://example.org");
      const d = slugs.get(url.pathname.split("/")[2]);
      if (d === undefined || line.read(d, url.searchParams) !== id) throw Error(book.url);
      editions++;
      for (let j = 0; j < endings.length; j++) {
        const item = sectionFor(book, rail, id, j);
        if (item.url !== book.url + endings[j] || item.name !== line.labels[j])
          throw Error(item.url);
        links++;
        const n = motion.shot(id, j) - width * region,
          byte = Math.floor(n / 8),
          mask = 1 << (n % 8);
        if (n < 0 || n >= width || bits[byte] & mask)
          throw Error("Default collision " + id + " " + j);
        bits[byte] |= mask;
        unique++;
      }
    }
    for (let n = width * region; n < width * (region + 1); n++) {
      if (motion.encode(motion.decode(n)) !== n) throw Error("Motion codec " + n);
      motionIds++;
    }
    console.log("Checked region", region);
  }
  for (let n = i; n < motion.cuts; n += jobs) {
    if (motion.encode(motion.decode(n, motion.gates), motion.gates) !== n)
      throw Error("Transition codec " + n);
    transitionIds++;
  }
  parentPort.postMessage({ editions, links, unique, motionIds, transitionIds });
}
