import { model as m, root } from "./kino-model.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
import { gzipSync } from "node:zlib";
import { createHash } from "node:crypto";
const prior = JSON.parse(fs.readFileSync("evidence/forma-audit.json"));
const baseline = JSON.parse(fs.readFileSync("evidence/pulse-audit.json")).combined;
const sum = (a, k) => a.reduce((s, x) => s + x[k], 0);
const base = {
  sites: baseline.sites + sum(prior.entries, "sites"),
  sections: baseline.sections + sum(prior.entries, "sections"),
};
assert.deepEqual(base, prior.combined);
const factors = [
  m.works.map((x) => x.name),
  m.topics.map((x) => x.name),
  m.colors.map((x) => x.name),
  m.cameras,
  m.weather,
  m.cuts,
  m.formats,
];
for (const a of factors) {
  assert.equal(new Set(a.map((x) => x.toLowerCase())).size, a.length);
  assert(a.every((x) => x && !/[·"\n]/.test(x)));
}
const counts = factors.map((x) => x.length);
assert.deepEqual(counts, [150, 500, 11, 10, 10, 10, 6]);
const sites = counts.reduce((a, b) => a * b),
  sections = sites * m.size;
assert.equal(sites, m.total);
assert.equal(sites + base.sites, base.sites * 100);
assert(sections + base.sections >= base.sections * 100);
assert(Number.isSafeInteger(sections));
const factorial = Array.from({ length: 14 }, (_, i) => i + 1).reduce((a, b) => a * b);
assert(factorial >= m.perWork);
function check(id) {
  const s = m.edition(id),
    p = m.program(id);
  assert.equal(m.pack(s.work, s.topic, s.color, s.camera, s.air, s.cut, s.format), id);
  assert.equal(p.length, 180);
  assert.equal(p[0], 150);
  assert.equal(p[1], s.work);
  assert.equal(p.at(-1), 164);
  assert.deepEqual(m.decode(m.url(id)), { id, i: 0, solo: false });
  const todo = new Set(Array.from({ length: 180 }, (_, i) => i));
  let rank = 0,
    stride = 1,
    act = -1;
  const rest = Array.from({ length: 15 }, (_, i) => i).filter((i) => i !== Math.floor(s.work / 10));
  for (const [i, k] of p.entries()) {
    assert(todo.delete(k));
    if (k >= 165) {
      if (act !== -1) {
        const n = rest.indexOf(k - 165);
        assert(n >= 0);
        rank += stride * n;
        stride *= rest.length;
        rest.splice(n, 1);
      }
      act = k - 165;
    }
    if (k < 150 && i > 1) assert.equal(Math.floor(k / 10), act);
    const v = m.decode(m.url(id, i, true));
    assert(v?.solo && v.id === id && v.i === i);
  }
  assert.equal(rest.length, 0);
  assert.equal(rank + p[1] * m.perWork, id);
}
const folder = "build/offline/kino-index";
fs.mkdirSync(folder, { recursive: true });
const files = [];
function save(path, content, rows) {
  const data = gzipSync(content, { level: 7 });
  fs.writeFileSync(folder + "/" + path, data);
  files.push({
    path,
    rows,
    bytes: data.length,
    sha256: createHash("sha256").update(data).digest("hex"),
  });
}
let styles = "Offset,Palette,Camera,Weather,Transition,Layout\n";
for (let i = 0; i < m.perTopic; i++) {
  const s = m.edition(i);
  check(i);
  styles += [i, ...s.name.split(" · ").slice(2)].join(",") + "\n";
}
save("styles.csv.gz", styles, m.perTopic);
let ranges = "Lead,Subject,First edition,Last edition,First solo,Last solo\n",
  end = 0;
for (const [a, x] of m.works.entries())
  for (const [b, y] of m.topics.entries()) {
    const start = m.pack(a, b, 0, 0, 0, 0, 0),
      last = m.pack(a, b, 10, 9, 9, 9, 5);
    assert.equal(start, end);
    assert.equal(last - start + 1, m.perTopic);
    for (const id of [start, last]) check(id);
    ranges +=
      '"' +
      x.name +
      '","' +
      y.name +
      '",' +
      start +
      "," +
      last +
      "," +
      start * m.size +
      "," +
      ((last + 1) * m.size - 1) +
      "\n";
    end = last + 1;
  }
assert.equal(end, sites);
save("ranges.csv.gz", ranges, m.works.length * m.topics.length);
let links = "Site,Chapter,Title,Solo,Full\n";
for (const s of m.featured)
  for (const [i, k] of m.program(s.id).entries())
    links +=
      [
        s.id,
        i + 1,
        '"' + m.title(k) + '"',
        root + m.url(s.id, i, true),
        root + m.url(s.id, i),
      ].join(",") + "\n";
save("featured.csv.gz", links, m.featured.length * m.size);
const report = {
  revision: "acad9bf70c95a333c6edbbab9122254f69c1b7bc",
  base,
  dimensions: ["lead", "subject", "palette", "camera", "weather", "transition", "layout"],
  counts,
  added: { sites, sections },
  combined: { sites: sites + base.sites, sections: sections + base.sections },
  chapters: m.size,
  methods:
    "Sum prior published inventories. Prove the Cartesian product by unique labels and contiguous blocks. Test every style offset within the first block plus both endpoints of every block. Invert the plotted act order to recover the ID. Check every solo link of these test sequences. Counts beyond these checks are algebraic.",
  perLead: m.perWork,
  ordersAvailable: factorial,
  distinctProgramsChecked: m.perTopic + 150000 - 2,
  distinctSoloLinksChecked: (m.perTopic + 150000 - 2) * m.size,
  files,
};
fs.writeFileSync("evidence/kino-audit.json", JSON.stringify(report, null, 2) + "\n");
fs.writeFileSync(
  folder + "/index.html",
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Kino directory</title><style>body{margin:8vw;background:#181616;color:#f4eedf;font:18px/1.55 system-ui;max-width:720px}h1{font:italic 88px Georgia;margin:.5em 0}a{color:#ff986c;display:block;padding:14px 0;border-bottom:1px solid #514541}input,button{font:inherit;padding:8px;max-width:80%}</style><a href="${root}">Kino ↗</a><h1>Scene index</h1><p>The first two CSV files describe 4,950,000,000 sites. Add any style offset to a range’s first edition. Each site has 180 scenes. The third file lists the individual scenes of all 150 featured sites.</p>${files.map((f, i) => '<a download href="' + f.path + '">' + ["Lead and subject ranges", "Style offsets", "27,000 individual links"][i] + " ↓</a>").join("")}<p>Enter any standalone scene number from 0 to 890,999,999,999.</p><form><input required aria-label="Scene number" type="number" min="0" max="890999999999" value="1"><button>Open scene ↗</button></form><script>document.querySelector("form").onsubmit=e=>{e.preventDefault();location.href="${root}#s"+Number(document.querySelector("input").value)}</script></html>`,
);
console.log(report.combined, report.distinctSoloLinksChecked);
