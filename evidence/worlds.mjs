import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const base = "http://127.0.0.1:4480";
const sizes = [
  [390, 844],
  [768, 1024],
  [1440, 900],
];
const errors = [];
function observe(p) {
  p.setDefaultTimeout(6500);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
}
const sheet = await browser.newPage();
await sheet.goto(base + "/atlas/");
await sheet.waitForSelector(".covers canvas[data-ready]");
const paths = await sheet.locator(".covers a").evaluateAll((links) => links.map((a) => a.pathname));
assert.equal(paths.length, 20);
await sheet.goto("about:blank");
await sheet.evaluate(() => {
  window.grid = document.createElement("canvas");
  grid.width = 1800;
  grid.height = 1800;
});
async function tile(p, x, y, w, h) {
  const data = await p.screenshot({ type: "jpeg", quality: 80 });
  await sheet.evaluate(
    async ({ src, x, y, w, h }) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      window.grid.getContext("2d").drawImage(img, x, y, w, h);
    },
    { src: "data:image/jpeg;base64," + data.toString("base64"), x, y, w, h },
  );
}
async function run([width, height]) {
  const p = await browser.newPage({
    viewport: { width, height },
    reducedMotion: "reduce",
    hasTouch: width < 950,
  });
  observe(p);
  await p.addInitScript(() => {
    window.shifts = 0;
    new PerformanceObserver((list) => {
      for (const v of list.getEntries()) if (!v.hadRecentInput) window.shifts += v.value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  let chapters = 0,
    downloads = 0,
    cls = 0;
  for (const [n, path] of paths.entries()) {
    await p.goto(base + path);
    await p.waitForSelector("section:not([inert]) canvas[data-ready]");
    await p.evaluate(() => document.fonts.ready);
    if (width === 1440) await tile(p, (n % 5) * 360, Math.floor(n / 5) * 225, 360, 225);
    if (width === 390) await tile(p, (n % 10) * 180, 900 + Math.floor(n / 10) * 450, 180, 390);
    const jump = async (i) => {
      await p.locator("nav select").selectOption(String(i));
      await p.waitForSelector('[data-scene="' + i + '"]:not([inert]) canvas[data-ready]');
    };
    const scene = p.locator("section:not([inert])");
    for (let i = 0; i < 12; i++) {
      if (i) await jump(i);
      chapters++;
      if (i === 3) await scene.locator(".primary").click();
      if (i === 5) await scene.locator(".choices button").last().click();
      if (i === 6) await scene.locator(".choices button").last().click();
      if (i === 7) await scene.locator("input").press("End");
      if (i === 8) await scene.locator("input").fill("Proof " + width);
      if (i === 9) assert.equal(await scene.locator(".notes>div").count(), 3);
      if (i === 10) {
        assert.match(await scene.innerText(), /Proof/);
        await scene.locator(".remix").click();
        const [file] = await Promise.all([
          p.waitForEvent("download"),
          scene.locator(".primary").click(),
        ]);
        const png = fs.readFileSync(await file.path());
        assert.equal(png.readUInt32BE(16), 1440);
        assert.equal(png.readUInt32BE(20), 1920);
        downloads++;
      }
      const issues = await scene.evaluate((el) => {
        const copy = el.querySelector(".copy").getBoundingClientRect();
        const box = el.getBoundingClientRect();
        return [
          document.documentElement.scrollWidth - innerWidth,
          copy.top < box.top - 1 || copy.bottom > box.bottom + 1,
          window.shifts,
        ];
      });
      assert.deepEqual(
        issues.slice(0, 2),
        [0, false],
        path + " " + i + " " + JSON.stringify(issues),
      );
      cls = Math.max(cls, issues[2]);
    }
    await p.getByRole("button", { name: "Back to start" }).click();
    await p.waitForSelector('[data-frame="0"]');
  }
  await p.goto(base + "/motion/composer/");
  await p.waitForSelector("canvas[data-ready]");
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
  const num = p.getByLabel("Motion number");
  await num.fill("224000");
  await num.press("Tab");
  await p.waitForURL(/id=224000/);
  await p.getByRole("button", { name: "Next", exact: true }).click();
  await p.waitForURL(/id=1&/);
  await p.getByPlaceholder("Form").fill("MOTION");
  await p.locator("aside select").nth(1).selectOption("4");
  await p.waitForURL(/id=2241&word=MOTION/);
  await p.getByText("☆ Pin").click();
  await p.reload();
  await p.getByText("★ Pinned").waitFor();
  assert.equal(await p.getByPlaceholder("Form").inputValue(), "MOTION");
  await p.goto(base + "/atlas/");
  await p.waitForSelector("canvas[data-ready]");
  await p.getByLabel("Search editions").fill("tide line");
  await p.getByLabel("Format", { exact: true }).selectOption("Film studio");
  await p.waitForFunction(() => document.querySelectorAll(".covers a").length === 1);
  assert.equal(await p.locator(".covers a").getAttribute("href"), "/atlas/tide-line-film-studio/");
  await p.locator(".covers a").click();
  await p.waitForSelector("section canvas[data-ready]");
  await p.goBack();
  await p.waitForFunction(() => document.querySelectorAll(".covers a").length === 1);
  await p.close();
  return { width, height, sites: paths.length, chapters, downloads, cls };
}
async function scroll() {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  observe(p);
  await p.goto(base + paths[0]);
  await p.waitForSelector("canvas[data-ready]");
  const start = Date.now();
  await p.mouse.wheel(0, 160);
  await p.waitForSelector("section:nth-of-type(2) canvas[data-ready]");
  const middle = await p.locator("section:first-of-type canvas").evaluate((el) => el.toDataURL());
  await p.waitForTimeout(360);
  const changed = await p.locator("section:first-of-type canvas").evaluate((el) => el.toDataURL());
  assert.notEqual(middle === changed, true);
  await p.waitForFunction(
    () =>
      document.querySelector("main").dataset.frame === "1" &&
      document.querySelectorAll("canvas").length === 1,
  );
  const down = Date.now() - start;
  await p.mouse.wheel(0, -160);
  await p.waitForFunction(
    () =>
      document.querySelector("main").dataset.frame === "0" &&
      document.querySelectorAll("canvas").length === 1,
  );
  const up = Date.now() - start - down;
  await p.close();
  return { down, up };
}
try {
  const samples = await Promise.all(sizes.map(run));
  const wheelMs = await scroll();
  const report = { browser: browser.version(), paths, samples, wheelMs, errors };
  console.log(JSON.stringify({ samples, wheelMs, errors: errors.slice(0, 5) }));
  assert.equal(errors.length, 0);
  for (const item of samples) assert.ok(item.cls <= 0.05);
  fs.writeFileSync("evidence/worlds.json", JSON.stringify(report, null, 2) + "\n");
  fs.writeFileSync(
    "evidence/worlds.jpg",
    Buffer.from(
      await sheet.evaluate(() => window.grid.toDataURL("image/jpeg", 0.9).split(",")[1]),
      "base64",
    ),
  );
} finally {
  await browser.close();
}
