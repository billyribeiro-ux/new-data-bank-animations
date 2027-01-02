import { chromium } from "playwright-core";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
const out = (name) => fileURLToPath(new URL(name, import.meta.url));
const url = process.env.BASE || "http://127.0.0.1:4519/broadsheet/";
const browser = await chromium.launch({ channel: "chrome" });
const report = { url, browser: browser.version(), viewports: [], solo: [], errors: [] };
const shot = async (p, name) => {
  await p.waitForTimeout(100);
  await p.screenshot({ type: "jpeg", quality: 86, path: out(name + ".jpg") });
};
const open = async (p, suffix = "") => {
  await p.goto(url + suffix);
  await p.waitForSelector(".broadsheet[data-ready]");
  await p.evaluate(() => document.fonts.ready);
  assert.equal(await p.locator("vite-error-overlay").count(), 0);
};
const watch = (p) => {
  p.setDefaultTimeout(6000);
  p.on("pageerror", (e) => report.errors.push(String(e)));
  p.on("response", (r) => {
    if (r.status() >= 400) report.errors.push(r.url());
  });
  p.on("console", (e) => {
    if (e.type() === "error") report.errors.push(e.text());
  });
};
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(p);
  await open(p);
  const pos = async (n) => {
    await p.locator("#s" + n).evaluate((el) => el.scrollIntoView());
    await p.waitForTimeout(100);
  };
  await shot(p, "cover");
  await p.evaluate(() => scrollTo(0, document.querySelector("#s1").offsetHeight * 0.59));
  await shot(p, "deal");
  for (const [n, name] of [
    [2, "rack"],
    [5, "type"],
    [7, "plate"],
    [11, "press"],
    [12, "street"],
  ]) {
    await pos(n);
    await shot(p, name);
  }
  await p.keyboard.press("Home");
  await p.waitForFunction(() => scrollY === 0);
  await p.mouse.wheel(0, 300);
  await p.waitForFunction(() => scrollY > 200);
  await p.mouse.wheel(0, -380);
  await p.waitForFunction(() => scrollY === 0);
  report.timing = await p.evaluate(async () => {
    const times = [];
    const length = document.querySelector("#s1").offsetHeight;
    for (let i = 0; i <= 100; i++) {
      scrollTo(0, length * (1 - Math.abs(50 - i) / 50));
      times.push(await new Promise((resolve) => requestAnimationFrame(resolve)));
    }
    const deltas = times
      .slice(1)
      .map((x, i) => x - times[i])
      .sort((a, b) => a - b);
    return {
      sampleCount: deltas.length,
      p95ms: +deltas[94].toFixed(2),
      maxms: +deltas[99].toFixed(2),
    };
  });
  await p.locator(".start a").click();
  await p.waitForFunction(() => location.hash === "#s2");
  await p.locator(".gig").nth(1).click();
  await p.waitForFunction(() => location.hash === "#s3");
  const first = p.locator(".names input").first();
  const checkName = async (name) => {
    assert.equal(await first.inputValue(), name);
    assert.ok(
      (await p.locator(".final svg.bill").getAttribute("aria-label")).startsWith(name + " "),
    );
    assert.ok((await p.locator(".final svg.bill").textContent()).includes(name.toUpperCase()));
  };
  await checkName("Sub");
  await first.fill("Midnight");
  await checkName("Midnight");
  await p.reload();
  await p.waitForSelector(".broadsheet[data-ready]");
  await checkName("Midnight");
  await first.fill("Cloud");
  await checkName("Cloud");
  await p.locator("#s4 input").first().fill("Pitch Hall");
  assert.ok((await p.locator(".final svg.bill").textContent()).includes("PITCH HALL"));
  report.liveAfterReload = true;
  await p.locator("#s5 input").first().press("ArrowLeft");
  assert.equal(await p.locator("#s5 input").first().inputValue(), "108");
  await p.locator("#s6 .under").click();
  assert.equal(await p.locator("#s6 input").inputValue(), "50");
  await p.locator("#s7 button").first().click();
  await p.locator("#s8 button").nth(5).click();
  await p.locator("#s9 button").nth(1).click();
  await p.locator("#s10 button").click();
  assert.equal(await p.locator("#s10 input").inputValue(), "0");
  await p.locator("#s11 button").click();
  assert.equal(await p.locator(".direct").inputValue(), "100");
  await p.locator(".direct").press("Home");
  assert.equal(await p.locator("#s11 input").first().inputValue(), "0");
  await p.locator("#s12 button").nth(1).click();
  await p.locator("#s13 .solid").click();
  await first.fill("Printed");
  await p.locator("#s13 button.under").click();
  await checkName("Cloud");
  await p.locator(".index").click();
  await p.locator(".item a:first-child").nth(14).click();
  await p.waitForFunction(() => location.hash === "#s15");
  const download = p.waitForEvent("download");
  await p.locator(".print .solid").click();
  const file = readFileSync(await (await download).path());
  report.png = [file.readUInt32BE(16), file.readUInt32BE(20)];
  assert.deepEqual(report.png, [2400, 3360]);
  const pdf = (await p.pdf({ preferCSSPageSize: true })).toString("latin1");
  report.pdfPages = (pdf.match(/\/Type \/Page\b/g) || []).length;
  assert.equal(report.pdfPages, 1);
  assert.ok(pdf.includes("/MediaBox [0 0 720 1008]"));
  await p.goBack();
  await p.waitForFunction(() => location.hash === "#s3");
  await p.goForward();
  await p.waitForFunction(() => location.hash === "#s15");
  report.history = true;
  for (const [width, height] of [
    [1920, 1080],
    [1440, 900],
    [1280, 800],
    [1024, 768],
    [768, 1024],
    [430, 932],
    [390, 844],
    [375, 812],
    [320, 568],
    [844, 390],
  ]) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(50);
    const info = await p.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - innerWidth,
      sections: document.querySelectorAll("section").length,
      controls: Array.from(document.querySelectorAll("input, button, h2"))
        .filter((el) => {
          const r = el.getBoundingClientRect();
          return r.left < -1 || r.right > innerWidth + 1;
        })
        .map((el) => el.textContent.slice(0, 18)),
    }));
    report.viewports.push({ width, height, ...info });
    assert.equal(info.sections, 16);
    assert.equal(info.overflow, 0);
  }
  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  watch(mobile);
  await open(mobile);
  await shot(mobile, "phone");
  await mobile.locator(".peek").tap();
  await mobile.waitForSelector("dialog.preview[open]");
  await mobile.keyboard.press("Escape");
  await mobile.locator(".index").tap();
  await mobile.locator(".item a:first-child").nth(10).tap();
  await mobile.waitForFunction(() => location.hash === "#s11");
  await shot(mobile, "phone-press");
  await mobile.locator(".press .solid").tap();
  assert.equal(await mobile.locator(".direct").inputValue(), "100");
  await mobile.emulateMedia({ reducedMotion: "reduce" });
  await mobile.waitForFunction(
    () => getComputedStyle(document.querySelector(".blade")).transitionDuration === "0s",
  );
  for (let i = 1; i <= 16; i++) {
    await open(mobile, "?solo=" + i);
    assert.equal(await mobile.locator("section").count(), 1);
    assert.equal(await mobile.locator("section").getAttribute("id"), "s" + i);
    report.solo.push(i);
  }
  await open(mobile, "#s7");
  await mobile.waitForFunction(
    () => Math.abs(document.querySelector("#s7").getBoundingClientRect().top - 58) < 2,
  );
  report.touchAndReduced = true;
  const blocked = await browser.newPage();
  await blocked.route("**/brass.webp", (r) => r.abort());
  await open(blocked);
  await blocked.waitForSelector("#s7 button[disabled]");
  assert.equal(await blocked.locator(".final image").count(), 0);
  report.plateFallback = true;
  assert.deepEqual(report.errors, []);
  console.log(JSON.stringify(report));
  writeFileSync(out("checks.json"), JSON.stringify(report, null, 2) + "\n");
} finally {
  await browser.close();
}
