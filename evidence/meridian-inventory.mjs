import fs from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import {
  themes,
  total,
  subjects,
  roles,
  edition,
  lookup,
  size,
  path,
} from "../src/lib/meridian/catalog.ts";
const root = process.env.MERIDIAN_OUTPUT ?? "build/offline/meridian-dist",
  prefix = "http://127.0.0.1:4512",
  folder = join(root, "directories");
fs.mkdirSync(folder, { recursive: true });
const hashes = new Set(),
  orders = new Set(),
  slugs = new Set(),
  sections = new Set(Object.keys(roles)),
  summary = [];
const sites = fs.openSync(join(root, "sites.csv"), "w");
fs.writeSync(sites, "Title,Theme,Programme,Visual,Site\n");
assert.equal(size, 48);
assert.equal(total, 120000);
let count = 0;
let menu =
  '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Meridian directories</title><style>body{max-width:66rem;margin:4% auto;padding:1rem;font:17px/1.6 system-ui;background:#141514;color:#eee}a{color:#c5fa60}ol{columns:18rem}li{margin:.5rem;break-inside:avoid}</style><a href="/meridian/">← Meridian</a><h1>Scene directories</h1><p>Each CSV contains 96,000 standalone and full-site link pairs for 2,000 editions. The links use the local preview on port 4512.</p><a href="/sites.csv">All 120,000 sites ↓</a><ol>';
for (const [index, theme] of themes.entries()) {
  const filename =
    String(index + 1).padStart(2, "0") +
    "-" +
    theme.name.toLowerCase().replaceAll(" ", "-") +
    ".csv";
  const fd = fs.openSync(join(folder, filename), "w"),
    digest = createHash("sha256");
  function emit(text) {
    fs.writeSync(fd, text);
    digest.update(text);
  }
  emit("Site,Position,Section,Solo,Full\n");
  menu +=
    '<li><a href="' +
    filename +
    '">' +
    theme.name +
    ' ↓</a> &nbsp; <a href="/meridian/?theme=' +
    (index + 1) +
    '">Browse</a></li>';
  for (let j = 0; j < 2000; j++) {
    const id = index * 2000 + j,
      s = edition(id);
    assert.equal(lookup(s.slug), id);
    assert.equal(s.topic.sector, index);
    const url = prefix + path(s);
    const html = fs.readFileSync(join(root, path(s), "index.html"), "utf8");
    assert(
      html.includes('data-site="' + s.slug + '"') &&
        html.includes('data-key="start"') &&
        html.includes(s.heading) &&
        html.includes(s.topic.title),
      s.slug,
    );
    hashes.add(createHash("sha256").update(html).digest("hex"));
    slugs.add(s.slug);
    const keys = s.chapters.map((c) => c.key);
    assert.equal(keys.length, size);
    assert.equal(new Set(keys).size, size);
    assert(keys.every((k) => sections.has(k)));
    orders.add(keys.join("/"));
    fs.writeSync(
      sites,
      [s.topic.title, theme.name, s.program.name, s.look.name, url].join(",") + "\n",
    );
    let chunk = "";
    for (const [i, c] of s.chapters.entries()) {
      assert(c.title && !c.title.includes(",") && i === c.index);
      const solo = prefix + path(s, i);
      assert.equal(solo, url + "?solo=" + String(i + 1).padStart(2, "0"));
      chunk +=
        s.slug +
        "," +
        (i + 1) +
        "," +
        c.title +
        "," +
        solo +
        "," +
        url +
        "?chapter=" +
        (i + 1) +
        "\n";
      count++;
    }
    emit(chunk);
  }
  fs.closeSync(fd);
  summary.push({
    theme: theme.name,
    filename,
    sites: 2000,
    scenes: 96000,
    sha256: digest.digest("hex"),
  });
  if (index % 10 === 9) console.log("verified", slugs.size, count);
}
fs.closeSync(sites);
fs.writeFileSync(join(folder, "index.html"), menu + "</ol></html>");
fs.writeFileSync(
  join(root, "index.html"),
  '<!doctype html><meta http-equiv="refresh" content="0;url=/meridian/"><a href="/meridian/">Open Meridian</a>',
);
fs.writeFileSync(
  join(root, "START.txt"),
  "Serve this directory with python3 -m http.server 4512 --bind 127.0.0.1 and visit http://127.0.0.1:4512/meridian/ . The scene directories are at /directories/.\n",
);
assert.equal(slugs.size, total);
assert.equal(hashes.size, total);
assert.equal(orders.size, total);
assert.equal(count, 5760000);
fs.writeFileSync(
  "evidence/meridian-build.json",
  JSON.stringify(
    {
      method:
        "Read every prerendered HTML page and check its title, slug and opening. Check 48 roles, order and solo address construction for every edition. CSV links use the preview origin. Standalone links share their parent HTML.",
      subjects: subjects.length,
      sites: total,
      distinctHtml: hashes.size,
      orders: orders.size,
      sectionsPerSite: size,
      scenes: count,
      themes: summary,
    },
    null,
    2,
  ) + "\n",
);
