import { readFileSync, existsSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { pack } from "./dispatch-export.mjs";
import { bySlug, address } from "./dispatch-common.mjs";
import { strToU8 } from "fflate";
export function selection(records) {
  assert(Array.isArray(records) && records.length, "Provide a saved list from Dispatch");
  const projects = new Set();
  const chapters = records.map(({ url }) => {
    const match = /^\/dispatch\/([a-z0-9-]+)\/(\d\d)\/$/.exec(new URL(url).pathname);
    const site = match && bySlug.get(match[1]);
    const i = match && Number(match[2]) - 1;
    assert(site && site.chapters[i], "Unknown section");
    projects.add(site);
    return {
      title: site.name + " / " + site.chapters[i].label,
      path: address(site, i).slice(1) + "index.html",
    };
  });
  return { projects: [...projects], chapters };
}
if (import.meta.main) {
  const [from, to] = process.argv.slice(2);
  assert(
    from && to?.endsWith(".zip") && !existsSync(to),
    "Pass a saved JSON file and new ZIP path",
  );
  const { projects, chapters } = selection(JSON.parse(readFileSync(from, "utf8")));
  const template = readFileSync("evidence/dispatch-reel.html", "utf8");
  const html = template.replace(/\/\*SECTIONS\*\/\s*\[\]/, () =>
    JSON.stringify(chapters).replaceAll("<", "\\u003c"),
  );
  assert.notEqual(html, template);
  const { data, info } = await pack(projects, { "reel.html": strToU8(html) });
  writeFileSync(to, data, { flag: "wx" });
  console.log(chapters.length, info);
}
