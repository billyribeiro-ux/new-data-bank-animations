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
  await p.goto(base + "/overdrive/apex/");
  await p.waitForSelector('.depot[data-ready="true"]');
  await p.getByLabel("Search", { exact: true }).fill("Hyper Drive");
  for (const [label, value] of Object.entries({
    Livery: 19,
    Width: 19,
    Surface: 19,
    Grain: 19,
    Detail: 31,
    Beacon: 53,
    Velocity: 107,
    Start: 17,
    Lens: 11,
    Stripe: 9,
    Bank: 11,
    Shade: 9,
    Camera: 11,
    Finish: 9,
    Gate: 11,
    Weather: 9,
    Course: 11,
    Trail: 9,
    Score: 59,
    Section: 37,
  }))
    await p.getByLabel(label, { exact: true }).selectOption(String(value));
  assert.equal(
    await p.locator(".grid a").first().getAttribute("href"),
    "/overdrive/apex/hyper-drive/?ink=19&width=19&surface=19&grain=19&detail=31&beacon=53&velocity=107&start=17&lens=11&stripe=9&bank=11&shade=9&camera=11&finish=9&gate=11&weather=9&course=11&trail=9&score=59&section=38",
  );
  await p.getByRole("button", { name: "Reset", exact: true }).click();
  await p.waitForFunction(() => document.querySelectorAll(".grid a").length === 240);
  const groups = [];
  for (const name of ["apex", "spray", "vector", "bolt", "frost", "burn"]) {
    await p.goto(base + "/overdrive/" + name + "/");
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
        "width=" + (n % 20),
        "surface=" + (n % 20),
        "grain=" + (n % 20),
        "detail=" + (n % 32),
        "beacon=" + (n % 54),
        "velocity=" + (n % 108),
        "start=" + (n % 18),
        "lens=" + (n % 12),
        "stripe=" + (n % 10),
        "bank=" + (n % 12),
        "shade=" + (n % 10),
        "camera=" + (n % 12),
        "finish=" + (n % 10),
        "gate=" + (n % 12),
        "weather=" + (n % 10),
        "course=" + (n % 12),
        "trail=" + (n % 10),
        "score=" + (n % 60),
      ].join("&");
    await p.goto(base + href);
    await p.waitForFunction(() => document.querySelector("canvas").width > 300);
    await p.evaluate(() => document.fonts.ready);
    if (!dev && n < 20 && width !== 768) await tile(p, n, width === 390);
    if (!dev && width === 1440) proofs.push({ href, title: await p.title() });
    for (let j = 0; j < 38; j++) {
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

      if (j >= 24 && j <= 30) await el.locator("input").press("End");
      if (j === 32) await el.locator("input").fill("Jade");
      if (j === 35 || j === 36)
        assert.ok((await el.locator("a").getAttribute("href")).endsWith(href.split("?")[1]));
      if ([27, 31, 32, 33].includes(j) && n < 24) {
        const [file] = await Promise.all([
          p.waitForEvent("download"),
          el.locator("button").click(),
        ]);
        const data = fs.readFileSync(await file.path());
        if (j === 33) {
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
            ["Jade", 200, 155, 90, [20, 20, 20], 20, 38, null],
          );
          assert.equal(r.sections[27].motion, r.photo.id);
          assert.equal(new Set(r.sections.map((s) => s.motion)).size, 38);
          for (const [i, row] of r.sections.entries())
            assert.equal(row.url, href + "&section=" + (i + 1));
        } else if (j === 32) assert.match(data.toString(), /Jade[\s\S]+20 \/ 20 \/ 20/);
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
  await p.goto(base + "/overdrive/apex/zero-rush/");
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
      () => document.querySelectorAll("main[data-overdrive] section").length === 2,
    );
    await p.waitForFunction(
      (i) =>
        document.querySelectorAll("main[data-overdrive] section").length === 1 &&
        document.querySelector("main[data-overdrive] section").dataset.scene === String(i),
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
  await p.goto(base + "/overdrive/lab/");
  await p.waitForFunction(() => document.querySelector("canvas").width > 300);
  for (let i = 0; i < 39; i++) {
    const select = p.locator("select").nth(i);
    await select.selectOption({ index: (await select.locator("option").count()) - 1 });
  }
  await p.getByText("Copy link", { exact: true }).click();
  await p.getByText("Copied ↗").waitFor();
  const link = await p.evaluate(() => navigator.clipboard.readText());
  assert.ok(link.includes("m=110930555337021849599999999999&c=73953703558014566399999999"));
  await p.goto("about:blank");
  await p.goto(link);
  await p.waitForFunction(
    () =>
      document.querySelectorAll("select").length === 39 &&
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
    fs.writeFileSync("evidence/overdrive.jpg", Buffer.from(jpg, "base64"));
    fs.writeFileSync(
      "evidence/overdrive.json",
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
