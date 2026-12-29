import { model, root } from "./forma-model.mjs";
import { model as pulse } from "./pulse-model.mjs";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { availableParallelism } from "node:os";
import { createGzip } from "node:zlib";
import { pipeline } from "node:stream/promises";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import fs from "node:fs";
const {
  topics,
  works,
  pack,
  palettes,
  lenses,
  finishes,
  modes,
  roles,
  total,
  perWork,
  program,
  edition,
  decode,
  url,
} = model;
const folder = "build/offline/forma-index";
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
if (isMainThread) {
  const names = [
    works.map((x) => x.name),
    topics.map((x) => x.topic.name),
    palettes.map((x) => x.name),
    lenses,
    finishes,
    modes,
  ];
  for (const items of names) {
    assert.equal(new Set(items.map((s) => s.toLowerCase())).size, items.length);
    assert(!items.some((n) => /[/—"\n]/.test(n)));
  }
  assert(
    !names
      .slice(2)
      .flat()
      .some((n) => /\s/.test(n)),
  );
  const base = JSON.parse(fs.readFileSync("evidence/pulse-audit.json")).combined;
  const { sites } = await import("../src/lib/dispatch/catalog.ts");
  const { editions } = await import("../src/lib/catalog.ts");
  const older = JSON.parse(fs.readFileSync("evidence/vista-audit.json")).combined;
  assert.equal(sites.length + editions.length + pulse.prior, older.sites);
  assert.equal(older.sites + pulse.total, base.sites);
  assert(![...sites, ...editions].some((s) => s.name.includes(" — ")));
  let priorChapters = older.sections;
  for (let i = 0; i < pulse.total; i++) {
    const p = pulse.edition(i);
    priorChapters += p.length;
    assert(!p.name.includes(" — ") && !p.base.name.includes(" — "));
  }
  assert.equal(priorChapters, base.sections);
  fs.mkdirSync(folder, { recursive: true });
  const n = Math.min(8, availableParallelism());
  const entries = (
    await Promise.all(
      Array.from(
        { length: n },
        (_, worker) =>
          new Promise((resolve, reject) => {
            const w = new Worker(new URL(import.meta.url), { workerData: { worker, n } });
            w.once("message", resolve);
            w.once("error", reject);
            w.once("exit", (c) => {
              if (c) reject(Error("exit " + c));
            });
          }),
      ),
    )
  )
    .flat()
    .sort((a, b) => a.work - b.work);
  const lengths = {},
    usage = Array(61).fill(0);
  let sections = 0,
    bytes = 0,
    sitesCount = 0;
  for (const x of entries) {
    sections += x.sections;
    bytes += x.bytes;
    sitesCount += x.sites;
    for (const [k, v] of Object.entries(x.lengths)) lengths[k] = (lengths[k] ?? 0) + v;
    x.counts.forEach((value, i) => (usage[i] += value));
    delete x.lengths;
    delete x.counts;
  }
  assert.equal(sitesCount, total);
  assert.equal(total + base.sites, base.sites * 10);
  assert.equal(sections + base.sections, base.sections * 10);
  assert(usage.slice(45).every((x) => x === total));
  const report = {
    baseline: "e9174dc6e8dbecb4d9ca7ce4c83f2fa17eabb835",
    method:
      "Recount Pulse against the earlier Vista inventory. Check independent name fields for distinct values and unambiguous separators. For every Forma ID reconstruct its inputs, round-trip the site and each solo chapter through the browser resolver, verify the order and write a compact CSV per lead sculpture. The audit counts routes and positions. Rendering is tested separately.",
    base,
    added: {
      sites: total,
      sections,
      lengths,
      sculptures: works.length,
      subjects: topics.length,
      editorialRoles: roles.length,
    },
    combined: { sites: total + base.sites, sections: sections + base.sections },
    catalogBytes: bytes,
    legend: [...works.map((w) => w.name), ...roles].map((name, k) => ({
      code: alphabet[k],
      name,
      count: usage[k],
    })),
    entries,
  };
  fs.writeFileSync("evidence/forma-audit.json", JSON.stringify(report, null, 2) + "\n");
  fs.writeFileSync(
    folder + "/index.html",
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Forma • Chapter index</title><style>body{margin:4vw;background:#ece9e2;color:#24211c;font:16px/1.45 system-ui}h1{font:normal clamp(56px,10vw,160px)/1 Georgia;letter-spacing:-.08em;margin:.35em 0}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(242px,1fr));gap:1em}a{display:block;border-top:1px solid gray;text-decoration:none;padding:1em 0;color:inherit}a:hover{color:#b84321}p{max-width:78ch}strong{font-size:24px}small{display:block}</style><a href="' +
      root +
      '">Forma ↗</a><h1>Chapter index.</h1><p>Each compressed CSV contains one million editions. The sequence column holds one character per chapter in playback order. Append the zero-based position to the first section token by addition to get its address. For example, the third section of #s64 is #s66. Open the site and select Chapter CSV to expand all its links.</p><main>' +
      entries
        .map(
          (e) =>
            '<a href="' +
            e.path +
            '" download><strong>' +
            works[e.work].name +
            " ↓</strong><small>" +
            e.sections.toLocaleString("en-US") +
            " positions · " +
            (e.bytes / 1000000).toFixed(1) +
            " MB</small></a>",
        )
        .join("") +
      "</main><h2>Sequence key</h2><main>" +
      report.legend.map((e) => "<div>" + e.code + "　" + e.name + "</div>").join("") +
      "</main></html>",
  );
  console.log(report.added, report.combined, bytes);
} else {
  const entries = [];
  for (let work = workerData.worker; work < works.length; work += workerData.n) {
    const path = works[work].name.toLowerCase() + ".csv.gz",
      dest = folder + "/" + path;
    let sections = 0;
    const counts = Array(61).fill(0),
      lengths = {};
    function* csv() {
      yield "Site ID,Edition,URL,First standalone URL,Chapters,Sequence\n";
      for (let j = 0; j < perWork; j += 1000) {
        let chunk = "";
        for (let v = 0; v < 1000; v++) {
          const id = work * perWork + j + v,
            s = edition(id),
            order = program(id),
            back = decode(url(id));
          if (
            back?.id !== id ||
            back.i ||
            back.solo ||
            pack(s.work, s.topic, s.palette, s.lens, s.finish, s.mode) !== id ||
            order.length !== s.length ||
            order[0] !== 45 ||
            order[1] !== work ||
            order.at(-1) !== 60 ||
            new Set(order).size !== s.length
          )
            throw Error("Bad site " + id);
          lengths[s.length] = (lengths[s.length] || 0) + 1;
          let sequence = "";
          for (let i = 0; i < order.length; i++) {
            const k = order[i],
              check = decode(url(id, i, true));
            if (!check || !check.solo || check.id !== id || check.i !== i || k < 0 || k >= 61)
              throw Error("Bad chapter " + id + " " + i);
            counts[k]++;
            sequence += alphabet[k];
          }
          sections += order.length;
          chunk +=
            id +
            ',"' +
            s.name +
            '",' +
            root +
            url(id) +
            "," +
            root +
            url(id, 0, true) +
            "," +
            s.length +
            "," +
            sequence +
            "\n";
        }
        yield chunk;
      }
    }
    await pipeline(csv(), createGzip({ level: 3 }), fs.createWriteStream(dest));
    const sha256 = createHash("sha256").update(fs.readFileSync(dest)).digest("hex");
    entries.push({
      work,
      path,
      sites: perWork,
      sections,
      bytes: fs.statSync(dest).size,
      sha256,
      counts,
      lengths,
    });
    console.log(work, path, sections);
  }
  parentPort.postMessage(entries);
}
