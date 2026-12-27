import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
const wild = process.argv.includes("--wildlight"),
  gem = wild || process.argv.includes("--vitrine"),
  race = gem || process.argv.includes("--overdrive"),
  town = race || process.argv.includes("--cutaway"),
  night = process.argv.includes("--nocturne"),
  bank = wild
    ? "wildlight"
    : gem
      ? "vitrine"
      : race
        ? "overdrive"
        : town
          ? "cutaway"
          : night
            ? "nocturne"
            : "playbill";
const base = "http://127.0.0.1:4480/" + bank + "/";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const errors = [];
function observe(p) {
  p.setDefaultTimeout(14000);
  p.on("pageerror", (error) => errors.push(error.message));
  p.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  p.on("response", (res) => {
    if (res.status() >= 400) errors.push(res.url());
  });
}
async function play([width, height, room]) {
  const p = await browser.newPage({ viewport: { width, height }, hasTouch: width < 1000 });
  observe(p);
  await p.goto(base + room + "/");
  await p.waitForSelector("main[data-ready=true] .grid img");
  const sample = await p.locator(".grid a").evaluateAll((links) =>
    links.map((a) => ({
      id: String(BigInt(a.querySelector(":scope > small").textContent.split("№").at(-1)) - 1n),
      href: a.getAttribute("href"),
    })),
  );
  assert.equal(new Set(sample.map((a) => a.id)).size, 240);
  const report = await p.evaluate(
    async ({ ids, bank }) => {
      const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
      const link = document.createElement("a");
      document.body.appendChild(link);
      const tiny = document.createElement("canvas");
      tiny.width = 64;
      tiny.height = 64;
      const ctx = tiny.getContext("2d", { willReadFrequently: true });
      function snapshot(node) {
        ctx.drawImage(node, 0, 0, 64, 64);
        const data = ctx.getImageData(0, 0, 64, 64).data;
        let key = 1;
        for (let i = 0; i < data.length; i += 4)
          key = Math.imul(key ^ (data[i] * 65536 + data[i + 1] * 256 + data[i + 2]), 16777619);
        return key;
      }
      let moving = 0,
        detached = 0;
      let last;
      let edges = 0;
      const covers = new Set();
      for (const { id, href } of ids) {
        link.href = href;
        link.click();
        let canvas;
        const start = performance.now();
        do {
          await frame();
          canvas = document.querySelector("[data-" + bank + '="' + id + '"] canvas');
          if (performance.now() - start > 12000) throw Error("Missing canvas frame for " + id);
        } while (!canvas || canvas.width <= 300);
        await frame();
        await frame();
        if (last && !last.isConnected) detached++;
        last = canvas;
        const title = document.querySelector(".info h1 span:last-child").getBoundingClientRect();
        if (title.left < 0 || title.right > innerWidth + 1) edges++;
        const first = snapshot(canvas);
        covers.add(first);
        for (let n = 0; n < 6; n++) {
          await frame();
          if (snapshot(canvas) !== first) {
            moving++;
            break;
          }
        }
      }
      link.href = "/" + bank + "/";
      link.click();
      for (let i = 0; i < 300 && last.isConnected; i++) await frame();
      if (!last.isConnected) detached++;
      return { moving, detached, covers: covers.size, edges };
    },
    { ids: sample, bank },
  );
  await p.close();
  return { width, height, room, ...report };
}
try {
  const views = [];
  for (const key of wild
    ? ["fells", "skerry", "erg", "taiga", "cinderfall", "boreal"]
    : gem
      ? ["brio", "halo", "strand", "dial", "plume", "fold"]
      : race
        ? ["apex", "spray", "vector", "bolt", "frost", "burn"]
        : town
          ? ["cove", "pines", "depot", "stack", "quay", "rotor"]
          : night
            ? ["medusa", "echo", "helix", "veil", "corolla", "orrery"]
            : ["loop", "quire", "rally", "forma", "spoke", "pivot"])
    views.push(
      ...(await Promise.all(
        [
          [390, 844, key],
          [768, 1024, key],
          [1440, 900, key],
        ].map(play),
      )),
    );
  console.log(views, errors.slice(0, 4));
  for (const v of views) {
    assert.equal(v.moving, 240);
    assert.equal(v.detached, 240);
    assert.equal(v.covers, 240);
    assert.equal(v.edges, 0);
  }
  assert.deepEqual(errors, []);
  fs.writeFileSync(
    "evidence/" + bank + "-playback.json",
    JSON.stringify(
      {
        method:
          "Navigate to each of 1440 gallery entries at each size via internal links. Compare 64 × 64 canvas samples, title bounds and canvas removal on route changes.",
        browser: browser.version(),
        views,
        errors,
      },
      null,
      2,
    ) + "\n",
  );
} finally {
  await browser.close();
}
