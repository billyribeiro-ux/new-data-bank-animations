import fs from "node:fs";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { sites, csvHead, csv, link, scene, decode } from "../src/lib/duet/catalog.ts";
const target = resolve("build/offline/duet-dist");
const host = "http://127.0.0.1:4518";
const tmp = fs.mkdtempSync(resolve(".svelte-kit", "duet-"));
const read = (f) => fs.readFileSync(f, "utf8");
const sha = (data) => createHash("sha256").update(data).digest("hex");
try {
  for (const file of [
    "package.json",
    "tsconfig.json",
    "src/app.html",
    "src/lib/flagships/timeline.ts",
    "src/lib/festival",
    "src/lib/duet",
    "src/routes/duet",
    "static/duet",
  ]) {
    fs.mkdirSync(join(tmp, file, ".."), { recursive: true });
    fs.cpSync(file, join(tmp, file), { recursive: true, filter: (p) => !p.endsWith(".test.ts") });
  }
  fs.writeFileSync(
    join(tmp, "vite.config.ts"),
    'import adapter from "@sveltejs/adapter-static";import {sveltekit} from "@sveltejs/kit/vite";export default {plugins:[sveltekit({adapter:adapter(),prerender:{concurrency:8,crawl:false}})]}',
  );
  execFileSync(resolve("node_modules/.bin/vp"), ["build"], { cwd: tmp, stdio: "inherit" });
  const dir = join(tmp, "build"),
    write = (path, body) => fs.writeFileSync(join(dir, path), body);
  write(
    "START.txt",
    "Run python3 -m http.server 4518 --bind 127.0.0.1 here. Open " + host + "/duet/\n",
  );
  write(
    "index.html",
    '<meta http-equiv="refresh" content="0;url=/duet/"><a href="/duet/">Duet</a>',
  );
  const pages = new Set(),
    images = new Set();
  const art = JSON.parse(read("evidence/duet-art.json")).results;
  const stats = {};
  for (const [metric, key] of Object.entries({
    names: (s) => s.name,
    slugs: (s) => s.slug,
    categories: (s) => s.category,
    palettes: (s) => s.colors.join(),
    typeCombinations: (s) => [s.skin, s.script].join(),
    ordered: (s) => [s.lead.id, s.partner.id].join(),
    unordered: (s) => [s.lead.id, s.partner.id].sort().join(),
  }))
    stats[metric] = new Set(sites.map(key)).size;
  for (const k of ["ordered", "names", "slugs"]) assert.equal(stats[k], 2000);
  let index = "Name,Medium,Category,Lead,Partner,URL\n";
  for (const s of sites) {
    const html = read(join(dir, link(s), "index.html"));
    assert(html.includes('data-project="' + s.slug + '"') && html.includes(s.name), s.slug);
    pages.add(sha(html));
    const digest = sha(fs.readFileSync(join(dir, "duet", String(s.group), s.slug + ".webp")));
    assert.equal(digest, art.find((x) => x.id === s.id).sha256);
    images.add(digest);
    index +=
      [s.name, s.medium, s.category, s.lead.name, s.partner.name, host + link(s)].join(",") + "\n";
  }
  assert.equal(pages.size, 2000);
  assert.equal(images.size, 2000);
  write("sites.csv", index);
  const reports = [];
  for (const medium of ["2D", "3D"]) {
    const list = sites.filter((s) => s.medium === medium);
    assert.equal(list.length, 1000);
    let rows = 0;
    for (let part = 0; part < 10; part++) {
      const fd = fs.openSync(
        join(dir, medium + "-" + String(part + 1).padStart(2, "0") + ".csv"),
        "w",
      );
      fs.writeSync(fd, csvHead);
      for (const s of list.slice(part * 100, part * 100 + 100)) {
        const lines = csv(s, host),
          parsed = lines.trimEnd().split("\n");
        assert.equal(parsed.length, 640);
        const effects = new Set(),
          wipes = new Set();
        for (const [i, row] of parsed.entries()) {
          const cols = row.split(","),
            h = scene(s, i);
          assert.equal(cols.length, 12, row);
          assert.equal(cols[4], h.cue);
          assert.equal(+cols[3], i + 1);
          assert.equal(cols[10], host + link(s, i));
          assert.equal(decode(cols[10].split("=")[1]), i);
          assert.equal(cols[11], host + link(s, i, false));
          effects.add(cols[6] + "-" + cols[7]);
          wipes.add(cols[8] + "-" + cols[9]);
          rows++;
        }
        assert.equal(effects.size, 160);
        assert.equal(wipes.size, 80);
        fs.writeSync(fd, lines);
      }
      fs.closeSync(fd);
    }
    reports.push({
      medium,
      projects: list.length,
      positions: rows,
      soloLinks: rows,
      chapterLinks: rows,
      effectCombinationsPerProject: 160,
      transitionCombinationsPerProject: 80,
    });
  }
  execFileSync(
    "python3",
    [
      "-c",
      `from pathlib import Path
import zipfile
files=sorted(p for p in Path(".").rglob("*") if p.is_file())
with zipfile.ZipFile("duet.zip","w",zipfile.ZIP_DEFLATED) as z:
 for p in files: z.write(p)
with zipfile.ZipFile("duet.zip") as z:
 assert len(z.namelist())==len(files)
 for p in files: assert z.read(str(p))==p.read_bytes()
`,
    ],
    { cwd: dir },
  );
  const zip = fs.readFileSync(join(dir, "duet.zip"));
  const report = {
    stats,
    distinctHTML: pages.size,
    distinctPosters: images.size,
    reports,
    zipBytes: zip.length,
    sha256: sha(zip),
    method:
      "Verified every page against its title and slug, each poster against its art hash, each section URL against the plan, and each ZIP member against the original bytes.",
  };
  fs.mkdirSync(resolve(target, ".."), { recursive: true });
  const prior = join(tmp, "prior");
  if (fs.existsSync(target)) {
    assert(
      read(join(target, "START.txt")).includes("4518/duet/") &&
        fs.existsSync(join(target, "duet.zip")),
    );
    fs.renameSync(target, prior);
  }
  try {
    fs.renameSync(dir, target);
  } catch (err) {
    if (fs.existsSync(prior)) fs.renameSync(prior, target);
    throw err;
  }
  console.log(report);
  fs.writeFileSync("evidence/duet-build.json", JSON.stringify(report, null, 2) + "\n");
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
