import { chromium } from "playwright-core";
import { model } from "./vista-model.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
const { features, link, score } = model;
const base = process.env.VISTA_URL || "http://127.0.0.1:4498/vista/";
const browser = await chromium.launch({ channel: "chrome" });
const errors = [],
  runs = [],
  overflow = [],
  roles = new Set();
try {
  const p = await browser.newPage({
    viewport: { width: 1360, height: 820 },
    reducedMotion: "reduce",
    acceptDownloads: true,
    offline: base.startsWith("file:"),
  });
  p.setDefaultTimeout(5500);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  p.on("console", (m) => {
    if (["error", "warning"].includes(m.type())) errors.push(m.text().slice(0, 160));
  });
  const shot = async (name) => {
    if (process.env.VISTA_URL) return;
    await p.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.querySelectorAll("img:not([loading=lazy])")].map((el) => el.decode()),
      );
    });
    await p.screenshot({ path: "evidence/vista-" + name + ".jpg", quality: 83 });
  };
  await p.goto(base);
  await p.locator(".vcards article").first().waitFor();
  await shot("index");
  await p.getByLabel("Search studios").fill("hollow dawn atlas");
  assert.equal(await p.locator(".vcards article").count(), 1);
  await p.getByLabel("Section", { exact: true }).selectOption("param0");
  await p.locator(".vthumb").click();
  await p.locator('[data-role="param0"]').waitFor();
  assert(p.url().includes("/solo/"));
  await p.locator("nav a").click();
  await p.locator("nav a").filter({ hasText: "Solo" }).waitFor();
  await p.locator(".vsave").click();
  await p.locator(".vlogo").click();
  await p.locator(".vgallery").waitFor();
  await p.locator(".vfilters button").click();
  await p.locator(".vcards article button").nth(1).click();
  await p.locator(".vchapter button").nth(1).click();
  await p.keyboard.press("Escape");
  await p.locator(".vgallery header .vbutton").click();
  const links = p.waitForEvent("download");
  await p.getByText("Export links", { exact: false }).click();
  const saved = JSON.parse(fs.readFileSync(await (await links).path(), "utf8"));
  assert.equal(saved.length, 2);
  await p.getByText("Play reel", { exact: false }).click();
  await p.locator('[data-role="param0"]').waitFor();
  await p.keyboard.press("ArrowRight");
  await p.waitForURL((url) => url.hash === "#mix/veloce-nitro-works/solo/02");
  await p.locator('[data-role="letter"]').waitFor();
  const step = async (role, action) => {
    await action();
    await p.waitForFunction(
      (k) =>
        document.querySelector(".vscene")?.dataset.role === k &&
        document.querySelectorAll(".vscene").length === 1,
      role,
      { polling: 12 },
    );
  };
  for (const s of features) {
    const order = score(s),
      phone = s.m % 2 === 1;
    await p.setViewportSize(phone ? { width: 390, height: 844 } : { width: 1360, height: 820 });
    await p.goto(base + link(s));
    await p.locator(".cover .vname").filter({ hasText: s.topic.name }).waitFor();
    if ([0, 1, 4, 5, 6, 8, 11, 12].includes(s.m)) await shot(s.slug);
    let checks = 0;
    for (const [i, k] of order.entries()) {
      if (i) await step(k, () => p.keyboard.press("ArrowDown"));
      const result = await p.evaluate(async () => {
        const scene = document.querySelector(".vscene");
        await Promise.all([...scene.querySelectorAll("img")].map((img) => img.decode()));
        const issues = [
          ...document.querySelectorAll(
            ".vbar,.vname,.vsubject,.vkicker,.vcopy,.vtext,.vcount,.vrange,.voptions,h2,blockquote",
          ),
        ]
          .filter(
            (n) =>
              n.getBoundingClientRect().width &&
              (n.scrollWidth > n.clientWidth + 3 ||
                n.getBoundingClientRect().right > innerWidth + 2 ||
                n.getBoundingClientRect().left < -2),
          )
          .map((n) => n.className || n.tagName);
        return { role: scene.dataset.role, issues, bad: /undefined|NaN/.test(scene.textContent) };
      });
      assert.equal(result.role, k);
      assert.equal(result.bad, false);
      if (result.issues.length) overflow.push([s.slug, k, result.issues]);
      roles.add(k);
      if (k.startsWith("param")) {
        const input = p.locator(".vcopy input");
        const before = await p.locator(".vvector").innerHTML();
        await input.focus();
        await input.press("Home");
        await p.waitForTimeout(18);
        assert.notEqual(await p.locator(".vvector").innerHTML(), before, s.slug + " " + k);
        await input.press("End");
        await input.evaluate((el) => el.blur());
        checks++;
      }
      if (k === "review" && [0, 3, 5, 6, 11].includes(s.m)) await shot("workshop-" + s.m);
      if (k === "save") {
        const anim = p.waitForEvent("download");
        await p.getByText("Save animated SVG", { exact: false }).click();
        const file = await anim;
        assert.equal(file.suggestedFilename(), s.slug + "-loop.svg");
        const xml = fs.readFileSync(await file.path(), "utf8");
        assert(
          await p.evaluate((str) => {
            const doc = new DOMParser().parseFromString(str, "image/svg+xml");
            return (
              doc.documentElement.localName === "svg" &&
              !!doc.querySelector("style") &&
              !!doc.querySelector("[class]")
            );
          }, xml),
        );
        const event = p.waitForEvent("download");
        await p.getByText("Save SVG", { exact: false }).click();
        const d = await event;
        assert.equal(d.suggestedFilename(), s.slug + ".svg");
        const text = fs.readFileSync(await d.path(), "utf8");
        assert(!text.includes("NaN") && text.includes(s.name));
        assert(
          await p.evaluate(
            (str) =>
              new DOMParser().parseFromString(str, "image/svg+xml").documentElement.localName ===
              "svg",
            text,
          ),
        );
      }
    }
    assert.equal(checks, 3);
    runs.push({ site: s.name, phone, chapters: s.length, checks, svg: true, animatedSvg: true });
    console.log(s.slug, s.length, errors.length, overflow.length);
  }
  const test = features[1];
  await p.goto(base + link(test));
  await p.locator(".vscene.cover").waitFor();
  await step("letter", () =>
    p.locator(".vstage").evaluate((el) => {
      for (const [type, y] of [
        ["touchstart", 500],
        ["touchend", 190],
      ]) {
        const touch = new Touch({ identifier: 0, target: el, clientX: 100, clientY: y });
        el.dispatchEvent(
          new TouchEvent(type, {
            touches: type === "touchstart" ? [touch] : [],
            changedTouches: [touch],
            bubbles: true,
          }),
        );
      }
    }),
  );
  console.log("Swipe passed");
  const report = {
    method:
      "Chrome navigation with reduced motion. Visit each chapter of 14 featured sites, alternating phone and desktop. Decode images, check headings, change all three controls, parse static and animated SVGs, filter the index, save and play two sections, and dispatch a swipe.",
    base,
    roles: roles.size,
    chapters: runs.reduce((n, r) => n + r.chapters, 0),
    runs,
    saved,
    errors,
    overflow,
  };
  if (!process.env.VISTA_URL)
    fs.writeFileSync("evidence/vista-browser.json", JSON.stringify(report, null, 2) + "\n");
  console.log(report.chapters, report.roles, errors.slice(0, 3), overflow.slice(0, 6));
  assert.equal(errors.length + overflow.length, 0);
} finally {
  await browser.close();
}
