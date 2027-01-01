import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { sites } from "../src/lib/lens/editorial/index.ts";
import { url } from "../src/lib/lens/score.ts";
const base = "http://127.0.0.1:4520",
  movies = "http://127.0.0.1:4522";
const report = JSON.parse(readFileSync("evidence/lens-build.json", "utf8"));
const sha = async (path) => {
  const r = await fetch(path);
  assert.equal(r.status, 200);
  const h = createHash("sha256");
  for await (const c of r.body) h.update(c);
  return h.digest("hex");
};
const zip = await sha(base + "/lens.zip");
assert.equal(zip, report.sha256);
const queue = sites.slice(),
  checks = [],
  errors = [];
async function worker() {
  while (queue.length) {
    const s = queue.shift();
    const r = await fetch(base + url(s));
    assert.equal(r.status, 200);
    assert((await r.text()).includes('data-slug="' + s.slug + '"'));
    const video = await fetch(movies + "/" + s.slug + ".mp4", { method: "HEAD" });
    assert.equal(video.status, 200);
    assert.equal(video.headers.get("content-type"), "video/mp4");
    checks.push(s.id);
  }
}
await Promise.all(Array.from({ length: 4 }, worker));
const b = await chromium.launch({ channel: "chrome", args: ["--disable-back-forward-cache"] });
try {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  p.setDefaultTimeout(12000);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await p.goto(movies);
  assert.equal(await p.locator("main a").count(), 500);
  await p.evaluate(async () => {
    const images = Array.from(document.images);
    for (let i = 0; i < images.length; i += 20)
      await Promise.all(
        images.slice(i, i + 20).map((img) => {
          img.loading = "eager";
          return img.decode();
        }),
      );
  });
  await p.goto(base + "/lens/");
  await p.waitForSelector("[data-ready=true]");
  const covers = await p.locator(".ln-premieres a").evaluateAll(async (nodes) =>
    Promise.all(
      nodes.map(async (a) => {
        const img = a.querySelector("img");
        await img.decode();
        return [a.pathname, img.naturalWidth, img.naturalHeight];
      }),
    ),
  );
  assert.deepEqual(
    covers,
    report.features.map((f) => ["/lens/" + f + "/", 1280, 800]),
  );
  const found = new Set();
  for (let i = 0; i < 25; i++) {
    if (i) {
      await p.getByLabel("Next page").click();
      await p.waitForURL("**/?page=" + (i + 1));
    }
    const ids = await p.evaluate(async () => {
      const cards = Array.from(document.querySelectorAll("article"));
      await Promise.all(
        cards.map(async (el) => {
          const img = el.querySelector("img");
          img.loading = "eager";
          await img.decode();
        }),
      );
      if (document.body.scrollWidth > innerWidth + 1) throw Error("Mobile overflow");
      return cards.map((el) => el.dataset.project);
    });
    ids.forEach((id) => found.add(id));
  }
  assert.equal(found.size, 500);
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.evaluate(async () => {
    const images = Array.from(document.images);
    for (let i = 0; i < images.length; i += 20)
      await Promise.all(
        images.slice(i, i + 20).map((img) => {
          img.loading = "eager";
          return img.decode();
        }),
      );
  });
  await p.goto(base + "/lens/");
  await p.waitForSelector("[data-ready=true]");
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(680);
  await p.screenshot({ path: "evidence/lens-gallery.jpg", quality: 88 });
  const cdp = await ctx.newCDPSession(p);
  const heap = [];
  for (let i = 0; i < 12; i++) {
    await p.goto(base + url(sites[0]));
    await p.waitForSelector("[data-ready=true][data-engine=lenis]");
    await p.locator("header a").first().click();
    await p.waitForSelector(".ln-gallery[data-ready=true]");
    await p.waitForTimeout(125);
    await cdp.send("HeapProfiler.collectGarbage");
    const { usedSize } = await cdp.send("Runtime.getHeapUsage");
    const counters = await cdp.send("Memory.getDOMCounters");
    heap.push({ ...counters, bytes: usedSize });
  }
  const result = {
    browser: b.version(),
    covers,
    pages: checks.length,
    videos: checks.length,
    decoded: found.size,
    zip,
    errors,
    method:
      "Loaded all project HTML, recording HEAD requests, downloaded ZIP digest, gallery pagination at 390x844. Twelve full-document Night Ferry / gallery round trips with BFCache disabled and forced GC on return. Counts are observations only.",
    heap,
  };
  writeFileSync("evidence/lens-release.json", JSON.stringify(result, null, 2) + "\n");
  console.log(result);
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
