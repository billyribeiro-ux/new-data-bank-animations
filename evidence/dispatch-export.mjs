import { build } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { parseArgs } from "node:util";
import { resolve } from "node:path";
import assert from "node:assert/strict";
import fs from "node:fs";
import { zipSync, strToU8 } from "fflate";
import { sites, subjects, address, image, digest } from "./dispatch-common.mjs";

export const sample = subjects.map((_, f) => sites[f * 60 + (f % 6)]);
async function bundle() {
  const res = await build({
    configFile: false,
    publicDir: false,
    logLevel: "error",
    plugins: [
      {
        name: "dispatch-file-links",
        enforce: "pre",
        resolveId(id, from) {
          if (
            id === "./catalog" &&
            from?.includes("/src/lib/dispatch/") &&
            from.endsWith(".svelte")
          )
            return resolve("evidence/dispatch-paths.ts");
        },
        transform(code, id) {
          if (id.includes("/src/lib/dispatch/") && id.endsWith(".svelte"))
            return code.replaceAll('href="/dispatch/"', 'href="index.html"');
        },
      },
      svelte({ compilerOptions: { css: "injected" } }),
    ],
    define: { "process.env.NODE_ENV": '"production"' },
    build: {
      target: "es2022",
      write: false,
      minify: true,
      lib: { entry: "evidence/dispatch-entry.ts", name: "Dispatch", formats: ["iife"] },
    },
  });
  const { output } = Array.isArray(res) ? res[0] : res;
  const js = output.find((f) => f.type === "chunk").code,
    css = output.find((f) => f.fileName.endsWith(".css")).source;
  assert(js.includes("data-next") || js.includes("dataset.next"));
  assert(!/url\((?!["']?data:)/.test(css), "Found a non-embedded font URL");
  return { "reader.js": strToU8(js), "reader.css": strToU8(css) };
}

const head =
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">';
function directory(list) {
  return (
    head +
    '<title>Dispatch · Offline</title><link rel="stylesheet" href="reader.css"><style>*{box-sizing:border-box}body{font:15px Manrope,sans-serif;background:#f6f4ed;color:#1a1a18;margin:4vw}h1{font:normal clamp(68px,9vw,150px)/1 "Instrument Serif";letter-spacing:-.055em;margin:3vw 0}header{display:flex;align-items:center;gap:15px;flex-wrap:wrap}input{font:inherit;background:transparent;border:1px solid #767770;padding:12px;border-radius:6px;max-width:100%}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(280px,100%),1fr));gap:32px 16px}a{color:inherit;text-decoration:none}article{display:grid;gap:7px}article[hidden]{display:none}img{width:100%;aspect-ratio:1.38;object-fit:cover;border-radius:6px}b{font-size:21px}small{font:12px "Space Mono";text-transform:uppercase}details a{display:block;padding:7px;border-top:1px solid #aaa}summary{cursor:pointer}</style></head><body><header><b>Dispatch</b><small>' +
    list.length +
    " sites · " +
    list.length * 24 +
    ' sections</small><input type="search" placeholder="Search the collection" aria-label="Search"></header><h1>Offline index.</h1><main>' +
    list
      .map(
        (site) =>
          '<article><a href="' +
          address(site).slice(1) +
          'index.html"><img loading="lazy" alt="" src="' +
          image(site).slice(1) +
          '"><b>' +
          site.name +
          "</b></a><small>" +
          site.format.label +
          " / " +
          site.field.field +
          "</small><span>" +
          site.topic.subject +
          "</span><details><summary>24 sections</summary>" +
          site.chapters
            .map(
              (ch, i) =>
                '<a href="' +
                address(site, i).slice(1) +
                'index.html">' +
                (i + 1) +
                " · " +
                ch.label +
                "</a>",
            )
            .join("") +
          "</details></article>",
      )
      .join("") +
    '</main><script>document.querySelector("input").oninput=e=>{for(const el of document.querySelectorAll("article"))el.hidden=!el.textContent.toLowerCase().includes(e.target.value.toLowerCase().trim())}</script></body></html>'
  );
}
export async function pack(list, extras = {}) {
  const files = await bundle(),
    images = new Set();
  files["index.html"] = strToU8(directory(list));
  for (const [r, s] of list.entries()) {
    for (let i = -1; i < s.chapters.length; i++) {
      const html =
        head +
        "<title>" +
        s.name +
        " / " +
        (s.chapters[i]?.label ?? s.topic.subject) +
        '</title><base href="' +
        (i < 0 ? "../../" : "../../../") +
        '"><link rel="stylesheet" href="reader.css"><script defer src="reader.js"></script></head><body data-id="' +
        s.id +
        '" data-section="' +
        i +
        '" data-next="' +
        list[(r + 1) % list.length].id +
        '"></body></html>';
      files[address(s, i).slice(1) + "index.html"] = strToU8(html);
    }
    for (let j = 0; j < 8; j++) images.add(image(s, j).slice(1));
  }
  for (const path of images) files[path] = [fs.readFileSync("static/" + path), { level: 0 }];
  assert.equal(Object.keys(files).length, list.length * 25 + images.size + 3);
  Object.assign(files, extras);
  const data = zipSync(files, { mtime: new Date(2026, 11, 27, 0, 0, 0), level: 3 });
  const info = {
    sites: list.length,
    sections: list.length * 24,
    assets: images.size,
    bytes: data.length,
    sha256: digest(data),
  };
  return { data, info };
}
if (import.meta.main) {
  const { values: v } = parseArgs({
    options: {
      site: { type: "string" },
      field: { type: "string" },
      sample: { type: "boolean" },
      all: { type: "boolean" },
      out: { type: "string" },
    },
  });
  assert.equal(
    ["site", "field", "sample", "all"].filter((x) => v[x]).length,
    1,
    "Pick --site SLUG, --field NAME, --sample or --all",
  );
  const list = v.sample
    ? sample
    : v.all
      ? sites
      : sites.filter((s) =>
          v.field ? s.field.field.toLowerCase() === v.field.toLowerCase() : s.slug === v.site,
        );
  assert(list.length, "Unknown field or site");
  assert(v.out && v.out.endsWith(".zip") && !fs.existsSync(v.out), "Choose a new .zip with --out");
  const { data, info } = await pack(list);
  fs.writeFileSync(v.out, data, { flag: "wx" });
  console.log(info);
}
