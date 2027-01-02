import { chromium } from "playwright-core";
import { sites } from "../../../src/lib/atlas50/book.ts";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
const base = process.env.BASE || "http://127.0.0.1:4524/atlas50/";
const browser = await chromium.launch({ channel: "chrome" });
const errors = [],
  results = [];
const capture = process.argv.includes("--cards");
async function worker(index) {
  const p = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  p.setDefaultTimeout(6000);
  p.on("pageerror", (e) => errors.push(String(e)));
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  for (let j = index; j < sites.length; j += 4) {
    const s = sites[j],
      url = base + s.slug + "/";
    await p.goto(url);
    await p.waitForSelector(
      s.id === 13 ? "[data-ready] .track canvas" : '[data-ready] canvas[width="720"]',
    );
    await p.evaluate(() => document.fonts.ready);
    if (capture) {
      await p.waitForTimeout(230);
      await p.screenshot({ path: "/private/tmp/atlas" + s.id + ".png" });
      continue;
    }
    assert.equal(await p.locator("section").count(), 20);
    await p.evaluate(() => window.scrollTo(0, innerHeight * 1.75));
    await p.waitForTimeout(180);
    assert.ok(
      await p.evaluate(() => {
        const el = document.elementFromPoint(innerWidth * 0.5, innerHeight * 0.55);
        return !!el.closest(".stage");
      }),
      s.name + " transition",
    );
    await p.getByRole("button", { name: /Index/ }).click();
    assert.equal(await p.locator("dialog a").count(), 40);
    await p.locator("dialog a").nth(6).click();
    if (s.id === 13) {
      await p.waitForSelector("#s4");
      assert.match(await p.locator(".caption h2").textContent(), /First exchange/);
      await p.locator(".play").click();
      await p.waitForFunction(() => scrollY > innerHeight * 2.04);
      await p.locator(".play").click();
    } else {
      await p.waitForFunction(() => document.querySelector("#s4 canvas").width === 720);
      const input = p.locator("#s4 input");
      await input.focus();
      await input.press("End");
      await p.waitForTimeout(175);
      const snapshot = () => p.locator("#s4 canvas").evaluate((c) => c.toDataURL());
      const one = await snapshot();
      await input.press("Home");
      await p.waitForTimeout(175);
      assert.notEqual((await snapshot()) === one, true, s.name);
    }
    await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await p.waitForTimeout(100);
    assert.ok(
      await p.evaluate(
        () => !!document.elementFromPoint(innerWidth * 0.5, innerHeight * 0.92).closest("footer"),
      ),
      s.name + " footer",
    );
    results.push({ id: s.id, name: s.name, desktop: true, solo: [] });
  }
  if (capture) return;
  await p.setViewportSize({ width: 390, height: 844 });
  await p.emulateMedia({ reducedMotion: "reduce" });
  for (let j = index; j < sites.length; j += 4) {
    const s = sites[j],
      url = base + s.slug + "/",
      result = results.find((z) => z.id === s.id);
    for (let n = 1; n <= 20; n++) {
      await p.goto(url + "?solo=" + n, { waitUntil: "domcontentloaded" });
      await p.waitForSelector(
        s.id === 13 ? "[data-ready] #s" + n : "[data-ready] #s" + n + ' canvas[width="720"]',
      );
      assert.equal(await p.locator("section").count(), 1);
      const issue = await p.evaluate(async () => {
        await document.fonts.ready;
        let el = document.querySelector(".copy"),
          r = el.getBoundingClientRect(),
          a = document.querySelector(".track canvas,section canvas").getBoundingClientRect();
        if (document.querySelector(".relay")) return r.bottom > a.top || r.top < 0;
        return (
          r.bottom > innerHeight + 1 || r.top < a.bottom - 2 || el.scrollWidth > el.clientWidth + 8
        );
      });
      if (issue) errors.push(s.slug + " layout " + n);
      result.solo.push(await p.locator("section").getAttribute("aria-label"));
    }
    console.log(s.id);
  }
}
try {
  await Promise.all([0, 1, 2, 3].map(worker));
  if (!capture) {
    const p = await browser.newPage();
    await p.goto(base);
    await p.waitForLoadState("networkidle");
    assert.equal(await p.locator("article").count(), 50);
    await p.locator("textarea").first().fill("test");
    await p.reload();
    await p.waitForLoadState("networkidle");
    assert.equal(await p.locator("textarea").first().inputValue(), "test");
    const download = p.waitForEvent("download");
    await p.getByText("Export feedback", { exact: false }).click();
    await download;
    writeFileSync(
      new URL("recheck.json", import.meta.url),
      JSON.stringify(
        { browser: browser.version(), results: results.sort((a, b) => a.id - b.id), errors },
        null,
        2,
      ) + "\n",
    );
  }
  console.log(errors.length, errors.slice(0, 20));
  assert.equal(errors.length, 0);
} finally {
  await browser.close();
}
