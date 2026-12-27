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
  p.setDefaultTimeout(18000);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error" || m.text().includes("hydration_"))
      errors.push(m.text().slice(0, 180));
  });
}
async function run(width, height) {
  const p = await b.newPage({ viewport: { width, height }, reducedMotion: "reduce" });
  observe(p);
  await p.goto(base + "/afterlight/meridian/");
  await p.waitForSelector('.depot[data-ready="true"]');
  await p.getByLabel("Search", { exact: true }).fill("Valo");
  for (const [label, value] of [
    ["Colour", 19],
    ["Pitch", 19],
    ["Sky", 19],
    ["Haze", 19],
    ["Detail", 31],
    ["Sun", 53],
    ["Flight", 107],
    ["Phase", 17],
    ["Camera", 11],
    ["Weather", 9],
    ["Dispatch", 59],
    ["Section", 29],
  ])
    await p.getByLabel(label, { exact: true }).selectOption(String(value));
  assert.equal(
    await p.locator('.grid a[href^="/afterlight/meridian/valo/"]').getAttribute("href"),
    "/afterlight/meridian/valo/?ink=19&pitch=19&sky=19&haze=19&detail=31&sun=53&flight=107&phase=17&rig=11&weather=9&story=59&section=30",
  );
  await p.getByRole("button", { name: "Reset", exact: true }).click();
  await p.waitForFunction(() => document.querySelectorAll(".grid a").length === 240);
  const groups = [];
  for (const name of ["meridian", "shoal", "alpine", "timber", "metro", "zenith"]) {
    await p.goto(base + "/afterlight/" + name + "/");
    await p.waitForSelector(".depot[data-ready=true]");
    const urls = await p
      .locator(".grid a")
      .evaluateAll((a) => a.map((x) => x.getAttribute("href")));
    assert.equal(urls.length, 240);
    groups.push(urls);
  }
  let checks = 0,
    downloads = 0;
  const examples = [];
  for (let n = 0; n < (dev ? 6 : 120); n++) {
    const href =
      groups[n % 6][(Math.floor(n / 6) * 11) % 240].split("?")[0] +
      "?ink=" +
      ((n * 7) % 20) +
      "&pitch=" +
      ((n * 13) % 20) +
      "&sky=" +
      ((n * 9) % 20) +
      "&haze=" +
      ((n * 3) % 20) +
      "&detail=" +
      (n % 32) +
      "&sun=" +
      (n % 54) +
      "&flight=" +
      (n % 108) +
      "&phase=" +
      (n % 18) +
      "&rig=" +
      (n % 12) +
      "&weather=" +
      (n % 10) +
      "&story=" +
      (n % 60);
    await p.goto(base + href);
    await p.waitForFunction(() => document.querySelector("canvas").width > 300);
    await p.evaluate(() => document.fonts.ready);
    if (!dev && n < 20 && width !== 768) await tile(p, n, width === 390);
    if (!dev && width === 1440) proofs.push({ href, title: await p.title() });
    for (let j = 0; j < 30; j++) {
      if (j) await p.locator("nav select").selectOption(String(j));
      const el = p.locator("section[data-scene='" + j + "']:not([inert])");
      await el.waitFor();
      const overflow = await el.evaluate((e) => {
        const a = [...e.querySelector(".info").children, e.querySelector("h1 span:last-child")]
          .filter((c) => c.getClientRects().length)
          .map((c) => c.getBoundingClientRect());
        const top = document.querySelector("nav").getBoundingClientRect().bottom;
        const bottom = document.querySelector("footer").getBoundingClientRect().top;
        return Math.max(
          document.documentElement.scrollWidth - innerWidth,
          ...a.flatMap((r) => [r.right - innerWidth, -r.left, top - r.top, r.bottom - bottom]),
        );
      });
      if (overflow > 1 && examples.length < 8) examples.push({ href, j, width, height, overflow });
      checks++;
      if (j === 22) await el.locator("button").click();
      if (j === 27 || j === 28)
        assert.ok((await el.locator("a").getAttribute("href")).endsWith(href.split("?")[1]));
      if ([5, 15, 17, 23].includes(j)) await el.locator("input").press("End");
      if (j === 20) await el.locator("input").fill("Transit");
      if (j === 21) await el.locator("input").fill("Jade");
      if ((j === 24 || j === 25) && n < 24) {
        const [file] = await Promise.all([
          p.waitForEvent("download"),
          el.locator("button").click(),
        ]);
        const data = fs.readFileSync(await file.path());
        if (j === 25) {
          const r = JSON.parse(data.toString());
          assert.deepEqual(
            [
              r.note,
              r.by,
              r.rate,
              r.zoom,
              r.height,
              r.photo.time,
              r.sections.length,
              r.sections.at(-1).transition,
            ],
            ["Transit", "Jade", 200, 180, 145, 20, 30, null],
          );
          assert.equal(r.sections[23].url, href + "&section=24");
          assert.equal(r.sections[23].motion, r.photo.id);
          assert.equal(new Set(r.sections.map((x) => x.motion)).size, 30);
        } else assert.deepEqual([data.readUInt32BE(16), data.readUInt32BE(20)], [2400, 1600]);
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
  await p.goto(base + "/afterlight/meridian/velais/");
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
    await p.waitForFunction(
      () => document.querySelectorAll("main[data-afterlight] section").length === 2,
    );
    await p.waitForFunction(
      (i) =>
        document.querySelectorAll("main[data-afterlight] section").length === 1 &&
        document.querySelector("main[data-afterlight] section").dataset.scene === String(i),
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
  await p.goto(base + "/afterlight/lab/");
  await p.waitForFunction(() => document.querySelector("canvas").width > 300);
  for (let i = 0; i < 27; i++) {
    const select = p.locator("select").nth(i);
    await select.selectOption({ index: (await select.locator("option").count()) - 1 });
  }
  await p.getByText("Copy link", { exact: true }).click();
  await p.getByText("Copied ↗").waitFor();
  const link = await p.evaluate(() => navigator.clipboard.readText());
  assert.ok(link.includes("m=534966026895359999999&c=356644017930239999"));
  await p.goto("about:blank");
  await p.goto(link);
  await p.waitForFunction(
    () =>
      document.querySelectorAll("select").length === 27 &&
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
    fs.writeFileSync("evidence/afterlight.jpg", Buffer.from(jpg, "base64"));
    fs.writeFileSync(
      "evidence/afterlight.json",
      JSON.stringify(
        {
          browser: b.version(),
          method:
            "Live Chrome at three simulated sizes. 120 editions per size spanning six worlds and all individual query values. Check text bounds and choices, download JSON and PNG (2400 × 1600) for 24 editions per size. Restore highest lab IDs. Reduced motion for the workflow. Separate real-time wheel and simulated touch tests.",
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
