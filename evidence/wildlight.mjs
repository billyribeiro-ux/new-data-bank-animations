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
  await p.goto(base + "/wildlight/fells/");
  await p.waitForSelector('.depot[data-ready="true"]');
  await p.getByLabel("Search", { exact: true }).fill("Last Rise");
  for (const [label, value] of Object.entries({
    Palette: 19,
    Summit: 19,
    Sky: 19,
    Texture: 19,
    Strata: 31,
    Azimuth: 53,
    Wind: 107,
    Hour: 17,
    Lens: 11,
    Sun: 9,
    Slope: 11,
    Depth: 9,
    Drift: 11,
    Haze: 9,
    Clouds: 11,
    Spindrift: 9,
    Edge: 11,
    Glow: 9,
    Flight: 11,
    Weather: 9,
    Beacon: 11,
    Orbit: 9,
    Score: 59,
    Section: 41,
  }))
    await p.getByLabel(label, { exact: true }).selectOption(String(value));
  assert.equal(
    await p.locator(".grid a").first().getAttribute("href"),
    "/wildlight/fells/last-rise/?ink=19&peak=19&sky=19&texture=19&strata=31&azimuth=53&wind=107&hour=17&lens=11&sun=9&slope=11&depth=9&drift=11&haze=9&clouds=11&spray=9&edge=11&glow=9&flight=11&weather=9&beacon=11&orbit=9&score=59&section=42",
  );
  await p.getByRole("button", { name: "Reset", exact: true }).click();
  await p.waitForFunction(() => document.querySelectorAll(".grid a").length === 240);
  const groups = [];
  for (const name of ["fells", "skerry", "erg", "taiga", "cinderfall", "boreal"]) {
    await p.goto(base + "/wildlight/" + name + "/");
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
      "?" +
      [
        "ink=" + (n % 20),
        "peak=" + (n % 20),
        "sky=" + (n % 20),
        "texture=" + (n % 20),
        "strata=" + (n % 32),
        "azimuth=" + (n % 54),
        "wind=" + (n % 108),
        "hour=" + (n % 18),
        "lens=" + (n % 12),
        "sun=" + (n % 10),
        "slope=" + (n % 12),
        "depth=" + (n % 10),
        "drift=" + (n % 12),
        "haze=" + (n % 10),
        "clouds=" + (n % 12),
        "spray=" + (n % 10),
        "edge=" + (n % 12),
        "glow=" + (n % 10),
        "flight=" + (n % 12),
        "weather=" + (n % 10),
        "beacon=" + (n % 12),
        "orbit=" + (n % 10),
        "score=" + (n % 60),
      ].join("&");
    await p.goto(base + href);
    await p.waitForFunction(() => document.querySelector("canvas").width > 300);
    await p.evaluate(() => document.fonts.ready);
    if (!dev && n < 20 && width !== 768) await tile(p, n, width === 390);
    if (!dev && width === 1440) proofs.push({ href, title: await p.title() });
    for (let j = 0; j < 42; j++) {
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

      if (j >= 28 && j <= 34) await el.locator("input").press("End");
      if (j === 36) await el.locator("input").fill("Jade");
      if (j === 39 || j === 40)
        assert.ok((await el.locator("a").getAttribute("href")).endsWith(href.split("?")[1]));
      if ([31, 35, 36, 37].includes(j) && n < 24) {
        const [file] = await Promise.all([
          p.waitForEvent("download"),
          el.locator("button").click(),
        ]);
        const data = fs.readFileSync(await file.path());
        if (j === 37) {
          const r = JSON.parse(data.toString());
          assert.deepEqual(
            [
              r.by,
              r.rate,
              r.zoom,
              r.angle,
              r.cues,
              r.photo.time,
              r.sections.length,
              r.sections.at(-1).transition,
            ],
            ["Jade", 200, 155, 90, [20, 20, 20], 20, 42, null],
          );
          assert.equal(r.sections[31].motion, r.photo.id);
          assert.equal(new Set(r.sections.map((s) => s.motion)).size, 42);
          for (const [i, row] of r.sections.entries())
            assert.equal(row.url, href + "&section=" + (i + 1));
        } else if (j === 36) assert.match(data.toString(), /Jade[\s\S]+20 \/ 20 \/ 20/);
        else assert.deepEqual([data.readUInt32BE(16), data.readUInt32BE(20)], [2400, 1600]);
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
  await p.goto(base + "/wildlight/fells/amber-reach/");
  await p.waitForFunction(() => document.querySelector("canvas")?.width > 300);
  const client = await p.context().newCDPSession(p);
  const elapsed = [];
  for (let dir of [1, -1]) {
    const t = Date.now();
    if (touch) {
      for (let j = 0; j <= 12; j++) {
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
      () => document.querySelectorAll("main[data-wildlight] section").length === 2,
    );
    await p.waitForFunction(
      (i) =>
        document.querySelectorAll("main[data-wildlight] section").length === 1 &&
        document.querySelector("main[data-wildlight] section").dataset.scene === String(i),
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
  await p.goto(base + "/wildlight/lab/");
  await p.waitForFunction(() => document.querySelector("canvas").width > 300);
  for (let i = 0; i < 45; i++) {
    const select = p.locator("select").nth(i);
    await select.selectOption({ index: (await select.locator("option").count()) - 1 });
  }
  await p.getByText("Copy link", { exact: true }).click();
  await p.getByText("Copied ↗").waitFor();
  const link = await p.evaluate(() => navigator.clipboard.readText());
  assert.ok(
    link.includes("m=1597399996853114634239999999999999&c=1064933331235409756159999999999"),
  );
  await p.goto("about:blank");
  await p.goto(link);
  await p.waitForFunction(
    () =>
      document.querySelectorAll("select").length === 45 &&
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
    fs.writeFileSync("evidence/wildlight.jpg", Buffer.from(jpg, "base64"));
    fs.writeFileSync(
      "evidence/wildlight.json",
      JSON.stringify(
        {
          browser: b.version(),
          method:
            "Live Chrome at three simulated sizes. 120 editions per size spanning six series and all individual query values. Check text bounds and choices, download JSON, text notes and two PNGs (2400 × 1600) for 24 editions per size. Restore highest lab IDs. Reduced motion for the workflow. Separate real-time wheel and simulated touch tests.",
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
