import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { chromium } from "playwright-core";

const base = (process.env.ORIGIN || "http://127.0.0.1:4519") + "/atlas50/dress-circle/";
const file = (name) => new URL(name, import.meta.url);
const chrome = await chromium.launch({ channel: "chrome" });
const results = {
  browser: chrome.version(),
  errors: [],
  warnings: [],
  views: [],
  anchors: [],
  solos: [],
  interactions: [],
};
const record = (msg) => {
  results.interactions.push(msg);
  console.log(msg);
};
async function tab(opts = {}) {
  const p = await chrome.newPage({ viewport: { width: 1440, height: 900 }, ...opts });
  p.setDefaultTimeout(5500);
  p.on("pageerror", (e) => results.errors.push(String(e)));
  p.on("console", (m) => {
    if (m.type() === "warning") results.warnings.push(m.text());
    if (m.type() === "error" && !m.text().includes("net::ERR_FAILED"))
      results.errors.push(m.text());
  });
  return p;
}
async function load(p, path = "") {
  await p.goto(base + path);
  await p.locator(".sable[data-ready]").waitFor();
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(70);
}
const shot = async (p, name) =>
  writeFile(file(name + ".jpg"), await p.screenshot({ type: "jpeg", quality: 89 }));
async function jump(p, n) {
  await p.evaluate((n) => document.getElementById("s" + n).scrollIntoView(), n);
  await p.waitForTimeout(70);
}
async function sheet(p, pics, name, w, h, cols) {
  const image = await p.evaluate(
    async ({ pics, w, h, cols }) => {
      const canvas = document.createElement("canvas");
      canvas.width = w * cols;
      canvas.height = h * Math.ceil(pics.length / cols);
      const ctx = canvas.getContext("2d");
      for (const [i, x] of pics.entries()) {
        const im = new Image();
        im.src = "data:image/jpeg;base64," + x;
        await im.decode();
        ctx.drawImage(im, (i % cols) * w, Math.floor(i / cols) * h, w, h);
      }
      return canvas.toDataURL("image/jpeg", 0.86).split(",")[1];
    },
    { pics, w, h, cols },
  );
  await writeFile(file(name + ".jpg"), Buffer.from(image, "base64"));
}
try {
  const p = await tab();
  await load(p);
  assert.equal(await p.locator("section").count(), 20);
  assert.equal(await p.locator(".chair").count(), 90);
  assert.equal(await p.locator(".chair:disabled").count(), 22);
  for (const [width, height] of [
    [320, 568],
    [375, 667],
    [390, 844],
    [430, 932],
    [568, 320],
    [844, 390],
    [768, 1024],
    [1024, 768],
    [1280, 720],
    [1440, 900],
  ]) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(100);
    const bounds = await p.evaluate(() => ({
      overflow: document.body.scrollWidth - innerWidth,
      enter: Math.ceil(document.querySelector(".pin .enter").getBoundingClientRect().bottom),
      chart: Math.ceil(document.querySelector(".chart-key").getBoundingClientRect().bottom),
    }));
    results.views.push({ width, height, ...bounds });
    assert.ok(
      !bounds.overflow && Math.max(bounds.enter, bounds.chart) <= height,
      JSON.stringify(results.views.at(-1)),
    );
  }
  record("No horizontal overflow, entry and chart visible at 10 sizes.");
  await shot(p, "house");
  const pics = [];
  for (let n = 1; n <= 20; n++) {
    await jump(p, n);
    const active = await p.locator(".contents").getAttribute("aria-label");
    results.anchors.push({ n, active });
    assert.equal(active, "Programme, scene " + n + " of 20");
    pics.push((await p.screenshot({ type: "jpeg", quality: 84 })).toString("base64"));
  }
  await sheet(p, pics, "programme", 368, 230, 4);
  record("20 aligned scene anchors and programme counter.");
  await jump(p, 1);
  const selected = () => p.locator(".chair.selected").getAttribute("data-chair");
  await p.locator("[data-chair=B5]").press("ArrowRight");
  assert.equal(await selected(), "B6");
  await p.locator("[data-chair=D5]").click();
  assert.equal(await selected(), "D5");
  await p.reload();
  await p.locator(".sable[data-ready]").waitFor();
  await p.waitForTimeout(120);
  assert.equal(await selected(), "D5");
  record("Keyboard selection, click and seat restoration after reload.");
  await p.mouse.move(0, 0);
  const at = async (t) => {
    await p.evaluate(
      (t) => scrollTo(0, (scrollY + document.querySelector("#s2").getBoundingClientRect().top) * t),
      t,
    );
    await p.waitForTimeout(110);
    return p.evaluate(() => [
      getComputedStyle(document.querySelector(".chart")).transform,
      getComputedStyle(document.querySelector(".aperture")).clipPath,
    ]);
  };
  const half = await at(0.39);
  assert.ok(half[0].includes("matrix3d"));
  await shot(p, "rake");
  await at(0.61);
  await shot(p, "crossing");
  await at(1);
  await shot(p, "duet");
  assert.equal(await p.locator(".scene-copy h2").innerText(), "Red Thread");
  assert.deepEqual(await at(0.39), half);
  await at(0);
  record(
    "The chair plane tips and the stage expands. Reversing to 39% restores the same transform and mask.",
  );
  await p.locator("[data-chair=H5]").click();
  await p.locator(".bill .enter").click();
  await p.waitForTimeout(1050);
  assert.ok(p.url().endsWith("#s2"));
  assert.equal(await p.locator(".scene-copy h2").innerText(), "The Current");
  await shot(p, "ensemble");
  await p.locator(".scene-copy a").first().click();
  await p.waitForTimeout(110);
  assert.equal(await p.evaluate(() => scrollY), 0);
  assert.equal(await p.evaluate(() => document.activeElement.dataset.chair), "H5");
  await p.locator(".contents").click();
  await p.locator('dialog a[href="./#s6"]').click();
  await p.locator("#s6 .options button").last().click();
  assert.match(await p.locator("#s6").innerText(), /Stop just shy/);
  record("Enter rehearsal, change seat, restore focus, programme dialog and floor path.");
  for (const n of [4, 7, 10]) {
    await jump(p, n);
    await p
      .locator("#s" + n + " .options button")
      .last()
      .click();
    assert.ok(await p.locator("#s" + n + " .portrait img").isVisible());
  }
  record("Company, fabric and partner details change text and photograph.");
  await jump(p, 8);
  await p.locator("#s8 input").press("Home");
  assert.match(await p.locator("#s8 label").innerText(), /0%/);
  await jump(p, 12);
  await p.locator("#s12 button").click();
  assert.equal(await p.locator("#s12 h2").innerText(), "Go.");
  await jump(p, 14);
  await p.locator("#s14 input").press("End");
  assert.equal(await p.locator(".reached").count(), 7);
  await jump(p, 15);
  await p.locator("#s15 button").click();
  assert.equal(await p.locator("#s15 h2").innerText(), "Encore.");
  await jump(p, 18);
  await p.locator("textarea").fill("Light on silk");
  await load(p, "#s18");
  assert.equal(await p.locator("textarea").inputValue(), "Light on silk");
  await p.locator("#s18 button").click();
  assert.equal(await p.locator("textarea").inputValue(), "");
  await jump(p, 19);
  const wait = p.waitForEvent("download");
  await p.locator("#s19 button").click();
  const ticket = await wait;
  assert.match(await readFile(await ticket.path(), "utf8"), />H5</);
  record("Lantern, cue, canon, curtain, local note reload and clear, SVG seat ticket.");
  const phone = await tab({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 390, height: 844 },
  });
  await load(phone, "#s1");
  await shot(phone, "phone");
  await phone.locator(".bill .enter").tap();
  await phone.waitForTimeout(1050);
  await shot(phone, "phone-solo");
  await jump(phone, 1);
  assert.equal(await phone.evaluate(() => scrollY), 0);
  for (const [seat, art] of [
    ["D5", "duet"],
    ["H5", "ensemble"],
  ]) {
    await phone.locator("[data-chair=" + seat + "]").tap();
    await jump(phone, 2);
    await phone.waitForTimeout(300);
    await shot(phone, "phone-" + art);
    assert.ok((await phone.locator(".reframe img").getAttribute("src")).endsWith(art + ".webp"));
    await phone.locator(".chair-link").tap();
    await phone.waitForTimeout(100);
    assert.equal(await phone.evaluate(() => scrollY), 0);
  }
  record("390 × 844 touch, direct #s1 and native scene return, all three views.");
  await phone.emulateMedia({ reducedMotion: "reduce" });
  await load(phone, "#s2");
  assert.equal(
    await phone.locator(".chart").evaluate((el) => getComputedStyle(el).transform),
    "none",
  );
  const solos = [];
  for (let n = 1; n <= 20; n++) {
    await load(phone, "?solo=" + n);
    assert.equal(await phone.locator("section").count(), 1);
    assert.ok(await phone.locator("#s" + n).isVisible());
    assert.ok(await phone.evaluate(() => document.body.scrollWidth === innerWidth));
    results.solos.push(n);
    solos.push((await phone.screenshot({ type: "jpeg", quality: 80 })).toString("base64"));
  }
  await sheet(phone, solos, "solo-mobile", 195, 422, 5);
  record(
    "Reduced motion leaves chart static. 20 phone solo views render one section apiece, without horizontal overflow.",
  );
  const fallback = await tab();
  await fallback.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw Error("blocked");
      },
    }),
  );
  await fallback.route("**/theatre/*.webp", (r) => r.abort());
  await load(fallback);
  await fallback.locator("[data-chair=D5]").click();
  assert.ok(await fallback.locator(".reframe .unloaded").isVisible());
  assert.equal(await fallback.locator(".scene-copy h2").innerText(), "Red Thread");
  record(
    "Blocking photography and storage preserves chair selection, title and descriptive fallback.",
  );
  assert.deepEqual(results.errors, []);
  assert.deepEqual(results.warnings, []);
  await writeFile(file("results.json"), JSON.stringify(results, null, 2) + "\n");
} finally {
  await chrome.close();
}
