// Run from the repo root with Node and the local preview server running.
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { chapters } from "../../../src/routes/velodrome/edition.ts";

const base = process.env.VELODROME_URL || "http://127.0.0.1:4519/velodrome/";
const browser = await chromium.launch({ channel: "chrome" });
const failures = [];
try {
  const page = await browser.newPage({
    viewport: { width: 1360, height: 830 },
    acceptDownloads: true,
  });
  page.setDefaultTimeout(9000);
  page.on("pageerror", (e) => failures.push(e.message));
  page.on("response", (res) => {
    if (res.status() >= 400) failures.push(res.url());
  });
  async function ready(hash = "") {
    await page.goto(base + hash);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(
      () =>
        document.documentElement.classList.contains("lenis") ||
        !!document.querySelector(".velo.still"),
    );
  }
  async function verify(section) {
    await page.waitForFunction(
      (n) =>
        n === 1
          ? !!document.querySelector(".toolbar.home")
          : document
              .querySelector(".chip")
              ?.textContent.trim()
              .startsWith(String(n).padStart(2, "0")),
      section,
    );
  }
  async function jump(n) {
    await page.locator(".index").click();
    await page
      .locator(".contents > div > a:first-child")
      .nth(n - 1)
      .click();
    await verify(n);
    await page.waitForTimeout(500);
  }
  await ready();
  assert.equal(await page.locator("main section").count(), 20);
  await page.locator(".scroll").click();
  await verify(2);
  await jump(5);
  await page.getByRole("button", { name: "South bend" }).click();
  assert.equal(await page.locator("#course h2").textContent(), "South bend");
  await jump(7);
  await page.locator("#drive input").first().press("ArrowRight");
  await page.waitForFunction(() => document.querySelector("#drive p").textContent.includes("7.00"));
  await jump(13);
  await page.locator(".snaps button").last().click();
  assert.equal((await page.locator(".controls output").textContent()).trim(), "+12 ms");
  await page.locator(".controls button").click();
  await page.waitForFunction(() => +document.querySelector(".controls input").value > 412);
  await page.locator(".controls button").click();
  await jump(16);
  await page.locator(".negatives button").nth(6).click();
  await page.locator("#roll a").click();
  await verify(19);
  const link = page.locator(".ticket-controls a");
  assert.match(
    decodeURIComponent(await link.getAttribute("href")),
    /data:image\/jpeg;base64,.{10000}/,
  );
  const download = page.waitForEvent("download");
  await link.click();
  assert.equal((await download).suggestedFilename(), "velodrome-07.svg");
  await jump(3);
  await jump(1);
  for (const n of [3, 2, 5, 13, 20, 1]) {
    await page.goto(base + "#" + chapters[n - 1][0]);
    await verify(n);
    assert.equal(await page.locator(".poster").evaluate((e) => e.scrollTop), 0);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForSelector(".velo.still");
  await jump(2);
  await jump(3);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (let n = 1; n <= 20; n++) {
    await ready("?solo=" + n);
    await page.waitForSelector(".velo.solo");
    const shown = page.locator("main section:visible");
    assert.equal(await shown.count(), 1);
    assert.equal(await shown.getAttribute("id"), chapters[n - 1][0]);
    const box = await shown.boundingBox();
    assert.equal(box.y, 0);
    assert(box.height > 250);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
  }
  assert.deepEqual(failures, []);
  console.log(
    "Passed desktop controls, navigation, ticket, reduced motion and all 20 isolated views.",
  );
} finally {
  await browser.close();
}
