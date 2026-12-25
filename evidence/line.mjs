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
const dev = process.argv.includes("--dev");
const base = dev ? "http://127.0.0.1:4494" : "http://127.0.0.1:4480";
const errors = [],
  views = [],
  proofs = [];
function observe(p) {
  p.setDefaultTimeout(9000);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error" || m.text().includes("hydration_"))
      errors.push(m.text().slice(0, 180));
  });
}
async function run(width, height) {
  const p = await b.newPage({ viewport: { width, height }, reducedMotion: "reduce" });
  observe(p);
  await p.goto(base + "/line/");
  await p.waitForSelector('.depot[data-ready="true"]');
  await p.getByLabel("Search", { exact: true }).fill("Orion");
  for (const [label, value] of [
    ["Route", 19],
    ["Train", 19],
    ["Sky", 19],
    ["Guide", 35],
    ["Open", 17],
  ])
    await p.getByLabel(label, { exact: true }).selectOption(String(value));
  assert.equal(
    await p.locator(".grid a").first().getAttribute("href"),
    "/line/orion/?route=19&train=19&sky=19&guide=35&section=18",
  );
  await p.getByText("Reset", { exact: true }).click();
  await p.waitForFunction(() => document.querySelectorAll(".grid a").length === 240);
  const urls = await p.locator(".grid a").evaluateAll((a) => a.map((x) => x.getAttribute("href")));
  let checks = 0,
    downloads = 0;
  const examples = [];
  for (let n = 0; n < (dev ? 3 : 36); n++) {
    const href =
      urls[n].split("?")[0] +
      "?route=" +
      ((n * 7) % 20) +
      "&train=" +
      ((n * 13) % 20) +
      "&sky=" +
      ((n * 9) % 20) +
      "&guide=" +
      n;
    await p.goto(base + href);
    await p.waitForFunction(() => document.querySelector("canvas").width > 300);
    await p.evaluate(() => document.fonts.ready);
    if (!dev && n < 20 && width !== 768) await tile(p, n, width === 390);
    if (!dev && width === 1440) proofs.push({ href, title: await p.title() });
    for (let j = 0; j < 18; j++) {
      if (j) await p.locator("nav select").selectOption(String(j));
      const el = p.locator("section[data-scene='" + j + "']:not([inert])");
      await el.waitFor();
      const overflow = await el.evaluate((e) => {
        const a = [...e.querySelector(".detail").children]
          .filter((c) => c.getClientRects().length)
          .map((c) => c.getBoundingClientRect());
        const top = document.querySelector(".conductor").getBoundingClientRect().bottom;
        const bottom = document.querySelector("nav").getBoundingClientRect().top;
        return Math.max(
          document.documentElement.scrollWidth - innerWidth,
          ...a.flatMap((r) => [r.right - innerWidth, -r.left, top - r.top, r.bottom - bottom]),
        );
      });
      if (overflow > 1 && examples.length < 8) examples.push({ href, j, width, height, overflow });
      checks++;
      if (j === 4) await el.getByText("Right window").click();
      if (j === 10) await el.locator("button").last().click();
      if (j === 11) await el.locator("input").press("End");
      if (j === 12) await el.getByLabel("Add passenger").click();
      if (j === 13) await el.locator("input").fill("Meet me at the last station");
      if (j === 15 || j === 16) {
        const [file] = await Promise.all([
          p.waitForEvent("download"),
          el.locator("button").click(),
        ]);
        const data = fs.readFileSync(await file.path());
        if (j === 15) {
          const t = JSON.parse(data.toString());
          assert.equal(t.note, "Meet me at the last station");
          assert.equal(t.party, 2);
          assert.equal(t.change, 60);
          assert.equal(t.seat, "Right window");
          assert.equal(t.favourite, t.stops[3].station);
        } else {
          assert.equal(data.readUInt32BE(16), 1500);
          assert.equal(data.readUInt32BE(20), 2000);
        }
        downloads++;
      }
    }
  }
  console.log(width, checks, downloads, examples);
  views.push({ width, height, checks, downloads, examples });
  await p.close();
}
async function movement(touch) {
  const p = await b.newPage({
    viewport: touch ? { width: 390, height: 844 } : { width: 1280, height: 800 },
    hasTouch: touch,
    isMobile: touch,
  });
  observe(p);
  await p.goto(base + "/line/veyra/");
  await p.waitForFunction(() => document.querySelector("canvas")?.width > 300);
  const client = await p.context().newCDPSession(p);
  const elapsed = [];
  for (let dir of [1, -1]) {
    const t = Date.now();
    if (touch) {
      for (let j = 0; j <= 10; j++) {
        await client.send("Input.dispatchTouchEvent", {
          type: j ? "touchMove" : "touchStart",
          touchPoints: [{ x: 155, y: 410 + dir * (110 - j * 22) }],
        });
        await p.waitForTimeout(22);
      }
      await p.waitForTimeout(155);
      await client.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
    } else await p.mouse.wheel(0, dir * 160);
    await p.waitForFunction(() => document.querySelectorAll(".night section").length === 2);
    await p.waitForFunction(
      (i) =>
        document.querySelectorAll(".night section").length === 1 &&
        document.querySelector(".night section").dataset.scene === String(i),
      dir > 0 ? 1 : 0,
    );
    elapsed.push(Date.now() - t);
  }
  await p.close();
  return { touch, elapsed };
}

