import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome", args: ["--enable-unsafe-swiftshader"] });
const results = [],
  errors = [];
async function test(range) {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(6500);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (e) => {
    if (e.type() === "error") errors.push(e.text());
  });
  const active = page.locator(".panel:not([inert])");
  await page.goto("http://127.0.0.1:4480/");
  const links = await page.locator(".posters a").evaluateAll((nodes) => nodes.map((n) => n.href));
  assert.equal(links.length, 200);
  const chapter = async (n) =>
    page.waitForFunction((i) => document.querySelectorAll(".panel")[i]?.inert === false, n);
  for (let i = range; i < range + 8; i++) {
    const slug = new URL(links[i]).pathname;
    try {
      await page.goto(links[i]);
      await page.waitForSelector("main.quiet");
      await chapter(0);
      const selections = [];
      for (let j = 1; j <= 7; j++) {
        await page.locator("header .brand").focus();
        await page.keyboard.press("PageDown");
        await chapter(j);
        if (j === 7) break;
        const choices = active.locator(".tabs button[aria-pressed=false]");
        const slider = active.locator("input[type=range]"),
          field = active.locator("input[type=text]");
        if (await choices.count()) {
          const choice = choices.last();
          await choice.click();
          assert.equal((await active.locator("button[aria-pressed=true]").count()) === 1, true);
          const picked = await active.locator("button[aria-pressed=true]").innerText();
          selections.push(
            picked
              .replace(/^0\d\s*/, "")
              .replace("●", "")
              .trim(),
          );
        }
        if (await field.count()) {
          await field.fill("EMBER");
          selections.push("EMBER");
        }
        if (await slider.count()) {
          const value = await slider.inputValue();
          await slider.press("ArrowRight");
          assert.notEqual(value, await slider.inputValue());
          if (j === 5) await active.locator(".pad").click();
        }
        if (await active.getByRole("button", { name: "Start", exact: true }).count()) {
          await active.getByRole("button", { name: "Start", exact: true }).click();
          await page.waitForTimeout(180);
          await active.getByRole("button", { name: "Pause", exact: true }).click();
        }
      }
      const [d] = await Promise.all([
        page.waitForEvent("download"),
        active.locator("button.action").click(),
      ]);
      const file = fs.readFileSync(await d.path());
      assert.ok(file.length > 25);
      if (i >= 16 && i < 24) {
        assert.equal(file.toString("ascii", 1, 4), "PNG");
        assert.equal(file.readUInt32BE(16), 960);
        assert.equal(file.readUInt32BE(20), 960);
        assert.ok(file.length > 8000);
      } else {
        for (const s of selections) assert.ok(file.toString().includes(s), "Missing " + s);
      }
      await page.keyboard.press("End");
      await chapter(8);
      const footer = activeLinks();
      assert.equal(await footer.count(), 8);
      await footer.first().click();
      await chapter(0);
      results.push({ slug, filename: d.suggestedFilename(), bytes: file.length });
      console.log("ok", slug, file.length);
    } catch (e) {
      errors.push([slug, e.message.slice(0, 330)]);
      console.log(errors.at(-1));
    }
  }
  function activeLinks() {
    return active.locator("[role=contentinfo] button");
  }
  await page.close();
}
try {
  await Promise.all([test(8), test(16), test(24)]);
} finally {
  await browser.close();
}
fs.writeFileSync("evidence/workflows.json", JSON.stringify({ results, errors }, null, 2) + "\n");
assert.equal(errors.length, 0);
assert.equal(results.length, 24);
