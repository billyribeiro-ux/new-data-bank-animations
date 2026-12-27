import assert from "node:assert/strict";
import fs from "node:fs";
const tools = new Set([
  "atlas",
  "cinema",
  "cinema/lab",
  "motion",
  "motion/composer",
  "relief",
  "relief/lab",
]);
const counts = { original: 0, atlas: 0, cinema: 0, relief: 0, tools: 0 };
let identical = 0;
function walk(dir) {
  for (const item of fs.readdirSync("build/" + dir, { withFileTypes: true })) {
    if (
      !dir &&
      [
        "pleat",
        "sections",
        "line",
        "prism",
        "hadal",
        "sidera",
        "florica",
        "motif",
        "afterlight",
        "playbill",
        "nocturne",
        "cutaway",
        "overdrive",
        "vitrine",
        "wildlight",
      ].includes(item.name)
    )
      continue;
    if (item.isDirectory()) walk(dir + item.name + "/");
    if (!item.isFile() || item.name !== "index.html") continue;
    if (tools.delete(dir.slice(0, -1))) {
      counts.tools++;
      continue;
    }
    const group = dir.split("/")[0];
    if (group === "relief") {
      const file = dir + item.name;
      const bytes = fs.readFileSync("build/" + file);
      assert.ok(
        bytes.length &&
          bytes.equals(fs.readFileSync(".svelte-kit/output/prerendered/pages/" + file)),
        file,
      );
      identical++;
    }
    if (["atlas", "cinema", "relief"].includes(group)) counts[group]++;
    else counts.original++;
  }
}
walk("");
console.log(counts);
assert.equal(tools.size, 0);
assert.deepEqual(counts, { original: 200, atlas: 4000, cinema: 40000, relief: 180000, tools: 7 });
const html = Object.values(counts).reduce((a, b) => a + b, 0);
fs.writeFileSync(
  "evidence/relief-inventory.json",
  JSON.stringify(
    {
      method:
        "Count legacy index.html files under build (excluding Motif, Florica, Sidera, Hadal, Prism, Nightline, Pleat and Sections), excluding seven named directory and tool pages from editions. Compare every Relief edition with the prerendered HTML used in the layout audit byte for byte.",
      counts,
      html,
      editions: html - counts.tools,
      reliefMatchingPrerender: identical,
    },
    null,
    2,
  ) + "\n",
);
