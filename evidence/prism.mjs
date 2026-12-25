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
  await p.goto(base + "/prism/");
  await p.waitForSelector('.depot[data-ready="true"]');
  await p.getByLabel("Search", { exact: true }).fill("Blaze");
  for (const [label, value] of [
    ["Mark", 19],
    ["Field", 19],
    ["Ink", 19],
    ["Format", 19],
    ["Brief", 59],
    ["Section", 19],
  ])
    await p.getByLabel(label, { exact: true }).selectOption(String(value));
  assert.equal(
    await p.locator(".grid a").first().getAttribute("href"),
    "/prism/blaze/?mark=19&field=19&ink=19&format=19&brief=59&section=20",
  );
  await p.getByText("Reset", { exact: true }).click();
  await p.waitForFunction(() => document.querySelectorAll(".grid a").length === 240);
  const urls = await p.locator(".grid a").evaluateAll((a) => a.map((x) => x.getAttribute("href")));
  let checks = 0,
    downloads = 0;
  const examples = [];
  for (let n = 0; n < (dev ? 3 : 60); n++) {
    const href =
      urls[n].split("?")[0] +
      "?mark=" +
      ((n * 7) % 20) +
      "&field=" +
      ((n * 13) % 20) +
      "&ink=" +
      ((n * 9) % 20) +
      "&format=" +
      ((n * 3) % 20) +
      "&brief=" +
      n;
    await p.goto(base + href);
    await p.waitForFunction(() => document.querySelector("canvas").width > 300);
    await p.evaluate(() => document.fonts.ready);
    if (!dev && n < 20 && width !== 768) await tile(p, n, width === 390);
    if (!dev && width === 1440) proofs.push({ href, title: await p.title() });
    for (let j = 0; j < 20; j++) {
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
      if (j === 6) await el.getByText("Laid").click();
      if (j === 10) await el.locator("button").last().click();
      if ([8, 9, 11, 12, 15].includes(j)) await el.locator("input").press("End");
      if (j === 13) await el.locator("input").fill("Matchbook");
      if (j === 14) await el.locator("input").fill("Jade");
      if ((j === 17 || j === 18) && n < 20) {
        const [file] = await Promise.all([
          p.waitForEvent("download"),
          el.locator("button").click(),
        ]);
        const data = fs.readFileSync(await file.path());
        if (j === 18) {
          const t = JSON.parse(data.toString());
          assert.deepEqual(
            [
              t.title,
              t.artist,
              t.stock,
              t.pace,
              t.run,
              t.proof.scale,
              t.proof.shift,
              t.proof.time,
              t.sections.length,
              t.sections.at(-1).transition,
            ],
            ["Matchbook", "Jade", "Laid", 200, 500, 1.75, 0.8, 14, 20, null],
          );
          assert.equal(t.sections[17].url, href + "&section=18");
          assert.equal(t.sections[17].motion, t.proof.id);
        } else {
          assert.equal(Math.max(data.readUInt32BE(16), data.readUInt32BE(20)), 2400);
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
  await p.goto(base + "/prism/corona/");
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
      () => document.querySelectorAll("main[data-prism] section").length === 2,
    );
    await p.waitForFunction(
      (i) =>
        document.querySelectorAll("main[data-prism] section").length === 1 &&
        document.querySelector("main[data-prism] section").dataset.scene === String(i),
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
  await p.goto(base + "/prism/lab/");
  await p.waitForFunction(() => document.querySelector("canvas").width > 300);
  for (let i = 0; i < 15; i++) {
    const select = p.locator("select").nth(i);
    await select.selectOption({ index: (await select.locator("option").count()) - 1 });
  }
  await p.getByText("Copy link", { exact: true }).click();
  await p.getByText("Copied ↗").waitFor();
  const link = await p.evaluate(() => navigator.clipboard.readText());
  assert.ok(link.includes("m=221183999999&c=147455999"));
  await p.goto("about:blank");
  await p.goto(link);
  await p.waitForFunction(
    () =>
      document.querySelectorAll("select").length === 15 &&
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
    fs.writeFileSync("evidence/prism.jpg", Buffer.from(jpg, "base64"));
    fs.writeFileSync(
      "evidence/prism.json",
      JSON.stringify(
        {
          browser: b.version(),
          method:
            "Live Chrome at three simulated sizes. 60 commissions per size covering all options in the gallery. Check text bounds and choices, download JSON and PNG (2400 px long edge) for all 20 formats and highest lab IDs. Reduced motion for the workflow. Separate real-time wheel and simulated touch tests.",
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
