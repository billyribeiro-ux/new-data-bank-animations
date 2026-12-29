import { model, root } from "./pulse-model.mjs";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { createGzip } from "node:zlib";
import { pipeline } from "node:stream/promises";
import { Worker, workerData, isMainThread, parentPort } from "node:worker_threads";
import { availableParallelism } from "node:os";
import assert from "node:assert/strict";
const { edition, program, title, link, total, fields, studios, directions, scores, pad } = model;
const folder = "build/offline/pulse-chapters";
const block = studios.length * directions.length * scores.length;
const topics = total / block;
const hash = (data) => createHash("sha256").update(data).digest("hex");
if (isMainThread) {
  fs.mkdirSync(folder, { recursive: true });
  const count = Math.min(6, availableParallelism());
  const entries = (
    await Promise.all(
      Array.from(
        { length: count },
        (_, i) =>
          new Promise((resolve, reject) => {
            const job = new Worker(new URL(import.meta.url), { workerData: { i, count } });
            job.once("message", resolve);
            job.once("error", reject);
            job.once("exit", (code) => {
              if (code) reject(Error("section export worker failed " + code));
            });
          }),
      ),
    )
  )
    .flat()
    .sort((a, b) => a.id - b.id);
  const sections = entries.reduce((n, e) => n + e.sections, 0);
  assert.equal(entries.length, topics);
  assert.equal(sections, JSON.parse(fs.readFileSync("evidence/pulse-audit.json")).added.sections);
  const html =
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pulse — Chapter index</title><style>body{background:#111214;color:#f6f5ee;margin:5vw;font:16px/1.55 system-ui}h1{font:normal clamp(52px,9vw,142px)/.9 Georgia;letter-spacing:-.07em;margin:.36em 0}h2{margin-top:2em}header{display:flex;justify-content:space-between;align-items:center}a{color:#dcff52;text-underline-offset:4px}article{display:grid;grid-template-columns:repeat(auto-fill,minmax(225px,1fr));gap:8px}article a{border-top:1px solid #fff4;padding:14px 0;text-decoration:none}article span{display:block;color:#eee}input{padding:12px;background:transparent;color:inherit;border:1px solid #fff6;font:inherit;max-width:70vw}article [hidden]{display:none}</style></head><body><header><b>✳ Pulse</b><a href="' +
    root +
    '">Motion library ↗</a></header><h1>Chapter index.</h1><p>230,300,000 standalone links across 350 CSV files. Choose one subject and decompress its .gz file to get 658,000 rows. Links use local port 4498.</p><input type="search" placeholder="Search topics and fields" aria-label="Search topics and fields">' +
    fields
      .map(
        (f) =>
          "<section><h2>" +
          f.field +
          "</h2><article>" +
          entries
            .filter((e) => e.field === f.field)
            .map(
              (e) =>
                '<a download href="' +
                e.path +
                '">' +
                e.topic +
                " ↓<span>" +
                e.subject +
                " · " +
                (e.bytes / 1000000).toFixed(1) +
                " MB</span></a>",
            )
            .join("") +
          "</article></section>",
      )
      .join("") +
    '<script>document.querySelector("input").oninput=function(){const q=this.value.toLowerCase();for(const s of document.querySelectorAll("section")){for(const a of s.querySelectorAll("a"))a.hidden=!(s.querySelector("h2").textContent+" "+a.textContent).toLowerCase().includes(q);s.hidden=!s.querySelector("a:not([hidden])")}}</script></body></html>';
  fs.writeFileSync(folder + "/index.html", html);
  const report = {
    method:
      "Export every standalone chapter link by topic, with edition ID, one-based chapter number and section title. Each gzip contains one CSV and fits in a worksheet once decompressed.",
    sections,
    files: entries.length,
    bytes: entries.reduce((n, e) => n + e.bytes, 0),
    entries,
  };
  fs.writeFileSync("evidence/pulse-sections.json", JSON.stringify(report, null, 2) + "\n");
  console.log(sections, entries.length, report.bytes);
} else {
  const entries = [];
  for (let n = workerData.i; n < topics; n += workerData.count) {
    const base = edition(n * block).base;
    const path = base.topic.name.toLowerCase().replaceAll(" ", "-") + ".csv.gz";
    let sections = 0;
    function* lines() {
      yield "Edition ID,Chapter,Section,Standalone URL\n";
      for (let i = n * block; i < (n + 1) * block; i += 100) {
        let buf = "";
        for (let j = i; j < i + 100; j++) {
          const s = edition(j),
            prefix = root + link(s) + "/solo/";
          const order = program(s);
          for (let k = 0; k < order.length; k++) {
            const label = title(s, order[k]).replaceAll('"', '""');
            buf += j + 1 + "," + (k + 1) + ',"' + label + '",' + prefix + pad(k + 1) + "\n";
            sections++;
          }
        }
        yield buf;
      }
    }
    await pipeline(lines(), createGzip({ level: 3 }), fs.createWriteStream(folder + "/" + path));
    assert.equal(sections, 658000);
    const data = fs.readFileSync(folder + "/" + path);
    entries.push({
      id: n,
      topic: base.topic.name,
      subject: base.topic.subject,
      field: base.field.field,
      path,
      sections,
      bytes: data.length,
      sha256: hash(data),
    });
    if (n % 30 === 0) console.log("Topic", n + 1);
  }
  parentPort.postMessage(entries);
}
