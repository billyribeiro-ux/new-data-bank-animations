import assert from "node:assert/strict";
import fs from "node:fs";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { zipSync, unzipSync } from "fflate";
import { sites, sectors, featured, address } from "../src/lib/flagships/catalog.ts";
const sha = (data) => createHash("sha256").update(data).digest("hex");
const output = "build/offline/flagships-dist";
fs.mkdirSync(".svelte-kit", { recursive: true });
const tmp = fs.mkdtempSync(resolve(".svelte-kit", "flagships-")),
  dir = join(tmp, "build");
try {
  for (const file of [
    "package.json",
    "tsconfig.json",
    "src/app.html",
    "src/lib/flagships",
    "src/routes/flagships",
    "static/flagships-art",
    "static/images",
  ])
    fs.cpSync(file, join(tmp, file), {
      recursive: true,
      filter: (path) => !path.endsWith(".test.ts"),
    });
  fs.writeFileSync(
    join(tmp, "vite.config.ts"),
    'import adapter from "@sveltejs/adapter-static";import {sveltekit} from "@sveltejs/kit/vite"; export default {plugins:[sveltekit({adapter:adapter(),prerender:{concurrency:12}})]}',
  );
  execFileSync(resolve("node_modules/.bin/vp"), ["build"], { cwd: tmp, stdio: "inherit" });
  const files = {};
  const root = "http://127.0.0.1:4510";
  const links = new Set(),
    order = new Set(),
    videos = [],
    lengths = {};
  let csv = "Site,Category,Position,Section,Solo,Full\n",
    chapters = 0;
  const images = JSON.parse(fs.readFileSync("evidence/flagships-art.json")).map((x) => [x.name, x]);
  assert.equal(new Set(images.map(([, x]) => x.sha256)).size, 120);
  function check(path, s, i) {
    const html = fs.readFileSync(join(dir, path, "index.html"), "utf8");
    assert(!links.has(path));
    links.add(path);
    assert(html.includes('data-site="' + s.slug + '"'));
    assert(html.includes('data-key="' + s.chapters[i].key + '"'));
    assert(html.includes('data-chapter="' + (i + 1) + '"'));
  }
  for (const s of sites) {
    check(address(s), s, 0);
    const record = new Map(images).get(s.slug);
    assert.equal(sha(fs.readFileSync(join(dir, "flagships-art", s.slug + ".webp"))), record.sha256);
    assert.notEqual(record.low, record.high);
    order.add(s.chapters.map((c) => c.key).join("/"));
    lengths[s.chapters.length] = (lengths[s.chapters.length] ?? 0) + 1;
    for (const c of s.chapters) {
      const path = address(s, c.index);
      check(path, s, c.index);
      csv +=
        [
          s.name,
          s.industry,
          c.index + 1,
          c.title,
          root + path,
          root + address(s) + "?chapter=" + (c.index + 1),
        ]
          .map((x) => '"' + String(x).replaceAll('"', '""') + '"')
          .join(",") + "\n";
      chapters++;
    }
  }
  for (const i of featured) {
    const name = sites[i].slug + ".mp4",
      f = join(dir, "flagships-art", name);
    const { streams } = JSON.parse(
      execFileSync(
        "ffprobe",
        [
          "-v",
          "error",
          "-count_frames",
          "-show_entries",
          "stream=codec_type,codec_name,width,height,duration,nb_read_frames",
          "-of",
          "json",
          f,
        ],
        { encoding: "utf8" },
      ),
    );
    assert.equal(streams.length, 1);
    assert.equal(Number(streams[0].nb_read_frames), 48);
    videos.push({ name, ...streams[0], sha256: sha(fs.readFileSync(f)) });
  }
  assert.equal(order.size, 120);
  fs.writeFileSync(join(dir, "sections.csv"), csv);
  fs.writeFileSync(
    join(dir, "index.html"),
    '<!doctype html><html lang="en"><title>Sakae Flagships</title><meta http-equiv="refresh" content="0;url=./flagships/"><a href="./flagships/">Open Flagships</a></html>',
  );
  fs.writeFileSync(
    join(dir, "START.txt"),
    "Serve this folder as the web root. For example, run python3 -m http.server 4510 --bind 127.0.0.1 here and open " +
      root +
      "/flagships/ in a browser. The CSV uses the same local port. No external services are required.\n",
  );
  for (const name of fs.readdirSync(dir, { recursive: true })) {
    const f = join(dir, name);
    if (!fs.statSync(f).isFile()) continue;
    const data = fs.readFileSync(f);
    files[name] = /\.(webp|mp4|woff2)$/.test(name) ? [data, { level: 0 }] : data;
  }
  const pages = Object.keys(files).filter(
    (f) => f.startsWith("flagships/") && f.endsWith("/index.html"),
  ).length;
  assert.equal(pages, links.size + 1);
  const archive = zipSync(files, { level: 3, mtime: new Date(2000, 0, 1) });
  const extracted = unzipSync(archive);
  for (const [path, entry] of Object.entries(files))
    assert.equal(sha(extracted[path]), sha(Array.isArray(entry) ? entry[0] : entry));
  const report = {
    method:
      "Isolated SvelteKit production build. Check every site and standalone page against the expected slug, chapter and role in rendered HTML. Compare poster SHA-256 checksums, decode video frame counts and hash every file after extracting the ZIP.",
    sites: sites.length,
    chapters,
    pages,
    orders: order.size,
    lengths,
    disciplines: sectors.map((industry) => ({
      industry,
      sites: sites.filter((s) => s.industry === industry).length,
    })),
    archive: { bytes: archive.length, sha256: sha(archive) },
    videos,
  };
  fs.writeFileSync("evidence/flagships-build.json", JSON.stringify(report, null, 2) + "\n");
  fs.mkdirSync(output, { recursive: true });
  for (const key of [
    "_app",
    "images",
    "flagships-art",
    "flagships",
    "index.html",
    "sections.csv",
    "START.txt",
  ])
    fs.cpSync(join(dir, key), join(output, key), { recursive: true });
  fs.writeFileSync(join(output, "flagships.zip"), archive);
  console.log(report.pages, report.chapters, report.lengths, report.archive);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
