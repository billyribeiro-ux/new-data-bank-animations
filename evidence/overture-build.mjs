import fs from "node:fs";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { zipSync, unzipSync } from "fflate";
import {
  total,
  edition,
  lookup,
  path,
  fields,
  programmes,
  looks,
  subjects,
  roles,
} from "../src/lib/overture/catalog.ts";
import { csvRow, csvHeader } from "../src/lib/overture/exports.ts";
const output = "build/offline/overture-dist",
  host = "http://127.0.0.1:4511";
fs.mkdirSync(".svelte-kit", { recursive: true });
const tmp = fs.mkdtempSync(resolve(".svelte-kit", "overture-")),
  dir = join(tmp, "build");
const hash = (b) => createHash("sha256").update(b).digest("hex");
try {
  for (const file of [
    "package.json",
    "tsconfig.json",
    "src/app.html",
    "src/lib/flagships/timeline.ts",
    "src/lib/overture",
    "src/routes/overture",
  ]) {
    fs.mkdirSync(join(tmp, file, ".."), { recursive: true });
    fs.cpSync(file, join(tmp, file), {
      recursive: true,
      filter: (name) => !name.endsWith(".test.ts"),
    });
  }
  fs.writeFileSync(
    join(tmp, "vite.config.ts"),
    'import adapter from "@sveltejs/adapter-static";import {sveltekit} from "@sveltejs/kit/vite";export default {plugins:[sveltekit({adapter:adapter(),prerender:{concurrency:16}})]}',
  );
  execFileSync(resolve("node_modules/.bin/vp"), ["build"], { cwd: tmp, stdio: "inherit" });
  const orders = new Set(),
    slugs = new Set(),
    pages = new Set(),
    counts = {},
    fieldsCount = {};
  const csv = fs.openSync(join(dir, "scenes.csv"), "w"),
    sites = fs.openSync(join(dir, "sites.csv"), "w");
  fs.writeSync(csv, csvHeader);
  fs.writeSync(sites, "Title,Field,Programme,Motion,Site\n");
  let sections = 0;
  assert.equal(total, 12000);
  for (let i = 0; i < total; i++) {
    const s = edition(i);
    assert.equal(lookup(s.slug), i);
    const html = fs.readFileSync(join(dir, path(s), "index.html"), "utf8");
    assert(
      html.includes('data-site="' + s.slug + '"') &&
        html.includes('data-key="start"') &&
        html.includes(s.heading) &&
        html.includes(s.topic.title),
      s.slug,
    );
    slugs.add(s.slug);
    pages.add(hash(html));
    orders.add(s.chapters.map((c) => c.key).join(","));
    fieldsCount[s.topic.field.name] = (fieldsCount[s.topic.field.name] ?? 0) + 1;
    assert.equal(s.chapters.length, 30);
    assert.deepEqual(new Set(s.chapters.map((c) => c.key)), new Set(Object.keys(roles)));
    const links = new Set();
    fs.writeSync(
      sites,
      [s.topic.title, s.topic.field.name, s.program.name, s.look.motion, host + path(s)].join(",") +
        "\n",
    );
    fs.writeSync(
      csv,
      s.chapters
        .map((c) => {
          links.add(path(s, c.index));
          counts[c.key] = (counts[c.key] ?? 0) + 1;
          sections++;
          return csvRow(s, c.index, host);
        })
        .join(""),
    );
    assert.equal(links.size, 30);
  }
  fs.closeSync(csv);
  fs.closeSync(sites);
  assert.equal(orders.size, total);
  assert.equal(pages.size, total);
  assert.equal(slugs.size, total);
  assert.equal(sections, 360000);
  const files = {};
  fs.writeFileSync(
    join(dir, "index.html"),
    '<!doctype html><html lang="en"><title>Overture</title><meta http-equiv="refresh" content="0;url=./overture/"><a href="./overture/">Open Overture</a></html>',
  );
  fs.writeFileSync(
    join(dir, "START.txt"),
    "Serve this folder as the root with python3 -m http.server 4511 --bind 127.0.0.1 and open http://127.0.0.1:4511/overture/ . Both CSV directories use this local address.\n",
  );
  for (const name of fs.readdirSync(dir, { recursive: true })) {
    const f = join(dir, name);
    if (fs.statSync(f).isFile()) files[name] = fs.readFileSync(f);
  }
  const archive = zipSync(files, { level: 3, mtime: new Date(2000, 0, 1) }),
    extracted = unzipSync(archive);
  for (const [key, bytes] of Object.entries(files)) assert.equal(hash(extracted[key]), hash(bytes));
  const report = {
    method:
      "Check each prerendered title, slug and starting role. Check chapter orders and unique links under every slug. Hash and compare every file after ZIP extraction. Solo links load through the site with a query parameter.",
    fields: fields.length,
    subjects: subjects.length,
    programmes: programmes.length,
    motionFamilies: looks.length,
    sites: slugs.size,
    distinctHtml: pages.size,
    orders: orders.size,
    soloLinks: sections,
    fieldsCount,
    counts,
    archive: { bytes: archive.length, files: Object.keys(files).length, sha256: hash(archive) },
    csvSha256: hash(files["scenes.csv"]),
  };
  fs.writeFileSync(join(dir, "overture.zip"), archive);
  fs.mkdirSync(output, { recursive: true });
  fs.cpSync(dir, output, { recursive: true });
  fs.writeFileSync("evidence/overture-build.json", JSON.stringify(report, null, 2) + "\n");
  console.log(report);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
