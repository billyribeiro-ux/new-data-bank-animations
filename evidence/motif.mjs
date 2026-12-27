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
  await p.goto(base + "/motif/calibre/");
  await p.waitForSelector('.depot[data-ready="true"]');
  await p.getByLabel("Search", { exact: true }).fill("Zerora");
  for (const [label, value] of [
    ["Finish", 19],
    ["Pitch", 19],
    ["Set", 19],
    ["Mist", 19],
    ["Grain", 31],
    ["Light", 53],
    ["Move", 107],
    ["Offset", 17],
    ["Brief", 59],
    ["Section", 27],
  ])
    await p.getByLabel(label, { exact: true }).selectOption(String(value));
  assert.equal(
    await p.locator(".grid a").first().getAttribute("href"),
    "/motif/calibre/zerora/?finish=19&pitch=19&set=19&mist=19&grain=31&light=53&move=107&offset=17&brief=59&section=28",
  );
  await p.getByText("Reset", { exact: true }).click();
  await p.waitForFunction(() => document.querySelectorAll(".grid a").length === 240);
  const groups = [];
  for (const name of ["calibre", "argile", "lumen", "trame", "strata", "flux"]) {
    await p.goto(base + "/motif/" + name + "/");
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
      "?finish=" +
      ((n * 7) % 20) +
      "&pitch=" +
      ((n * 13) % 20) +
      "&set=" +
      ((n * 9) % 20) +
      "&mist=" +
      ((n * 3) % 20) +
      "&grain=" +
      (n % 32) +
      "&light=" +
      (n % 54) +
      "&move=" +
      (n % 108) +
      "&offset=" +
      (n % 18) +
      "&brief=" +
      (n % 60);
    await p.goto(base + href);
    await p.waitForFunction(() => document.querySelector("canvas").width > 300);
    await p.evaluate(() => document.fonts.ready);
    if (!dev && n < 20 && width !== 768) await tile(p, n, width === 390);
    if (!dev && width === 1440) proofs.push({ href, title: await p.title() });
    for (let j = 0; j < 28; j++) {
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
      if (j === 23) await el.locator("button").click();
      if (j === 25 || j === 26)
        assert.ok((await el.locator("a").getAttribute("href")).endsWith(href.split("?")[1]));
      if ([11, 12].includes(j)) await el.locator("button").last().click();
      if ([7, 13, 14, 15, 17].includes(j)) await el.locator("input").press("End");
      if (j === 17) await el.locator("button").click();
      if (j === 18) await el.locator("input").fill("Transit");
      if (j === 19) await el.locator("input").fill("Jade");
      if ((j === 21 || j === 22) && n < 24) {
        const [file] = await Promise.all([
          p.waitForEvent("download"),
          el.locator("button").click(),
        ]);
        const data = fs.readFileSync(await file.path());
        if (j === 22) {
          const r = JSON.parse(data.toString());
          assert.deepEqual(
            [
              r.note,
              r.observer,
              r.pace,
              r.photo.bank,
              r.photo.view,
              r.photo.zoom,
              r.photo.exposure,
              r.photo.time,
              r.photo.overlay,
              r.photo.opening,
              r.sections.length,
              r.sections.at(-1).transition,
            ],
            ["Transit", "Jade", 200, 0.59, 1, 1.65, 4, 20, false, 1.25, 28, null],
          );
          assert.equal(r.sections[17].url, href + "&section=18");
          assert.equal(r.sections[17].motion, r.photo.id);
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
  await p.goto(base + "/motif/calibre/ara/");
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
      () => document.querySelectorAll("main[data-motif] section").length === 2,
    );
    await p.waitForFunction(
      (i) =>
        document.querySelectorAll("main[data-motif] section").length === 1 &&
        document.querySelector("main[data-motif] section").dataset.scene === String(i),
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
  await p.goto(base + "/motif/lab/");
  await p.waitForFunction(() => document.querySelector("canvas").width > 300);
  for (let i = 0; i < 24; i++) {
    const select = p.locator("select").nth(i);
    await select.selectOption({ index: (await select.locator("option").count()) - 1 });
  }
  await p.getByText("Copy link", { exact: true }).click();
  await p.getByText("Copied ↗").waitFor();
  const link = await p.evaluate(() => navigator.clipboard.readText());
  assert.ok(link.includes("m=4458050224127999999&c=2972033482751999"));
  await p.goto("about:blank");
  await p.goto(link);
  await p.waitForFunction(
    () =>
      document.querySelectorAll("select").length === 24 &&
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
    fs.writeFileSync("evidence/motif.jpg", Buffer.from(jpg, "base64"));
    fs.writeFileSync(
      "evidence/motif.json",
      JSON.stringify(
        {
          browser: b.version(),
          method:
            "Live Chrome at three simulated sizes. 120 editions per size spanning six studios and all individual query values. Check text bounds and choices, download JSON and PNG (2400 × 1600) for 24 editions per size. Restore highest lab IDs. Reduced motion for the workflow. Separate real-time wheel and simulated touch tests.",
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
