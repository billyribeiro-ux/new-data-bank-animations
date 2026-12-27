import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
import { sites, featured, group, address, root, save } from "./dispatch-common.mjs";
const browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({
  viewport: { width: 1400, height: 850 },
  reducedMotion: "reduce",
  hasTouch: true,
});
const errors = [],
  trials = [],
  intervals = [];
context.on("weberror", (e) => errors.push(e.error().message));
context.on("response", (r) => {
  if (r.status() >= 400) errors.push([r.url(), r.status()]);
});
const p = await context.newPage();
p.setDefaultTimeout(8000);
const go = async (s, i = -1) => {
  await p.goto(root + address(s, i));
  await p.locator('.book[data-ready="true"]').waitFor();
  await p.evaluate(() => document.fonts.ready);
};
const part = async (i) =>
  p.locator('.book[data-moving="false"][data-part="' + (i + 1) + '"]').waitFor();
const snap = async (name) => {
  await p.evaluate(async () => Promise.all([...document.images].map((e) => e.decode())));
  await p.screenshot({ path: "evidence/dispatch-" + name + ".jpg", quality: 89 });
};
const choose = async (s, type) => {
  const i = s.chapters.findIndex((ch) => ch.type === type);
  assert(i >= 0, type);
  await p.locator(".ticks button").nth(i).click();
  await part(i);
};
try {
  await p.goto(root + "/dispatch/");
  await p.waitForSelector(".grid article");
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: "evidence/dispatch-index.jpg", quality: 89 });
  await p.getByLabel("Field", { exact: true }).selectOption({ label: "Architecture" });
  await p.getByLabel("Format", { exact: true }).selectOption({ label: "Print shop" });
  await p.getByLabel("Section", { exact: true }).selectOption({ label: "Basket" });
  assert.equal(await p.locator(".grid article").count(), 10);
  await p.getByRole("searchbox").fill("Atrium");
  const tile = p.locator(".grid article");
  assert.equal(await tile.count(), 1);
  assert.equal(await tile.locator(".tile").getAttribute("href"), address(sites[61], 21));
  await tile.locator("button").click();
  await p.getByLabel("Save Basket", { exact: true }).click();
  await p.getByText("Close ×").click();
  await p.reload();
  await p.getByText("Saved · 1").click();
  const saved = p.waitForEvent("download");
  await p.getByText("Download links").click();
  const list = JSON.parse(fs.readFileSync(await (await saved).path()));
  assert.deepEqual(list, [
    { title: "Atrium Objects / Basket", url: root + address(sites[61], 21) },
  ]);
  for (const id of featured) {
    const s = sites[id];
    await go(s);
    await snap("cover-" + s.m);
    await p.locator("header .star").click();
    await p.locator(".cover .pill").click();
    await part(s.action);
    const rack = ["rack", "rack", "rooms", "view", "rack", "lineup"][s.m];
    await choose(s, rack);
    await p.locator(".options button").nth(1).click();
    assert.equal(await p.locator(".options button").nth(1).getAttribute("aria-pressed"), "true");
    if (s.m === 0) {
      await choose(s, "pen");
      await p.locator("textarea").fill("Read against the tide");
      await choose(s, "list");
      assert((await p.locator(".screen").innerText()).includes(group(s)[1].title));
    } else if (s.m === 1) {
      for (const key of ["frame", "stock", "size"]) {
        await choose(s, key);
        await p.locator(".option").nth(2).click();
      }
      await choose(s, "quantity");
      await p.getByLabel("Increase").click();
    } else if (s.m === 2) {
      await choose(s, "date");
      await p.locator('input[type="date"]').fill("2027-05-18");
      await choose(s, "nights");
      await p.getByLabel("Increase").click();
    } else if (s.m === 3) {
      await p.locator(".options button").nth(2).click();
      await choose(s, "order");
      await p
        .getByRole("button", { name: /Move up/ })
        .last()
        .click();
      await choose(s, "timer");
      await p.getByLabel("Increase").click();
    } else if (s.m === 4) {
      await choose(s, "test");
      await p
        .locator(".row button")
        .nth((s.m + s.j) % 3)
        .click();
      assert.match(await p.locator(".test").innerText(), /Correct/);
      await choose(s, "drill");
      await p.locator("textarea").fill("Sketch in three values");
    } else {
      await choose(s, "pass");
      await p.locator(".option").nth(2).click();
      await choose(s, "party");
      await p.getByLabel("Increase").click();
    }
    await choose(s, "pair");
    await p.getByLabel("Reveal").fill("75");
    assert.match(await p.locator(".compare figure").last().getAttribute("style"), /25%/);
    await choose(s, "wall");
    await p.locator(".wall button").nth(6).click();
    await p.locator(".screen .pill").click();
    await part(s.chapters.findIndex((c) => c.type === "lens"));
    await p.getByLabel("Zoom").fill("67");
    await choose(s, "poster");
    await p.getByLabel("Shape").fill("25");
    await choose(s, "note");
    await p.locator("textarea").fill("Check " + s.slug);
    await p.locator(".jump").click();
    await p.locator('.book[data-ready="true"][data-solo="true"]').waitFor();
    assert.equal(await p.locator("textarea").inputValue(), "Check " + s.slug);
    await p.locator(".jump").click();
    await part(s.chapters.findIndex((c) => c.type === "note"));
    await choose(s, "export");
    const event = p.waitForEvent("download");
    await p.locator(".screen .pill").click();
    const text = fs.readFileSync(await (await event).path(), "utf8");
    assert(
      text.includes("★ Welcome") &&
        text.includes("Check " + s.slug) &&
        text.includes(group(s)[1].title),
    );
    assert(
      text.includes(
        [
          "Read against the tide",
          "Black ash",
          "2027-05-18",
          "20 minutes per work",
          "Sketch in three values",
          "Supporter",
        ][s.m],
      ),
      text,
    );
    await choose(s, "footer");
    assert.equal(await p.locator("footer a").count(), 3);
    console.log(s.slug, "verified");
    trials.push({ slug: s.slug, download: text });
  }
  await p.emulateMedia({ reducedMotion: "no-preference" });
  for (const id of featured) {
    const site = sites[id];
    await go(site);
    await p.mouse.move(430, 370);
    const start = Date.now();
    await p.mouse.wheel(0, 410);
    await p.locator('.book[data-moving="true"]').waitFor();
    await p.waitForTimeout(950);
    assert.equal(await p.locator(".sheet").count(), 2);
    await part(1);
    const elapsed = Date.now() - start;
    assert(elapsed >= 2100 && elapsed < 5100);
    intervals.push(elapsed);
  }
  await p.keyboard.press("ArrowLeft");
  await part(0);
  await p.setViewportSize({ width: 360, height: 780 });
  await go(sites[0]);
  await snap("mobile");
  const cdp = await context.newCDPSession(p);
  for (const [type, y] of [
    ["touchStart", 600],
    ["touchMove", 390],
    ["touchMove", 180],
    ["touchEnd", 0],
  ])
    await cdp.send("Input.dispatchTouchEvent", { type, touchPoints: y ? [{ x: 180, y }] : [] });
  await part(1);
  await p.locator("header button").first().click();
  await p.locator(".menu button").last().click();
  await part(23);
  assert.deepEqual(errors, []);
  save("browser", {
    method:
      "Production Chrome. Filter the index and download a saved standalone link. Complete six different activities, check saved state across solo and full pages, check plan contents, use both directions, a touch swipe, the mobile menu and the footer. Intervals in ms include the browser automation overhead.",
    trials,
    intervals,
    links: list,
    errors,
  });
  console.log(intervals);
} finally {
  await browser.close();
}