async function lab() {
  const p = await b.newPage({ permissions: ["clipboard-read", "clipboard-write"] });
  observe(p);
  await p.goto(base + "/line/lab/");
  await p.waitForFunction(() => document.querySelector("canvas").width > 300);
  for (let i = 0; i < 13; i++) {
    const select = p.locator("select").nth(i);
    await select.selectOption({ index: (await select.locator("option").count()) - 1 });
  }
  await p.getByText("Copy link", { exact: true }).click();
  await p.getByText("Copied ↗").waitFor();
  const link = await p.evaluate(() => navigator.clipboard.readText());
  assert.ok(link.includes("m=5308415999&c=4607999"));
  await p.goto("about:blank");
  await p.goto(link);
  await p.waitForFunction(
    () =>
      document.querySelectorAll("select").length === 13 &&
      [...document.querySelectorAll("select")].every(
        (s) => s.selectedIndex === s.options.length - 1,
      ),
  );
  await p.close();
  return link;
}
try {
  await Promise.all(
    (dev
      ? [
          [320, 568],
          [390, 844],
          [768, 1024],
          [1440, 900],
          [844, 390],
        ]
      : [
          [390, 844],
          [768, 1024],
          [1440, 900],
        ]
    ).map(([w, h]) => run(w, h)),
  );
  const link = await lab(),
    motion = [await movement(false), await movement(true)];
  console.log(link, motion);
  assert.deepEqual(errors, []);
  assert.ok(views.every((v) => !v.examples.length));
  if (!dev) {
    const jpg = await sheet.evaluate(() => c.toDataURL("image/jpeg", 0.93).split(",")[1]);
    fs.writeFileSync("evidence/line.jpg", Buffer.from(jpg, "base64"));
    fs.writeFileSync(
      "evidence/line.json",
      JSON.stringify(
        {
          browser: b.version(),
          method:
            "Live Chrome at three simulated sizes. 36 journeys per size covering every guide, terrain, train, light and route. Check text bounds, choices, JSON, 1500 × 2000 PNG and highest lab IDs. Reduced motion for the workflow. Separate real-time wheel and simulated touch tests.",
          views,
          proofs,
          link,
          motion,
          errors,
        },
        null,
        2,
      ) + "\n",
    );
  }
} finally {
  console.log(errors.slice(0, 3));
  await b.close();
}
