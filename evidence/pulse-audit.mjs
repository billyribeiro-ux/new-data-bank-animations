import { model, root } from "./pulse-model.mjs";
import { Worker, isMainThread, workerData, parentPort } from "node:worker_threads";
import fs from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { createGzip } from "node:zlib";
import { pipeline } from "node:stream/promises";
import { availableParallelism } from "node:os";
const { edition, program, link, decode, total, prior, scores, titles, project, row, title } = model;
const digest = () => createHash("sha256");
if (isMainThread) {
  const base = JSON.parse(fs.readFileSync("evidence/vista-audit.json")).combined;
  const { sites } = await import("../src/lib/dispatch/catalog.ts");
  const { editions } = await import("../src/lib/catalog.ts");
  const old = [...editions, ...sites, ...Array.from({ length: prior }, (_, id) => project(id))];
  assert.equal(new Set(old.map((s) => s.name.toLowerCase())).size, base.sites);
  assert(!old.some((s) => s.name.includes(" · ")));
  assert.equal(new Set(scores.map((s) => s.name.toLowerCase())).size, 50);
  assert.equal(total + base.sites, base.sites * 50);
  const limit = process.argv.includes("--sample") ? 5000 : total;
  const workers = Math.min(8, availableParallelism());
  const parts = await Promise.all(
    Array.from(
      { length: workers },
      (_, i) =>
        new Promise((resolve, reject) => {
          const job = new Worker(new URL(import.meta.url), { workerData: { i, workers, limit } });
          job.once("message", resolve);
          job.once("error", reject);
          job.once("exit", (code) => {
            if (code) reject(Error("audit " + code));
          });
        }),
    ),
  );
  const lengths = {},
    usage = Array(68).fill(0);
  for (const p of parts) {
    for (const [len, count] of Object.entries(p.lengths))
      lengths[len] = (lengths[len] || 0) + count;
    p.usage.forEach((v, k) => (usage[k] += v));
  }
  const sections = usage.reduce((n, i) => n + i, 0);
  assert.equal(usage.slice(50).filter((n) => n !== limit).length, 0);
  console.log("Verified", limit, sections, lengths);
  if (limit === total) {
    const path = "build/offline/pulse-sites.csv.gz";
    fs.mkdirSync("build/offline", { recursive: true });
    function* rows() {
      yield row([
        "Number",
        "Edition",
        "Field",
        "Subject",
        "Length",
        "Site URL",
        "First standalone section",
      ]);
      for (let id = 0; id < total;) {
        let data = "";
        for (let i = 0; i < 2000 && id < total; i++, id++) {
          const s = edition(id);
          data += row([
            id + 1,
            s.name,
            s.base.field.field,
            s.base.topic.subject,
            s.length,
            root + link(s),
            root + link(s, 0, true),
          ]);
        }
        yield data;
      }
    }
    await pipeline(rows(), createGzip({ level: 4 }), fs.createWriteStream(path));
    const report = {
      baseline: "06f2559fc9c26467bdcae6f3bb236e7f255f2e10",
      base,
      method:
        "Count the distinct existing names and combine each Vista name with each distinct Pulse title using a new separator. For every new edition check the full URL, resolve every standalone URL to the right edition and chapter, check title, length, role uniqueness and footer. This is a catalogue audit, separate from browser rendering.",
      added: {
        sites: total,
        sections,
        lengths,
        motionPieces: scores.length,
        editorialRoles: titles.length,
      },
      combined: {
        sites: total + base.sites,
        sections: sections + base.sections,
        multiplier: (total + base.sites) / base.sites,
      },
      usage: Object.fromEntries(
        [...scores.map((m) => m.name), ...titles].map((key, k) => [key, usage[k]]),
      ),
      workers,
      orderDigest: digest()
        .update(parts.map((p) => p.sha).join(""))
        .digest("hex"),
      catalogBytes: fs.statSync(path).size,
      catalogSha256: digest().update(fs.readFileSync(path)).digest("hex"),
    };
    fs.writeFileSync("evidence/pulse-audit.json", JSON.stringify(report, null, 2) + "\n");
    console.log(report.combined, report.catalogBytes);
  }
} else {
  const { i, limit, workers } = workerData;
  const lengths = {},
    usage = Array(68).fill(0),
    order = digest();
  for (let id = i; id < limit; id += workers) {
    const s = edition(id),
      list = program(s);
    assert.equal(decode(link(s)).site.id, id);
    assert.equal(list.length, s.length);
    assert.equal(new Set(list).size, s.length);
    assert.equal(list[0], 50);
    assert.equal(list.at(-1), 67);
    lengths[list.length] = (lengths[list.length] || 0) + 1;
    order.update(Uint8Array.from(list));
    for (let j = 0; j < list.length; j++) {
      const path = link(s, j, true),
        p = decode(path);
      if (!p || !p.solo || p.i !== j || p.site.id !== id || !title(s, list[j])) throw Error(path);
      usage[list[j]]++;
    }
    if (i === 0 && id % 400000 === 0) console.log("Checking", id, "of", limit);
  }
  parentPort.postMessage({ lengths, usage, sha: order.digest("hex") });
}
