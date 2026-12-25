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
const base = dev ? "http://127.0.0.1:4493" : "http://127.0.0.1:4480";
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
  const p = await b.newPage({
    viewport: { width, height },
    reducedMotion: "reduce",
    hasTouch: width < 950,
  });
  observe(p);
  await p.goto(base + "/pleat/");
  await p.locator('main[data-ready="true"] .grid a').first().waitFor();
  assert.equal(await p.locator(".grid a").count(), 210);
  await p.getByLabel("Find design").fill("Cinder");
  for (const [label, v] of [
    ["Ink", 2],
    ["Print", 3],
    ["Piece", 4],
    ["Open", 15],
  ])
    await p.getByLabel(label, { exact: true }).selectOption(String(v));
  await p.waitForFunction(() => document.querySelectorAll(".grid a").length === 1);
  assert.equal(
    await p.locator(".grid a").first().getAttribute("href"),
    "/pleat/cinder/?ink=2&print=3&piece=4&section=16",
  );
  await p.getByRole("button", { name: "Reset" }).click();
  await p.waitForFunction(() => document.querySelectorAll(".grid a").length === 210);
  const urls = await p
    .locator(".grid a")
    .evaluateAll((links) => links.map((a) => a.getAttribute("href")));
  let checked = 0,
    files = 0,
    widest = 0;
  for (let n = 0; n < (dev ? 5 : 25); n++) {
    const path =
      urls[n].split("?")[0] +
      "?ink=" +
      ((n * 7) % 20) +
      "&print=" +
      ((n * 13) % 20) +
      "&piece=" +
      n;
    await p.goto(base + path);
    await p.waitForFunction(() => document.querySelector("canvas")?.width > 300);
    await p.evaluate(() => document.fonts.ready);
    const title = await p.title();
    assert.equal(title.split(" / ").length, 4);
    if (width === 1440) proofs.push({ title, path });
    if (n < 20 && width !== 768 && !dev) await tile(p, n, width === 390);
    for (let i = 0; i < 16; i++) {
      if (i) await p.locator("nav select").selectOption(String(i));
      const el = p.locator("section[data-scene='" + i + "']:not([inert])");
      await el.waitFor();
      const dims = await el.evaluate((e) => {
        const copy = e.querySelector(".copy");
        const bounds = [...copy.children].map((x) => x.getBoundingClientRect());
        const nav = document.querySelector("nav").getBoundingClientRect(),
          top = document.querySelector("header").getBoundingClientRect();
        return [
          document.documentElement.scrollWidth - innerWidth,
          Math.max(...bounds.map((r) => r.right)) - innerWidth,
          Math.max(...bounds.map((r) => r.bottom)) - nav.top,
          top.bottom - Math.min(...bounds.map((r) => r.top)),
          e.querySelector("canvas").getContext("webgl2").getError(),
        ];
      });
      if (dims.some((x) => x > 1)) throw Error([path, i, width, dims].join(" "));
      widest = Math.max(widest, dims[1]);
      checked++;
      if (i === 5) await el.locator("input").press("End");
      if (i === 11) await el.getByLabel("Add one").click();
      if (i === 12) await el.locator("input").fill("The fold study");
      if (i === 13 || i === 14) {
        const [file] = await Promise.all([
          p.waitForEvent("download"),
          el.locator("button").click(),
        ]);
        const bytes = fs.readFileSync(await file.path());
        if (i === 13) {
          const data = JSON.parse(bytes.toString());
          assert.equal(data.by, "The fold study");
          assert.equal(data.pieces, 2);
          assert.equal(data.repeat, 40);
          assert.equal(data.title + " — Pleat", title);
        } else {
          assert.equal(bytes.subarray(1, 4).toString(), "PNG");
          assert.ok(bytes.length > 4000);
        }
        files++;
      }
    }
  }
  views.push({ width, height, checked, files, widestOverflow: widest });
  console.log(views.at(-1));
  await p.close();
}
async function movement(touch, fallback) {
  const p = await b.newPage({
    viewport: touch ? { width: 390, height: 844 } : { width: 1280, height: 800 },
    hasTouch: touch,
    isMobile: touch,
  });
  observe(p);
  if (fallback)
    await p.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (k, ...args) {
        return k === "webgl2" ? null : get.call(this, k, ...args);
      };
    });
  await p.goto(base + "/pleat/cinder/");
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
    await p.waitForFunction(() => document.querySelectorAll(".press section").length === 2);
    await p.waitForFunction(
      (i) =>
        document.querySelectorAll(".press section").length === 1 &&
        document.querySelector(".press section").dataset.scene === String(i),
      dir > 0 ? 1 : 0,
    );
    elapsed.push(Date.now() - t);
  }
  await p.close();
  return { touch, fallback, elapsed };
}
async function lab() {
  const p = await b.newPage({ permissions: ["clipboard-read", "clipboard-write"] });
  observe(p);
  await p.goto(base + "/pleat/lab/");
  await p.waitForFunction(() => document.querySelector("canvas")?.width > 300);
  for (let i = 0; i < 12; i++) await p.locator("select").nth(i).selectOption({ index: 2 });
  await p.getByText("Copy link", { exact: true }).click();
  await p.getByText("Link copied ↗", { exact: true }).waitFor();
  const url = await p.evaluate(() => navigator.clipboard.readText());
  await p.goto("about:blank");
  await p.goto(url);
  await p.waitForFunction(
    () =>
      [...document.querySelectorAll("select")].length === 12 &&
      [...document.querySelectorAll("select")].every((s) => s.selectedIndex === 2),
  );
  await p.close();
  return url;
}
try {
  for (const [width, height] of [
    [390, 844],
    [768, 1024],
    [1440, 900],
  ])
    if (!dev || !process.argv.includes("--lab")) await run(width, height);
  const link = await lab();
  const motion = [
    await movement(false, false),
    await movement(true, false),
    await movement(true, true),
  ];
  console.log(link, motion, errors.slice(0, 3));
  assert.deepEqual(errors, []);
  if (!dev) {
    const jpeg = await sheet.evaluate(() => c.toDataURL("image/jpeg", 0.91).split(",")[1]);
    fs.writeFileSync("evidence/pleat.jpg", Buffer.from(jpeg, "base64"));
    fs.writeFileSync(
      "evidence/pleat.json",
      JSON.stringify(
        {
          browser: b.version(),
          method:
            "25 editions covering every product, ink, form and pattern. Live Chrome navigation with reduced motion, text bounds against viewport and chrome, spec and PNG downloads. Separate lab restoration and real-time scroll checks.",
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
