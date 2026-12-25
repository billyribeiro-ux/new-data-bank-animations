import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage();
  await p.goto("http://127.0.0.1:4493/atlas/");
  const data = await p.evaluate(async () => {
    const { banks, source, entry } = await import("/src/lib/sections.ts");
    const { pages, designs, read, chapters, edition, prints, inks, pieces } =
      await import("/src/lib/pleat/collection.ts");
    const { total, cuts, cut, shot, encode, decode, gates } =
      await import("/src/lib/pleat/motion.ts");
    const { selected } = await import("/src/lib/isolated.ts");
    const used = new Uint8Array(total),
      edits = new Uint8Array(cuts);
    let motions = 0,
      transitions = 0,
      sections = 0,
      sites = 0;
    const series = [],
      names = new Map(designs.map((s, i) => [s.slug, i]));
    for (const col of [designs, inks, pieces, prints]) {
      if (new Set(col.map((x) => x.name ?? x)).size !== col.length) throw Error("duplicate choice");
    }
    const param = new URLSearchParams();
    for (const [k, bank] of banks.slice(0, 5).entries()) {
      const paths = new Set();
      let n = 0;
      for (let id = 0; id < bank.count; id++) {
        const e = source(k, id);
        if (!k) {
          const url = new URL(e.url, location.origin);
          const d = names.get(url.pathname.split("/")[2]);
          if (d === undefined || read(d, url.searchParams) !== id || edition(id).title !== e.title)
            throw Error(e.url);
        } else paths.add(e.url);
        for (let j = 0; j < e.labels.length; j++) {
          if (!e.labels[j]) throw Error(e.title);
          param.set("section", j + 1);
          if (selected(param, e.labels.length) !== j) throw Error("bad section");
          if (!k) {
            const m = shot(id, j);
            if (used[m] || m < 0 || m >= total) throw Error("default motion " + m);
            used[m] = 1;
            if (j < chapters.length - 1) edits[cut(id, j)] = 1;
          }
          n++;
        }
        if (id % 761 === 0 || id === bank.count - 1)
          for (let j = 0; j < e.labels.length; j++) {
            const url = new URL(entry(k, id, j).url, location.origin);
            if (selected(url.searchParams, e.labels.length) !== j) throw Error("link mismatch");
          }
      }
      if (k && paths.size !== bank.count) throw Error("repeated paths");
      if (n !== bank.sections) throw Error(bank.name);
      series.push({ collection: bank.name, editions: bank.count, sections: n });
      sections += n;
      sites += bank.count;
    }
    for (let i = 0; i < total; i++) if (encode(decode(i)) === i) motions++;
    for (let i = 0; i < cuts; i++)
      if (edits[i] && encode(decode(i, gates), gates) === i) transitions++;
    return {
      series,
      sections,
      sites,
      pleat: {
        pages,
        sectionTypes: chapters,
        defaultMotions: used.reduce((s, n) => s + n, 0),
        motions,
        transitions,
      },
    };
  });
  console.log(data);
  assert.equal(data.sites, 2324200);
  assert.equal(data.sections, 36469936);
  assert.equal(data.pleat.motions, 134400000);
  assert.equal(data.pleat.transitions, 138240);
  assert.equal(data.pleat.defaultMotions, 33600000);
  const baseline = {
    commit: "c9b5ca6",
    editions: 224200,
    sections: 2869936,
    motions: 12395056,
    transitions: 12200,
  };
  const result = {
    method:
      "Catalog enumeration in Chrome. Decode every Pleat edition URL and check older paths per series. Count each section label and test the section selector at every position. Sample complete section links every 761 editions and at the end of each series. Check all Pleat default motion IDs without repeats, all cut IDs used and every control address round-tripped. No visual equivalence inferred.",
    browser: b.version(),
    baseline,
    ...data,
    motions: baseline.motions + data.pleat.motions,
    transitions: baseline.transitions + data.pleat.transitions,
  };
  fs.writeFileSync("evidence/pleat-counts.json", JSON.stringify(result, null, 2) + "\n");
} finally {
  await b.close();
}
