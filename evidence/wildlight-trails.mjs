import fs from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { cat } from "./wildlight-ledger.mjs";
import { chromium } from "playwright-core";
const { trails, trail, perPath, worlds, link } = cat;
const port = process.argv.includes("--dev") ? 4494 : 4480;
const base = "http://127.0.0.1:" + port + "/wildlight/trail/";
let full = 0,
  singles = 0,
  positions = 0;
const results = [];
for (const s of ["0/", "01/", "1/0/", "1/43/", "7/03/", trails + 1 + "/", "1.1/"])
  assert.equal((await fetch(base + s)).status, 404);
const cli = (...args) =>
  execFileSync(process.execPath, ["evidence/sections.mjs", ...args], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
for (const bad of ["0", "1.2", String(trails * 42 + 1)])
  assert.throws(() => cli("--trail-section", bad));
for (const { r, key, works, labels } of worlds) {
  const digest = createHash("sha256");
  for (const [d, work] of works.entries()) {
    const first = (r * 240 + d) * perPath + 1,
      last = first + perPath - 1;
    const ids = [first, last, first + (((d + 13) * 51197) % perPath)];
    const checks = await Promise.all(
      [0, 0, ...Array.from({ length: 42 }, (_, s) => s + 1)].map(async (s, i) => {
        const n = ids[Math.min(2, i)],
          pick = trail(n);
        const url = base + n + "/" + (s ? s + "/" : "");
        const res = await fetch(url);
        assert.equal(res.status, 200, url);
        const html = await res.text();
        assert(html.includes(work.title + " / T" + n + "</title>"));
        assert(html.includes('data-edition="' + pick.id + '"'));
        assert.equal(html.split("<section ").length - 1, s ? 1 : 42);
        assert(html.includes('src="/wildlight/player.js"'));
        if (s) {
          assert(html.includes('<section id="s' + s + '"><h2>' + labels[s - 1] + "</h2>"));
          singles++;
        } else full++;
        return html;
      }),
    );
    for (const html of checks) digest.update(html + "\n");
    if (d === 0 || d === 239) {
      const n = d ? last : first;
      const rows = cli("--trail", String(n))
        .trim()
        .split("\n")
        .map((x) => JSON.parse(x));
      assert.equal(rows.length, 42);
      for (let i = 0; i < 42; i++)
        assert.equal(rows[i].url, "http://127.0.0.1:4480" + link(r, trail(n).id, i));
      for (const s of [1, 21, 42]) {
        const item = JSON.parse(cli("--trail-section", String((n - 1) * 42 + s)));
        assert.deepEqual(item, rows[s - 1]);
        positions++;
      }
    }
  }
  results.push({ key, sha256: digest.digest("hex") });
  console.log(key, full, singles);
}
const errors = [],
  browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ reducedMotion: "reduce" });
  p.on("pageerror", (e) => errors.push(e.message));
  for (let i = 1; i <= 6; i++) {
    const n = (trails * i) / 6;
    await p.goto(base + n + "/");
    await p.waitForSelector("#s1:visible");
    await p.keyboard.press("ArrowDown");
    await p.waitForSelector("#s2:visible");
    await p.goto(base + n + "/42/");
    await p.waitForSelector("#s42:visible");
    await p.keyboard.press("ArrowUp");
    assert.equal(await p.locator("section").count(), 1);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
assert.equal(full, 2880);
assert.equal(singles, 60480);
fs.writeFileSync(
  "evidence/wildlight-trails.json",
  JSON.stringify(
    {
      method:
        "Request first and last complete saved trail and each separate chapter on a third trail per path. Compare HTTP titles, stored IDs, section counts and headings. Hash the response bodies with LF in request order per collection. Open final trail and isolated scene in Chrome. Check CLI positions at both ends of each collection.",
      port,
      full,
      singles,
      positions,
      errors,
      results,
    },
    null,
    2,
  ) + "\n",
);
