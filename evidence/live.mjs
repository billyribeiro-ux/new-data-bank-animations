import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
const ids = fs
  .readdirSync("build/atlas", { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();
assert.equal(ids.length, 4000);
const browser = await chromium.launch({ channel: "chrome", headless: true });
const errors = [];
const base = "http://127.0.0.1:4480";
const shards = 4;
async function run(width, height, part) {
  const p = await browser.newPage({ viewport: { width, height } });
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await p.addInitScript(() => {
    const frames = new Set();
    const request = window.requestAnimationFrame.bind(window);
    const cancel = window.cancelAnimationFrame.bind(window);
    window.requestAnimationFrame = (callback) => {
      const id = request((now) => {
        frames.delete(id);
        callback(now);
      });
      frames.add(id);
      return id;
    };
    window.cancelAnimationFrame = (id) => {
      frames.delete(id);
      cancel(id);
    };
    window.pending = () => frames.size;
    window.frame = () => new Promise((resolve) => request(resolve));
  });
  await p.goto(base + "/atlas/");
  await p.waitForSelector("canvas[data-ready]");
  const records = await p.evaluate(
    async (rows) => {
      const scratch = document.createElement("canvas");
      scratch.width = 48;
      scratch.height = 48;
      const c = scratch.getContext("2d", { willReadFrequently: true });
      const failures = [];
      const nav = document.createElement("a");
      document.body.appendChild(nav);
      let moving = 0,
        maxFrames = 0;
      function pixels(canvas) {
        c.drawImage(canvas, 0, 0, 48, 48);
        return new Uint32Array(c.getImageData(0, 0, 48, 48).data.buffer);
      }
      for (const id of rows) {
        nav.href = "/atlas/" + id + "/";
        nav.click();
        const start = performance.now();
        let canvas;
        do {
          await window.frame();
          canvas = document.querySelector(
            'main[data-book="' + id + '"] section[data-scene="0"] canvas[data-ready]',
          );
          if (performance.now() - start > 12000) throw Error("Mount timed out for " + id);
        } while (!canvas);
        const first = pixels(canvas);
        let changed = false;
        for (let k = 0; k < 5 && !changed; k++) {
          await window.frame();
          const next = pixels(canvas);
          changed = next.some((n, j) => n !== first[j]);
        }
        const overflow = document.documentElement.scrollWidth - innerWidth;
        const active = window.pending();
        if (changed) moving++;
        maxFrames = Math.max(maxFrames, active);
        if (!changed || overflow || active > 1) failures.push({ id, changed, overflow, active });
      }
      nav.href = "/atlas/";
      nav.click();
      for (let i = 0; i < 300 && !document.querySelector(".covers"); i++) await window.frame();
      for (let i = 0; i < 4; i++) await window.frame();
      return { count: rows.length, moving, maxFrames, afterUnmount: window.pending(), failures };
    },
    ids.filter((_, i) => i % shards === part),
  );
  await p.close();
  console.log(
    width,
    part,
    records.count,
    records.moving,
    records.maxFrames,
    records.afterUnmount,
    records.failures.length,
  );
  return records;
}
try {
  const views = await Promise.all(
    [
      [390, 844],
      [768, 1024],
      [1440, 900],
    ].map(async ([width, height]) => {
      const rows = await Promise.all(
        Array.from({ length: shards }, (_, i) => run(width, height, i)),
      );
      return {
        width,
        height,
        checked: rows.reduce((s, r) => s + r.count, 0),
        moving: rows.reduce((s, r) => s + r.moving, 0),
        maxFrames: Math.max(...rows.map((r) => r.maxFrames)),
        afterUnmount: rows.reduce((s, r) => s + r.afterUnmount, 0),
        failures: rows.flatMap((r) => r.failures),
      };
    }),
  );
  const report = {
    browser: browser.version(),
    method:
      "Client navigation to every edition in normal motion mode. Compare 48px square samples of each live cover canvas between animation frames. Track outstanding frame requests through navigation and after unmount.",
    views,
    errors,
  };
  fs.writeFileSync("evidence/live.json", JSON.stringify(report, null, 2) + "\n");
  assert.equal(errors.length, 0);
  for (const v of views) {
    assert.equal(v.checked, 4000);
    assert.equal(v.moving, 4000);
    assert.equal(v.failures.length + v.afterUnmount, 0);
  }
} finally {
  await browser.close();
}
