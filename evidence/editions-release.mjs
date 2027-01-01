import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { Readable } from "node:stream";
import { decode, entry, link, perLead, total, sections, pad } from "../src/lib/editions/catalog.ts";
const guidePaths = {
  paper: [
    "/directories/",
    "/paper/",
    "/paper/?section=3",
    "/paper/drift-1111/?solo=03",
    "/paper/dune-3333/?solo=03",
    "/paper/falls-7777/?solo=03",
    "/paper/grove-9999/?solo=03",
    "/paper/halo-8888/?solo=03",
    "/paper/jetty-4444/?solo=03",
    "/paper/neon-6666/?solo=03",
    "/paper/orbit-1111/?solo=03",
    "/paper/peak-5555/?solo=03",
    "/paper/pines-2222/?solo=03",
    "/paper/reed-0000/?solo=03",
    "/paper/tide-0000/",
    "/paper/tide-0000/?solo=03",
  ],
  volume: [
    "/directories/",
    "/volume/",
    "/volume/?section=48",
    "/volume/coil-6666/?solo=03",
    "/volume/cradle-3333/?solo=03",
    "/volume/gyro-0000/?solo=03",
    "/volume/iris-2222/?solo=03",
    "/volume/iris-3642/?chapter=3",
    "/volume/loom-8888/?solo=03",
    "/volume/orrery-0000/?solo=03",
    "/volume/petal-4444/?solo=03",
    "/volume/prism-7777/?solo=03",
    "/volume/relay-1111/?solo=03",
    "/volume/rotor-5555/?solo=03",
    "/volume/spire-1111/?solo=03",
    "/volume/vault-9999/?solo=03",
  ],
};
const reports = [];
async function get(url) {
  const response = await fetch(url);
  assert.equal(response.status, 200, url);
  return response;
}
for (const batch of ["paper", "volume"]) {
  const { collection: c } = await import("../src/lib/editions/" + batch + ".ts");
  const host = "http://127.0.0.1:" + (batch === "paper" ? 4514 : 4515);
  const addresses = new Set(guidePaths[batch].map((path) => host + path));
  for (const url of addresses) {
    const page = await (await get(url)).text();
    const slug = new URL(url).pathname.split("/")[2];
    if (slug) assert(page.includes('data-site="' + slug + '"'), url);
  }
  const pkg = JSON.parse(readFileSync("evidence/" + batch + "-package.json", "utf8"));
  const response = await get(host + "/" + batch + ".zip");
  const digest = createHash("sha256");
  let bytes = 0;
  for await (const chunk of response.body) {
    digest.update(chunk);
    bytes += chunk.length;
  }
  assert.equal(bytes, pkg.bytes);
  assert.equal(digest.digest("hex"), pkg.sha256);
  let sites = 0,
    links = 0;
  async function lines(path) {
    return createInterface({
      input: Readable.fromWeb((await get(host + path)).body),
      crlfDelay: Infinity,
    });
  }
  for await (const line of await lines("/sites.csv")) {
    if (line === "Edition,URL,Sections") continue;
    const s = entry(c, sites++);
    assert.equal(line, [s.slug, host + link(s), sections].join(","));
  }
  assert.equal(sites, total);
  for (const subject of c.subjects) {
    let n = 0,
      prefix = "";
    for await (const line of await lines("/directories/" + subject.slug + ".csv")) {
      if (n === 0 && line.startsWith("Edition,")) continue;
      const pos = n % sections;
      if (!pos) {
        const slug = line.slice(0, line.indexOf(","));
        assert.equal(decode(c, slug), links / sections);
        assert(slug.startsWith(subject.slug + "-"));
        prefix = host + "/" + batch + "/" + slug + "/";
      }
      if (
        !line.endsWith(
          "," + prefix + "?solo=" + pad(pos + 1) + "," + prefix + "?chapter=" + (pos + 1),
        )
      )
        throw Error("Section " + n + " in " + subject.slug);
      n++;
      links++;
    }
    assert.equal(n, perLead * sections);
  }
  assert.equal(links, total * sections);
  const result = {
    batch,
    host,
    guidePages: addresses.size,
    zipBytes: bytes,
    sha256: pkg.sha256,
    siteRows: sites,
    checkedSoloAndChapterPairs: links,
  };
  console.log(result);
  reports.push(result);
}
writeFileSync("evidence/editions-release.json", JSON.stringify(reports, null, 2) + "\n");
