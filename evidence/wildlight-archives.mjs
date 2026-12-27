import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import { registerHooks } from "node:module";
const hooks = registerHooks({
  resolve(name, context, next) {
    return next(name.startsWith(".") && !name.endsWith(".ts") ? name + ".ts" : name, context);
  },
});
import { zipSync, unzipSync, strToU8, strFromU8 } from "fflate";
import { sectionHTML } from "./section-html.mjs";
const { worlds, link, sample, edition } = await import("../src/lib/wildlight/catalog.ts");
hooks.deregister();
const results = [],
  urls = new Set();
for (const { r, key, works, labels } of worlds) {
  const output = {},
    folder = "evidence/wildlight-sections/" + key + "/";
  for (const [j, label] of labels.entries()) {
    const chapter = String(j + 1).padStart(2, "0") + "-" + label.toLowerCase().replaceAll(" ", "-");
    const lines = fs
      .readFileSync(folder + chapter + ".csv", "utf8")
      .trim()
      .split("\n")
      .slice(1);
    assert.equal(lines.length, 240);
    for (const line of lines) {
      const [site, , number, section, caption, url] = line.slice(1, -1).split('","');
      const d = works.findIndex((w) => w.title === site);
      assert(d >= 0);
      const id = sample(r, d);
      assert.equal(String(id + 1n), number);
      assert.equal(+section, j + 1);
      assert.equal(caption, label);
      assert.equal(url, "http://127.0.0.1:4480" + link(r, id, j));
      assert(!urls.has(url));
      urls.add(url);
      output[works[d].slug + "/" + chapter + ".html"] = strToU8(
        sectionHTML({ title: edition(r, id).title, label, url }),
      );
    }
  }
  assert.equal(Object.keys(output).length, 10080);
  output["README.txt"] = strToU8(
    "Open the animation preview at http://127.0.0.1:4480/ before using these live HTML embeds. Each folder represents one site and contains 42 chapter files. The asset library stays on the preview server.\n",
  );
  const zip = zipSync(output, { level: 6, mtime: new Date(2000, 0, 1) });
  const filename = "evidence/wildlight-" + key + ".zip";
  fs.writeFileSync(filename, zip);
  const extracted = unzipSync(fs.readFileSync(filename));
  assert.deepEqual(Object.keys(extracted), Object.keys(output));
  for (const [path, data] of Object.entries(extracted))
    assert.equal(strFromU8(data), strFromU8(output[path]));
  results.push({
    key,
    sites: works.length,
    files: Object.keys(extracted).length - 1,
    filename,
    sha256: createHash("sha256").update(zip).digest("hex"),
  });
  console.log(key, urls.size);
}
assert.equal(urls.size, 60480);
fs.writeFileSync(
  "evidence/wildlight-archives.json",
  JSON.stringify(
    {
      method:
        "Check every URL in the gallery CSVs against its catalog entry. Build one live HTML file per section, then decompress each ZIP and compare all files with their inputs. Chrome navigation is tested separately.",
      total: urls.size,
      results,
    },
    null,
    2,
  ) + "\n",
);
