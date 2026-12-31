import fs from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  route,
  link,
  csv,
  csvHeader,
  sections,
  perLead,
  total,
} from "../src/lib/editions/catalog.ts";
const { EDITION_BATCH: batch, EDITION_OUTPUT: root } = process.env;
assert(["paper", "volume"].includes(batch));
const { collection: c } = await import("../src/lib/editions/" + batch + ".ts");
const port = batch === "paper" ? 4514 : 4515,
  origin = "http://127.0.0.1:" + port,
  base = "/" + batch + "/";
const hashes = new Set(),
  orders = new Set();
assert.equal(fs.readdirSync(join(root, batch)).length, total + 1);
assert.equal(fs.readdirSync(join(root, batch + "-art")).length, 120);
fs.mkdirSync(join(root, "directories"));
fs.writeFileSync(
  join(root, "START.txt"),
  "Serve this directory with python3 -m http.server " +
    port +
    " --bind 127.0.0.1\nOpen " +
    origin +
    base +
    "\nSee sites.csv and the directories folder for section links.\n",
);
fs.writeFileSync(
  join(root, "index.html"),
  '<meta http-equiv="refresh" content="0;url=' +
    base +
    '"><a href="' +
    base +
    '">' +
    c.title +
    "</a>",
);
const sites = fs.openSync(join(root, "sites.csv"), "w");
fs.writeSync(sites, "Edition,URL,Sections\n");
let rows = 0;
for (let lead = 0; lead < 12; lead++) {
  const fd = fs.openSync(join(root, "directories", c.subjects[lead].slug + ".csv"), "w");
  fs.writeSync(fd, csvHeader);
  for (let n = 0; n < perLead; n++) {
    const e = route(c, lead * perLead + n),
      html = fs.readFileSync(join(root, batch, e.slug, "index.html"), "utf8");
    assert(
      html.includes('data-site="' + e.slug + '"') &&
        html.includes('data-medium="' + c.tag + '"') &&
        html.includes('data-chapter="1"') &&
        html.includes(e.subject.name),
      e.slug,
    );
    hashes.add(createHash("sha256").update(html).digest("hex"));
    orders.add(e.order.join("-"));
    const lines = csv(c, e, origin);
    assert.equal(lines.split("\n").length, sections + 1);
    fs.writeSync(fd, lines);
    rows += sections;
    fs.writeSync(sites, [e.slug, origin + link(e), sections].join(",") + "\n");
  }
  fs.closeSync(fd);
  console.log(c.subjects[lead].name, hashes.size, orders.size);
}
fs.closeSync(sites);
assert.equal(hashes.size, total);
assert.equal(orders.size, total);
assert.equal(rows, total * sections);
const result = {
  batch,
  subjects: c.subjects.map((s) => s.name),
  uniqueHTML: hashes.size,
  distinctSubjectOrders: orders.size,
  sectionsPerEdition: sections,
  sectionLinks: rows,
  method:
    "Verified each static page slug, medium, first chapter and lead name. Counted distinct HTML SHA-256 digests, subject permutations and emitted CSV rows. Section URLs use query parameters on shared pages.",
};
fs.writeFileSync("evidence/" + batch + "-build.json", JSON.stringify(result, null, 2) + "\n");
console.log(result);
