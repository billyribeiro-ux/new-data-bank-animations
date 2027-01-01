import { writeLensReport } from "./write-lens-report.mjs";
import fs from "node:fs";
import { features as premieres } from "./lens-features-data.mjs";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { sites, groups } from "../src/lib/lens/editorial/index.ts";
import { url, position, plan, directory, veil } from "../src/lib/lens/score.ts";
fs.mkdirSync(".svelte-kit", { recursive: true });
const target = resolve("build/offline/lens-dist");
const host = "http://127.0.0.1:4520";
const tmp = fs.mkdtempSync(resolve(".svelte-kit", "lens-"));
const read = (f) => fs.readFileSync(f, "utf8");
const sha = (data) => createHash("sha256").update(data).digest("hex");
try {
  for (const file of [
    "package.json",
    "tsconfig.json",
    "src/app.html",
    "src/lib/lens",
    "src/lib/atlas",
    "src/routes/lens",
    "static/lens",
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
    "Run python3 -m http.server 4520 --bind 127.0.0.1 here. Open " + host + "/lens/\n",
  );
  write(
    "index.html",
    '<meta http-equiv="refresh" content="0;url=/lens/"><a href="/lens/">Lens</a>',
  );
  const pages = new Set(),
    images = new Set();
  assert(fs.existsSync(join(dir, "lens/studio/index.html")));
  assert(fs.existsSync(join(dir, "lens/lab/index.html")));
  const features = premieres.map((f) => f.slug);
  for (const slug of features) assert(fs.existsSync(join(dir, "lens", slug, "index.html")));
  const art = JSON.parse(read("evidence/lens-art.json"));
  const stats = {
    groups: groups.length,
    names: new Set(sites.map((s) => s.name)).size,
    slugs: new Set(sites.map((s) => s.slug)).size,
    intros: new Set(sites.map((s) => s.intro)).size,
    palettes: new Set(sites.map((s) => s.colors.join())).size,
    ...art.metrics,
  };
  const tracks = new Set(),
    types = new Set(),
    masks = new Set(),
    solo = new Set(),
    full = new Set(),
    chapters = new Set(),
    titles = new Set(),
    bodies = new Set();
  let csv = "",
    catalog = "Project,Group,URL\n";
  const reels = new Set(),
    reports = [];
  for (let i = 0; i < 25; i++) {
    const movie = join(dir, "lens/reels", i + ".mp4");
    const result = JSON.parse(
      execFileSync("ffprobe", ["-v", "error", "-show_streams", "-of", "json", movie]),
    );
    assert.equal(result.streams.length, 1);
    assert.equal(result.streams[0].codec_name, "h264");
    assert(Number(result.streams[0].nb_frames) >= 144);
    reels.add(sha(fs.readFileSync(movie)));
  }
  assert.equal(reels.size, 25);
  for (const s of sites) {
    const html = read(join(dir, url(s), "index.html"));
    assert(html.includes('data-slug="' + s.slug + '"') && html.includes(s.name), s.slug);
    pages.add(sha(html));
    const hash = sha(fs.readFileSync(join(dir, "lens", s.slug + ".webp")));
    assert.equal(hash, art.results[s.id].sha256);
    images.add(hash);
    const rows = directory(s, host).trim().split("\n");
    if (!csv) csv += rows[0] + "\n";
    assert.equal(rows.length, 25);
    csv += rows.slice(1).join("\n") + "\n";
    catalog += [s.name, groups[s.group], host + url(s)].join(",") + "\n";
    for (const [n, section] of s.sections.entries()) {
      const a = host + url(s, n, true),
        b = host + url(s, n);
      assert(rows[n + 1].endsWith('"' + a + '","' + b + '"'));
      for (const addr of [a, b])
        assert.deepEqual(position(new URL(addr).searchParams), {
          index: n,
          solo: addr === a,
          valid: true,
        });
      solo.add(a);
      full.add(b);
      chapters.add(JSON.stringify(section));
      titles.add(section.title);
      bodies.add(section.body);
      if (n < 23) {
        const p = plan(s, n);
        tracks.add(p.track + "-" + p.tempo);
        types.add(p.type + "-" + p.rhythm);
        masks.add(JSON.stringify(veil(p.form, p.move, 0.55)));
      }
    }
  }
  for (const [set, total] of [
    [pages, 500],
    [chapters, 12000],
    [bodies, 12000],
    [images, 500],
    [solo, 12000],
    [full, 12000],
    [tracks, 100],
    [types, 100],
    [masks, 250],
  ])
    assert.equal(set.size, total);
  Object.assign(stats, {
    reels: reels.size,
    solo: solo.size,
    chapters: full.size,
    uniqueTitleAndBodyPairs: chapters.size,
    distinctTitles: titles.size,
    distinctBodyText: bodies.size,
    trackCombinations: tracks.size,
    typeCombinations: types.size,
    transitionCombinations: masks.size,
  });
  for (const [i, group] of groups.entries())
    reports.push({ group, sites: sites.filter((s) => s.group === i).length });
  const featureLinks = premieres.flatMap((f) =>
    f.sections.map((r) => [f.name, r.position, r.name, host + r.url].join(",")),
  );
  assert.equal(featureLinks.length, 16);
  write("features.csv", "Feature,Position,Section,URL\n" + featureLinks.join("\n") + "\n");
  write("films.csv", catalog);
  write("chapters.csv", csv);
  execFileSync(
    "python3",
    [
      "-c",
      `from pathlib import Path
import zipfile
files=sorted(p for p in Path(".").rglob("*") if p.is_file())
with zipfile.ZipFile("lens.zip","w",zipfile.ZIP_DEFLATED) as z:
 for p in files: z.write(p)
with zipfile.ZipFile("lens.zip") as z:
 assert len(z.namelist())==len(files)
 for p in files: assert z.read(str(p))==p.read_bytes()
`,
    ],
    { cwd: dir },
  );
  const zip = fs.readFileSync(join(dir, "lens.zip"));
  const report = {
    stats,
    features,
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
      read(join(target, "START.txt")).includes("4520/lens/") &&
        fs.existsSync(join(target, "lens.zip")),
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
  await writeLensReport("evidence/lens-build.json", report);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
