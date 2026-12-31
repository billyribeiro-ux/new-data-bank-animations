import fs from "node:fs";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { subjects, heading, sheet, url, plan } from "../src/lib/festival/catalog.ts";
const target = resolve("build/offline/festival-dist");
const host = "http://127.0.0.1:4516";
const tmp = fs.mkdtempSync(resolve(".svelte-kit", "festival-"));
const read = (f) => fs.readFileSync(f, "utf8");
const sha = (data) => createHash("sha256").update(data).digest("hex");
try {
  for (const file of [
    "package.json",
    "tsconfig.json",
    "src/app.html",
    "src/lib/flagships/timeline.ts",
    "src/lib/festival",
    "src/routes/festival",
    "static/festival",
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
    "Run python3 -m http.server 4516 --bind 127.0.0.1 here. Open " + host + "/festival/\n",
  );
  write(
    "index.html",
    '<meta http-equiv="refresh" content="0;url=/festival/"><a href="/festival/">Festival</a>',
  );
  const pages = new Set(),
    images = new Set();
  let sites = "Name,Medium,Theme,URL\n";
  for (const s of subjects) {
    const html = read(join(dir, url(s), "index.html"));
    assert(
      html.includes('data-film="' + s.slug + '"') &&
        html.includes(s.theme) &&
        html.includes(s.intro),
      s.slug,
    );
    pages.add(sha(html));
    images.add(sha(fs.readFileSync(join(dir, "festival", s.slug + ".webp"))));
    sites += [s.name, s.medium, s.theme, host + url(s)].join(",") + "\n";
  }
  assert.equal(pages.size, 200);
  assert.equal(images.size, 200);
  write("sites.csv", sites);
  const reports = [];
  for (const medium of ["2D", "3D"]) {
    const list = subjects.filter((s) => s.medium === medium),
      rows = list.map((s) => sheet(s, host)).join("");
    assert.equal(rows.trim().split("\n").length, 6400);
    write(medium + ".csv", heading + rows);
    const parsed = rows
      .trim()
      .split("\n")
      .map((x) => x.split(","));
    const solo = new Set(),
      full = new Set();
    for (const [i, line] of parsed.entries()) {
      const s = list[Math.floor(i / 64)],
        index = i % 64;
      assert.equal(line.length, 9);
      assert.equal(line[4], plan(s).chapters[index].word);
      assert.equal(line[7], host + url(s, index));
      assert.equal(line[8], host + url(s, index, false));
      solo.add(line[7]);
      full.add(line[8]);
    }
    assert.equal(solo.size, 6400);
    assert.equal(full.size, 6400);
    reports.push({
      medium,
      sites: list.length,
      distinctThemes: new Set(list.map((s) => s.theme)).size,
      distinctSolo: solo.size,
      distinctFull: full.size,
    });
  }
  execFileSync(
    "python3",
    [
      "-c",
      `from pathlib import Path
import zipfile
files=sorted(p for p in Path(".").rglob("*") if p.is_file())
with zipfile.ZipFile("festival.zip","w",zipfile.ZIP_DEFLATED) as z:
 for p in files: z.write(p)
with zipfile.ZipFile("festival.zip") as z:
 assert len(z.namelist())==len(files)
 for p in files: assert z.read(str(p))==p.read_bytes()
`,
    ],
    { cwd: dir },
  );
  const zip = fs.readFileSync(join(dir, "festival.zip"));
  const report = {
    distinctHTML: pages.size,
    distinctPosters: images.size,
    reports,
    zipBytes: zip.length,
    sha256: sha(zip),
    method:
      "Verified every page against its brief, each section URL against the plan, and each ZIP member against the original bytes.",
  };
  fs.mkdirSync(resolve(target, ".."), { recursive: true });
  const prior = join(tmp, "prior");
  if (fs.existsSync(target)) {
    assert(
      read(join(target, "START.txt")).includes("4516/festival/") &&
        fs.existsSync(join(target, "festival.zip")),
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
  fs.writeFileSync("evidence/festival-build.json", JSON.stringify(report, null, 2) + "\n");
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
