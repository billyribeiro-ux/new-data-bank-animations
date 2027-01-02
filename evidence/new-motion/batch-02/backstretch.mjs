import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
const browser = await chromium.launch({ channel: "chrome" });
const url = (process.env.BASE || "http://127.0.0.1:4524/atlas50/") + "backstretch/";
const report = { browser: browser.version(), views: [], errors: [] };
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [320, 568],
    [844, 390],
  ]) {
    const p = await browser.newPage({ viewport: { width, height }, hasTouch: width < 900 });
    p.setDefaultTimeout(4000);
    p.on("pageerror", (e) => report.errors.push(String(e)));
    p.on("response", (r) => {
      if (r.status() >= 400) report.errors.push(r.url());
    });
    await p.goto(url);
    await p.waitForSelector("[data-ready]");
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(560);
    if (width === 1440) await p.screenshot({ path: "/private/tmp/backstretch.png" });
    assert.equal(await p.locator("section").count(), 20);
    for (let i = 0; i < 20; i++) {
      await p.locator("header button").click();
      await p.locator("dialog div a:first-child").nth(i).click();
      await p.waitForTimeout(90);
      let outcome = await p.evaluate((i) => {
        const r = (s) => document.querySelector(s).getBoundingClientRect();
        return [
          document
            .querySelector("header button")
            .textContent.includes(String(i + 1).padStart(2, "0") + " /"),
          r(".copy").top >= r("header").bottom,
          r(".copy").bottom <= r(".track").top,
          document.documentElement.scrollWidth <= innerWidth,
          i === 0 || i === 19
            ? document.querySelector(".shot img").naturalWidth > 0
            : document.querySelector(".race").getContext("2d").getImageData(10, 10, 1, 1)
                .data[3] === 255,
          Array.from(document.querySelectorAll("h1,h2,p")).every((el) => {
            const range = document.createRange();
            range.selectNodeContents(el);
            const bounds = range.getBoundingClientRect();
            return bounds.left >= 0 && bounds.right <= innerWidth;
          }),
        ];
      }, i);
      if (!outcome.every(Boolean)) report.errors.push([width, i + 1, outcome]);
    }
    assert.match(await p.locator(".readout").textContent(), /1000\s+m/);
    await p.locator("footer a").first().click();
    await p.waitForFunction(() => scrollY === 0);
    await p.locator(".speed").click();
    assert.equal(await p.locator(".speed").innerText(), "1.5×");
    const play = p.locator(".play");
    if (width < 900) await play.tap();
    else await play.click();
    await p.waitForFunction(() => scrollY > 40);
    if (width < 900) await play.tap();
    else await play.click();
    assert.match(await play.textContent(), /Play/);
    await p.locator("nav button").nth(3).click();
    await p.keyboard.press("ArrowRight");
    await p.waitForFunction(() => location.hash === "#s14");
    await p.reload();
    await p.waitForSelector("[data-ready]");
    await p.waitForFunction(() =>
      document.querySelector("header button").textContent.includes("14 /"),
    );
    if (width === 390) {
      await p.emulateMedia({ reducedMotion: "reduce" });
      for (let i = 1; i <= 20; i++) {
        await p.goto(url + "?solo=" + i);
        await p.waitForSelector("[data-ready] #s" + i);
        assert.equal(await p.locator("section").count(), 1);
        assert.equal(await p.locator(".shot").count(), 1);
      }
      await p.locator(".play").click();
      await p.waitForFunction(() =>
        document.querySelector("header button").textContent.includes("20 /"),
      );
    }
    if (width === 1440) {
      await p.locator("nav button").first().click();
      await p.locator(".speed").click();
      await p.locator(".speed").click();
      await play.click();
      await p.waitForFunction(
        () => document.querySelector(".play").textContent.includes("Replay"),
        null,
        { timeout: 51000 },
      );
      assert.equal(await p.locator("nav [aria-current]").getAttribute("aria-label"), "Cinder oval");
      report.finished = true;
    }
    report.views.push([width, height, 20]);
    console.log(width, report.errors.slice(-3));
    await p.close();
  }
  writeFileSync(
    new URL("backstretch.json", import.meta.url),
    JSON.stringify(report, null, 2) + "\n",
  );
  assert.deepEqual(report.errors, []);
} finally {
  await browser.close();
}
