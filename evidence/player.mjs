import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const base = "http://127.0.0.1:4480/";
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  page.setDefaultTimeout(6500);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (url) => {
          window.copied = url;
        },
      },
    }),
  );
  const button = (name) => page.getByRole("button", { name, exact: true });
  const canvas = page.locator('canvas[data-frame="24"]');
  await page.goto(base + "motion/#orbit-track");
  await canvas.waitFor();
  await button("Pause").click();
  await page.getByLabel("Animation progress").fill("0.45");
  await button("Playback speed").click();
  await button("Favorite").click();
  await button("Adjust").click();
  const copy = "SUN & SEA";
  await page.getByLabel("Sample text").fill(copy);
  await button("Palette 6").click();
  const original = await canvas.evaluate((el) => el.toDataURL());
  await button("Copy link").click();
  const url = await page.evaluate(() => window.copied);
  assert.ok(url.startsWith(base + "motion/#orbit-track?"));
  await page.goto("about:blank");
  await page.goto(url);
  await canvas.waitFor();
  assert.equal(await page.locator(".player span").innerText(), "45%");
  assert.equal(await button("Playback speed").innerText(), "1.5×");
  assert.equal(await button("Favorite").getAttribute("aria-pressed"), "true");
  assert.ok(await button("Play").isVisible());
  assert.ok((await canvas.getAttribute("aria-label")).includes(copy));
  assert.ok(
    (await canvas.evaluate((el) => el.toDataURL())) === original,
    "Reopened frame must be pixel-identical",
  );
  await button("Adjust").click();
  assert.equal(await button("Palette 6").getAttribute("aria-pressed"), "true");
  const [file] = await Promise.all([page.waitForEvent("download"), button("Save PNG ↓").click()]);
  assert.equal(file.suggestedFilename(), "sakae-orbit-track.png");
  assert.equal(await file.failure(), null);
  console.log("Shared frame restored, favorite saved, PNG exported");
  await button("Done").click();
  await page.locator(".mast .catalogue").click();
  const cards = page.locator(".library-grid button");
  assert.equal(await cards.count(), 24);
  const checkGrid = async () => {
    await cards.last().scrollIntoViewIfNeeded();
    await page.waitForFunction(() =>
      Array.from(document.querySelectorAll(".library-grid img")).every(
        (el) => el.complete && el.naturalWidth > 0,
      ),
    );
    const sizes = await cards.evaluateAll(async (els) => {
      await Promise.all(els.map((el) => el.querySelector("img")?.decode()));
      const dialog = els[0].closest("dialog");
      return [
        dialog.scrollWidth - dialog.clientWidth,
        els.every(
          (el) =>
            (el.querySelector("canvas") || el.querySelector("img")?.naturalWidth > 0) &&
            el.getBoundingClientRect().right <= innerWidth + 1,
        ),
      ];
    });
    assert.deepEqual(sizes, [0, true]);
  };
  await checkGrid();
  await button("More →").first().click();
  assert.match(await page.locator(".pager span").first().innerText(), /25–48/);
  await page.getByLabel("Filter techniques").selectOption({ label: "Atlas in motion" });
  await checkGrid();
  await page.fill("input[type=search]", "globe");
  assert.equal(await cards.count(), 8);
  await cards.first().click();
  await page.waitForSelector('canvas[data-frame="976"]');
  await button("Mix").click();
  await page.waitForSelector('canvas[data-frame="2675"]');
  await page.locator(".mast .catalogue").click();
  const techniques = page.getByLabel("Filter techniques");
  await techniques.selectOption({ label: "Same composition" });
  assert.equal(await cards.count(), 24);
  assert.ok((await cards.allTextContents()).every((s) => s.includes("Infinity")));
  await techniques.selectOption({ label: "All techniques" });
  await page.fill("input[type=search]", "OpenType");
  assert.equal(await page.locator(".library-grid button").count(), 8);
  await page.locator(".library-grid button").nth(2).click();
  await page.waitForSelector('canvas[data-frame="34"]');
  await page.locator(".mast a").click();
  await page.locator(".menu").click();
  const select = page.getByLabel("Heading motion");
  const names = await select.locator("option").allTextContents();
  assert.equal(names.length, 17);
  const style = () =>
    page
      .locator("h1")
      .first()
      .evaluate((el) => {
        el.style.setProperty("--distance", ".32");
        el.style.setProperty("--offset", ".32");
        const s = getComputedStyle(el);
        return [s.transform, s.rotate, s.scale, s.textShadow, s.clipPath, s.filter, s.opacity].join(
          "|",
        );
      });
  const samples = new Set();
  for (const name of names) {
    await select.selectOption(name);
    await page.waitForFunction((n) => document.querySelector(".stage").dataset.type === n, name);
    const sample = await style();
    assert.ok(!samples.has(sample), name + " should produce a distinct heading");
    samples.add(sample);
  }
  await page.getByLabel("Reduce motion").check();
  await page.waitForSelector(".stage.quiet");
  const reduced = new Set();
  for (const name of names) {
    await select.selectOption(name);
    await page.waitForFunction((n) => document.querySelector(".stage").dataset.type === n, name);
    reduced.add(await style());
  }
  assert.deepEqual([...reduced], ["none|none|none|none|none|none|1"]);
  assert.deepEqual(errors, []);
  console.log("Index search, all 16 heading treatments and reduced motion passed");
} finally {
  await browser.close();
}
