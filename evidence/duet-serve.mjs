import { chromium } from "playwright-core";
import { sites, link } from "../src/lib/duet/catalog.ts";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
const root = "http://127.0.0.1:4518";
const metadata = JSON.parse(readFileSync("evidence/duet-build.json", "utf8"));
const b = await chromium.launch({ channel: "chrome" }),
  slugs = new Set(),
  errors = [];
try {
  const p = await b.newPage({ viewport: { width: 375, height: 812 } });
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(root + "/duet/");
  await p.waitForSelector(".du-gallery[data-ready=true]");
  const pages = Math.ceil(sites.length / 24);
  for (let n = 1; n <= pages; n++) {
    if (n > 1) {
      await p.getByLabel("Next page").first().click();
      await p.waitForURL(new RegExp("page=" + n + "$"));
    }
    const batch = await p.evaluate(async () => {
      const cards = [...document.querySelectorAll("article")];
      await Promise.all(
        cards.map(async (el) => {
          const img = el.querySelector("img");
          img.loading = "eager";
          await img.decode();
          if (img.naturalHeight !== 440 || img.naturalWidth !== 440) throw Error(img.src);
        }),
      );
      if (document.body.scrollWidth > innerWidth + 1)
        throw Error("Gallery overflows at page " + location.search);
      return cards.map((c) => [c.dataset.site, c.querySelector("a").getAttribute("href")]);
    });
    for (const [slug, url] of batch) {
      assert.equal(url, "/duet/" + slug + "/");
      slugs.add(slug);
    }
  }
  assert.deepEqual(slugs, new Set(sites.map((s) => s.slug)));
  assert.deepEqual(errors, []);
  console.log(slugs.size, "indexed gallery cards");
} finally {
  await b.close();
}
const requests = sites.slice();
let ok = 0;
async function worker() {
  while (requests.length) {
    const s = requests.shift(),
      response = await fetch(root + link(s));
    assert.equal(response.status, 200);
    assert((await response.text()).includes('data-project="' + s.slug + '"'));
    ok++;
  }
}
await Promise.all(Array.from({ length: 4 }, worker));
const zip = await fetch(root + "/duet.zip");
assert.equal(zip.status, 200);
const sha = createHash("sha256");
for await (const chunk of zip.body) sha.update(chunk);
const zipSHA = sha.digest("hex");
assert.equal(zipSHA, metadata.sha256);
const report = {
  root,
  viewport: [375, 812],
  pages: Math.ceil(sites.length / 24),
  cardsAndDecodedPreviews: slugs.size,
  httpPagesWithMatchingProjectID: ok,
  zipSHA,
  errors,
};
console.log(report);
writeFileSync("evidence/duet-serve.json", JSON.stringify(report, null, 2) + "\n");
