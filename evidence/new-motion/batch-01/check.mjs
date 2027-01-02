import { chromium } from "playwright-core";
import { sites } from "../../../src/lib/proofs/catalogue.ts";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
const base = process.env.BASE || "http://127.0.0.1:4524/proofs/";
const browser = await chromium.launch({ channel: "chrome" });
const errors = [],
  report = [];
const setup = async (width, height) => {
  const page = await browser.newPage({ viewport: { width, height } });
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  page.setDefaultTimeout(8000);
  return page;
};
try {
  const p = await setup(1360, 830);
  await p.goto(base);
  await p.waitForSelector(".desk");
  await p.waitForTimeout(400);
  assert.equal(await p.locator("article").count(), 10);
  await p.locator("textarea").first().fill("Test note");
  await p.locator("select").first().selectOption("Revise");
  await p.reload();
  await p.waitForFunction(() => document.querySelector("textarea").value === "Test note");
  assert.equal(await p.locator("select").first().inputValue(), "Revise");
  const file = p.waitForEvent("download");
  await p.locator("header a").click();
  assert.equal((await file).suggestedFilename(), "review-003-012.txt");
  for (const [slug] of sites) {
    await p.goto(base + slug + "/");
    await p.waitForSelector(".folio");
    await p.waitForFunction(() => document.querySelectorAll(".links>div").length === 20);
    const titles = await p
      .locator("section")
      .evaluateAll((els) => els.map((e) => e.getAttribute("aria-label")));
    assert.equal(new Set(titles).size, 20);
    await p.locator(".folio-index").click();
    await p.locator(".links>div").nth(5).locator("a").first().click();
    await p.waitForTimeout(1500);
    assert.equal(new URL(p.url()).hash, "#s6");
    const pick = async (selector) => {
      await p.locator(selector).first().click();
    };
    const has = async (selector, part) =>
      assert((await p.locator(selector).textContent()).includes(part), slug);
    switch (slug) {
      case "wings":
        await pick("#s3 button:nth-of-type(2)");
        await has("#s3 p", "pointed");
        break;
      case "hour":
        await p.locator("#s2 input").press("ArrowRight");
        await has("#s2 h2", "10");
        assert(
          await p.locator("#s2 canvas").evaluate((e) => !!e.getContext("webgl2") && e.width > 300),
        );
        break;
      case "clay":
        await pick("#s3 button:nth-of-type(2)");
        await has("#s5", "boots");
        break;
      case "measure":
        await p.locator("textarea").fill("One two");
        await has("#s14", "One two");
        break;
      case "weight":
        await p.locator("#s2 input").press("End");
        await has("#s2 p", "clear");
        break;
      case "crossing":
        await pick("#s3 button:nth-of-type(2)");
        await has("#s4 blockquote", "gull");
        break;
      case "moss":
        await pick("#s1 button");
        await p.waitForFunction(() =>
          document.querySelector("#s1 button").innerText.includes("Stop"),
        );
        await pick("#s1 button");
        break;
      case "glass":
        await p.locator("input").first().press("ArrowRight");
        await has("#s2 h2", "1°");
        assert.equal(await p.locator("canvas").evaluate((c) => c.style.opacity), "1");
        break;
      case "quarry":
        await p.locator("input").first().press("ArrowRight");
        await has("#s5 h2", "121");
        break;
      case "errata":
        await pick("#s3 button");
        await has("#s19", "pears");
        break;
    }
    report.push({ slug, titles });
    console.log(slug, "passed");
  }
  if (!process.env.QUICK) {
    let isolated = 0;
    await Promise.all(
      [0, 1, 2].map(async (worker) => {
        const m = await setup(390, 844);
        await m.emulateMedia({ reducedMotion: "reduce" });
        for (let j = worker; j < 200; j += 3) {
          const entry = report[Math.floor(j / 20)],
            n = (j % 20) + 1;
          await m.goto(base + entry.slug + "/?solo=" + n, { waitUntil: "domcontentloaded" });
          await m.waitForSelector(".folio.solo.calm");
          const visible = m.locator("section:visible");
          assert.equal(await visible.count(), 1);
          assert.equal(await visible.getAttribute("aria-label"), entry.titles[n - 1]);
          assert.equal(await m.evaluate(() => document.documentElement.scrollWidth), 390);
          isolated++;
        }
      }),
    );
    console.log("Isolated views:", isolated);
  }
  assert.deepEqual(errors, []);
  if (!process.env.QUICK)
    writeFileSync(
      new URL("./result.json", import.meta.url),
      JSON.stringify(
        { browser: browser.version(), tested: report, isolated: 200, errors },
        null,
        2,
      ) + "\n",
    );
} finally {
  await browser.close();
}
