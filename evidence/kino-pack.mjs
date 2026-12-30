import fs from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { zipSync, unzipSync } from "fflate";
import { chromium } from "playwright-core";
import { build } from "vite";
import { model as m } from "./kino-model.mjs";
const output = "build/offline";
fs.mkdirSync(output, { recursive: true });
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
const entries = { "kino.html": fs.readFileSync("static/kino.html") };
const result = await build({
  configFile: false,
  publicDir: false,
  logLevel: "error",
  build: { write: false, lib: { entry: "src/lib/kino/art.ts", name: "studio", formats: ["iife"] } },
});
const b = await chromium.launch({ channel: "chrome" });
const records = [];
let wall = "",
  csv = "Edition,Chapter,Title,Solo,Full\n";
try {
  const page = await b.newPage({ offline: true });
  await page.addScriptTag({ content: (Array.isArray(result) ? result[0] : result).output[0].code });
  for (const s of m.featured) {
    const k = s.work,
      work = m.works[k],
      name = "frames/" + m.pad(k + 1) + "-" + work.name.replaceAll(" ", "-") + ".jpg";
    const encoded = await page.evaluate(
      ({ s, k }) => {
        const c = document.createElement("canvas");
        c.width = 1600;
        c.height = 900;
        studio.paint(c.getContext("2d"), s, k, { ...s, zoom: 1 }, 1.5, 0, 0, 0);
        return c.toDataURL("image/jpeg", 0.94).split(",")[1];
      },
      { s, k },
    );
    const jpg = Buffer.from(encoded, "base64");
    assert(jpg.length > 10000);
    entries[name] = [jpg, { level: 0 }];
    records.push({ name, edition: s.id, sha256: hash(jpg) });
    if (k % 10 === 0) wall += '<h2 id="w' + work.world + '">' + m.worlds[work.world].name + "</h2>";
    wall +=
      '<article><a href="kino.html' +
      m.url(s.id, 1, true) +
      '"><img loading="lazy" width="1600" height="900" alt="' +
      work.name +
      '" src="' +
      name +
      '"></a><div><a href="kino.html' +
      m.url(s.id) +
      '">' +
      work.name +
      ' ↗</a><a download href="' +
      name +
      '">Still ↓</a></div></article>';
    for (const [i, v] of m.program(s.id).entries())
      csv +=
        [
          s.id,
          i + 1,
          '"' + m.title(v) + '"',
          "kino.html" + m.url(s.id, i, true),
          "kino.html" + m.url(s.id, i),
        ].join(",") + "\n";
  }
  assert.equal(new Set(records.map((r) => r.sha256)).size, 150);
} finally {
  await b.close();
}
entries["index.html"] = Buffer.from(
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Kino — Storyboards</title><style>*{box-sizing:border-box}body{margin:5vw;background:#141211;color:#fff7e2;font:16px/1.45 system-ui}header,article div,nav{display:flex;justify-content:space-between;align-items:center;gap:1rem;flex-wrap:wrap}nav{justify-content:start}h1,h2{font:italic 9vw/1 Georgia;letter-spacing:-.05em;margin:.3em 0}h2{grid-column:1/-1;font-size:max(40px,5vw);padding-top:25px;border-top:1px solid #7b7066}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:24px 16px;margin-top:50px}a{color:inherit;text-decoration:none}a:hover{color:#ff9463}img{width:100%;height:auto}article div a:last-child,nav{font:14px monospace;color:#ff9463}</style><header><h1>Kino / 150</h1><a href="kino.html">Open the player ↗</a></header><p>Select an image to play a single scene. Select its title to begin the 180-chapter edition.</p><nav>${m.worlds.map((w, i) => '<a href="#w' + i + '">' + w.name + "</a>").join("")}</nav><main>${wall}</main></html>`,
);
entries["chapters.csv"] = Buffer.from(csv);
const zip = zipSync(entries, { mtime: new Date(2000, 0, 1) });
const unpacked = unzipSync(zip);
for (const [name, entry] of Object.entries(entries))
  assert.equal(hash(unpacked[name]), hash(Array.isArray(entry) ? entry[0] : entry));
fs.writeFileSync(output + "/kino.zip", zip);
const info = {
  archiveBytes: zip.length,
  sha256: hash(zip),
  chapters: csv.trim().split("\n").length - 1,
  frames: records.length,
};
fs.writeFileSync("evidence/kino-pack.json", JSON.stringify({ ...info, records }, null, 2) + "\n");
console.log(info);
