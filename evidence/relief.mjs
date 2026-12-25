import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome", headless: true });
const sheet = await b.newPage();
await sheet.evaluate(() => {
  window.c = document.createElement("canvas");
  c.width = 1600;
  c.height = 1492;
});
async function tile(page, n, mobile) {
  const src = (await page.screenshot({ type: "jpeg", quality: 85 })).toString("base64");
  await sheet.evaluate(
    async ({ src, n, mobile }) => {
      const image = new Image();
      image.src = "data:image/jpeg;base64," + src;
      await image.decode();
      const w = mobile ? 160 : 320,
        h = mobile ? 346 : 200,
        cols = mobile ? 10 : 5;
      c.getContext("2d").drawImage(
        image,
        (n % cols) * w,
        (mobile ? 800 : 0) + Math.floor(n / cols) * h,
        w,
        h,
      );
    },
    { src, n, mobile },
  );
}
const base = "http://127.0.0.1:4480/relief/";
const ids = fs
  .readdirSync(
    process.argv.includes("--prerendered")
      ? ".svelte-kit/output/prerendered/pages/relief"
      : "build/relief",
  )
  .filter((x) => /^\d{6}-/.test(x))
  .sort();
assert.equal(ids.length, 180000);
const sample = Array.from(
  { length: 30 },
  (_, n) => ids[((n * 73) % 200) * 900 + ((n * 7) % 30) * 30 + n],
);
const errors = [];
function observe(p) {
  p.setDefaultTimeout(14000);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
}
async function run([width, height]) {
  const p = await b.newPage({
    viewport: { width, height },
    reducedMotion: "reduce",
    hasTouch: width < 950,
  });
  observe(p);
  await p.addInitScript(() => {
    window.shifts = 0;
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) if (!e.hadRecentInput) window.shifts += e.value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  await p.goto(base);
  await p.waitForSelector(".bill img");
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
  await p.getByLabel("Search places").fill("Vesper Ice");
  await p.getByLabel("Studio", { exact: true }).selectOption("29");
  await p.getByLabel("Route", { exact: true }).selectOption("29");
  await p.waitForFunction(() => document.querySelectorAll(".bill a").length === 1);
  assert.equal(await p.locator(".bill a").getAttribute("href"), "/relief/" + ids[899] + "/");
  let checks = 0,
    downloads = 0,
    cls = 0;
  for (const [j, id] of sample.entries()) {
    await p.goto(base + id + "/");
    await p.waitForSelector('canvas[data-rendered="WebGL 2"]');
    await p.evaluate(() => document.fonts.ready);
    if (j < 20 && width !== 768) await tile(p, j, width === 390);
    for (let i = 0; i < 13; i++) {
      if (i) await p.locator("nav select").selectOption(String(i));
      const scene = p.locator('section[data-scene="' + i + '"]:not([inert])');
      await scene.waitFor();
      const [extra, vertical, horizontal, shift, error] = await scene.evaluate((el) => {
        const content = el.querySelector(".field");
        return [
          document.documentElement.scrollWidth - innerWidth,
          content.scrollHeight - content.clientHeight,
          content.scrollWidth - content.clientWidth,
          window.shifts,
          document.querySelector("canvas").getContext("webgl2").getError(),
        ];
      });
      assert.ok(
        extra === 0 && vertical <= 1 && horizontal <= 1 && !error,
        id + " " + width + " " + i + " " + [extra, vertical, horizontal, error],
      );
      cls = Math.max(cls, shift);
      checks++;
      if (i === 2) await scene.locator(".choices button").last().click();
      if (i === 5) await scene.locator(".choices button").first().click();
      if (i === 7) await scene.locator(".choices button").last().click();
      if (i === 8) await scene.locator("input").press("End");
      if (i === 9) await scene.locator("textarea").fill("Blue light over the water");
      if (i === 10) {
        assert.equal(await scene.locator(".ledger>div").count(), 4);
        assert.ok((await scene.locator(".ledger>div").nth(2).innerText()).includes("✳"));
      }
      if (i === 11) {
        assert.match(await scene.innerText(), /Blue light over the water/);
        const [file] = await Promise.all([
          p.waitForEvent("download"),
          scene.locator(".solid").click(),
        ]);
        const bytes = fs.readFileSync(await file.path());
        assert.equal(bytes.readUInt32BE(16), 1440);
        assert.equal(bytes.readUInt32BE(20), 2040);
        downloads++;
      }
    }
    await p.getByRole("button", { name: "Restart", exact: true }).click();
    await p.waitForSelector('[data-active="0"]');
  }
  await p.goto(base + "lab/");
  await p.waitForSelector("canvas[data-rendered]");
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
  const number = p.getByLabel("Number", { exact: true });
  await number.fill("10000000");
  await number.press("Tab");
  await p.waitForURL(/motion=10000000/);
  await p.getByRole("button", { name: "Next", exact: true }).click();
  await p.waitForURL(/motion=1&/);
  await p.getByText("Transition", { exact: true }).click();
  await number.fill("10000");
  await number.press("Tab");
  await p.waitForURL(/cut=10000/);
  await p.getByLabel("Scrub").press("Home");
  const [file] = await Promise.all([
    p.waitForEvent("download"),
    p.getByText("Save PNG", { exact: false }).click(),
  ]);
  assert.ok(fs.statSync(await file.path()).size > 5000);
  await p.close();
  return { width, height, checks, downloads, cls };
}
async function normal() {
  const page = await b.newPage({ viewport: { width: 1440, height: 900 } });
  observe(page);
  await page.addInitScript(() => {
    const set = new Set();
    const request = requestAnimationFrame.bind(window),
      cancel = cancelAnimationFrame.bind(window);
    window.requestAnimationFrame = (f) => {
      const id = request((t) => {
        set.delete(id);
        f(t);
      });
      set.add(id);
      return id;
    };
    window.cancelAnimationFrame = (id) => {
      set.delete(id);
      cancel(id);
    };
    window.remaining = () => set.size;
  });
  await page.goto(base + ids[0] + "/");
  await page.waitForSelector("canvas[data-rendered]");
  const pixels = () =>
    page.locator("canvas").evaluate((canvas) => {
      const c = document.createElement("canvas");
      c.width = 96;
      c.height = 60;
      c.getContext("2d").drawImage(canvas, 0, 0, 96, 60);
      return c.toDataURL();
    });
  const a = await pixels();
  await page.waitForTimeout(400);
  assert.notEqual(a === (await pixels()), true);
  const times = [];
  for (const delta of [160, -160]) {
    const start = Date.now();
    await page.mouse.wheel(0, delta);
    await page.waitForFunction(
      (i) =>
        document
          .querySelector('section[data-scene="' + i + '"]')
          .style.getPropertyValue("--offset")
          .trim() === "0",
      delta > 0 ? 1 : 0,
    );
    times.push(Date.now() - start);
  }
  await page.evaluate(() => {
    window.gl = document.querySelector("canvas").getContext("webgl2");
  });
  await page.locator(".wordmark").click();
  await page.waitForSelector(".bill");
  await page.waitForTimeout(300);
  const cleanup = await page.evaluate(() => [window.remaining(), window.gl.isContextLost()]);
  assert.deepEqual(cleanup, [0, true]);
  await page.close();
  return { times, cleanup };
}
try {
  const views = await Promise.all(
    [
      [390, 844],
      [768, 1024],
      [1440, 900],
    ].map(run),
  );
  fs.writeFileSync(
    "evidence/relief.jpg",
    Buffer.from(await sheet.evaluate(() => c.toDataURL("image/jpeg", 0.9).split(",")[1]), "base64"),
  );
  const wheel = await normal();
  console.log(views, wheel, errors.slice(0, 5));
  fs.writeFileSync(
    "evidence/relief.json",
    JSON.stringify({ browser: b.version(), sample, views, wheel, errors }, null, 2) + "\n",
  );
  assert.equal(errors.length, 0);
  for (const v of views) assert.ok(v.cls <= 0.05);
} finally {
  await b.close();
}
