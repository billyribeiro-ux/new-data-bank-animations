import { chromium } from "playwright-core";
import { registerHooks } from "node:module";
import assert from "node:assert/strict";
import fs from "node:fs";
const hooks = registerHooks({
  resolve: (s, c, f) => f(s.startsWith(".") && !s.endsWith(".ts") ? s + ".ts" : s, c),
});
const { plans, plan, link, worlds } = await import("../src/lib/vitrine/catalog.ts");
const { template } = await import("../src/lib/vitrine/book.ts");
hooks.deregister();
const dev = process.argv.includes("--dev"),
  base = "http://127.0.0.1:" + (dev ? "4494" : "4480") + "/vitrine/";
const browser = await chromium.launch({ channel: "chrome" });
const views = [],
  errors = [];
try {
  for (const [width, height] of [
    [360, 740],
    [768, 1024],
    [1440, 900],
  ]) {
    const p = await browser.newPage({ reducedMotion: "reduce", viewport: { width, height } });
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(base);
    await p.waitForFunction(() => document.querySelector("canvas")?.width > 300);
    await p.evaluate(() => document.fonts.ready);
    assert(
      await p.evaluate(
        () =>
          document.querySelector(".start").getBoundingClientRect().bottom <=
          document.querySelector(".grid").getBoundingClientRect().top,
      ),
    );
    await p.locator(".grid a").nth(4).focus();
    await p.waitForFunction(() => document.querySelector(".start").textContent.includes("Plume"));
    await p.locator(".grid a").first().focus();
    if (width !== 768) {
      await p.evaluate(() => Promise.all([...document.images].map((im) => im.decode())));
      await p.screenshot({
        path: "evidence/vitrine-home-" + width + ".jpg",
        quality: 91,
        fullPage: true,
      });
    }
    await p.locator('a[href="/vitrine/plans/"]').click();
    await p.waitForFunction(() => document.querySelector("canvas")?.width > 300);
    const input = p.locator('input[type="number"]');
    const list = [
      1,
      120,
      121,
      288000000,
      288000001,
      ...Array.from({ length: 5 }, (_, i) => [
        (i + 1) * 69120000000,
        (i + 1) * 69120000000 + 1,
      ]).flat(),
      plans,
    ];
    for (const [j, n] of list.entries()) {
      const item = plan(n),
        i = j === list.length - 1 ? 39 : j;
      await input.fill(String(n));
      await p.locator("select").selectOption(String(i));
      assert.equal(await p.locator(".open").getAttribute("href"), link(item.r, item.id, i));
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width);
    }
    if (width === 1440) {
      await p.evaluate(() => document.activeElement.blur());
      await p.screenshot({ path: "evidence/vitrine-finder.jpg", quality: 91, fullPage: true });
    }
    const [d] = await Promise.all([
      p.waitForEvent("download"),
      p.getByText("Save links", { exact: false }).click(),
    ]);
    const file = JSON.parse(fs.readFileSync(await d.path(), "utf8"));
    assert.equal(file.number, plans);
    assert.equal(file.sections.length, 40);
    const { r, id } = plan(plans);
    for (const [i, row] of file.sections.entries()) {
      assert.equal(row.url, link(r, id, i));
      assert.equal(row.label, worlds[r].labels[i]);
    }
    const [archive] = await Promise.all([p.waitForEvent("download"), p.locator(".zip").click()]);
    const { unzipSync, strFromU8 } = await import("fflate");
    const contents = unzipSync(fs.readFileSync(await archive.path()));
    assert.equal(Object.keys(contents).length, 42);
    assert.equal(strFromU8(contents["index.html"]), template(r, 239).join("P" + plans));
    assert.deepEqual(
      Buffer.from(contents["player.js"]),
      fs.readFileSync("static/vitrine/player.js"),
    );
    const entries = Object.keys(contents)
      .filter((x) => /^\d/.test(x))
      .sort();
    assert.equal(entries.length, 40);
    for (const [i, key] of entries.entries())
      assert.equal(strFromU8(contents[key]), template(r, 239, i).join("P" + plans));
    await p.locator(".open").click();
    await p.locator('main[data-active="39"]').waitFor();
    assert.equal(await p.locator("main > section").count(), 1);
    await p.goto(base + "plans/?piece=20001&section=9");
    await p.waitForFunction(() => document.querySelector("select")?.value === "8");
    assert.equal(await input.inputValue(), "20001");
    await input.fill("0");
    await p.getByRole("alert").waitFor();
    assert.equal(await p.locator(".open").count(), 0);
    views.push({
      width,
      height,
      verified: list.length,
      downloads: file.sections.length,
      html: entries.length,
    });
    await p.close();
  }
  assert.deepEqual(errors, []);
  console.log(views);
  if (!dev)
    fs.writeFileSync(
      "evidence/vitrine-finder.json",
      JSON.stringify(
        {
          browser: browser.version(),
          method:
            "Test site and series boundaries, download all 40 chapter links for the last plan, check all 40 HTML files, open the directory, restore a URL selection, and reject zero.",
          views,
          errors,
        },
        null,
        2,
      ) + "\n",
    );
} finally {
  await browser.close();
}
