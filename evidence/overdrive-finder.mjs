import { chromium } from "playwright-core";
import { registerHooks } from "node:module";
import assert from "node:assert/strict";
import fs from "node:fs";
const hooks = registerHooks({
  resolve: (s, c, f) => f(s.startsWith(".") && !s.endsWith(".ts") ? s + ".ts" : s, c),
});
const { plans, plan, link, worlds } = await import("../src/lib/overdrive/catalog.ts");
hooks.deregister();
const dev = process.argv.includes("--dev"),
  base = "http://127.0.0.1:" + (dev ? "4494" : "4480") + "/overdrive/";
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
    await p.waitForFunction(() => document.querySelector(".start").textContent.includes("Frost"));
    await p.locator(".grid a").first().focus();
    if (!dev && width !== 768) {
      await p.evaluate(() => Promise.all([...document.images].map((im) => im.decode())));
      await p.screenshot({
        path: "evidence/overdrive-home-" + width + ".jpg",
        quality: 91,
        fullPage: true,
      });
    }
    await p.locator('a[href="/overdrive/plans/"]').click();
    await p.waitForFunction(() => document.querySelector("canvas")?.width > 300);
    const input = p.locator('input[type="number"]');
    const list = [
      1,
      120,
      121,
      2400000,
      2400001,
      ...Array.from({ length: 5 }, (_, i) => [(i + 1) * 576000000, (i + 1) * 576000000 + 1]).flat(),
      plans,
    ];
    for (const [j, n] of list.entries()) {
      const item = plan(n),
        i = j === list.length - 1 ? 37 : j;
      await input.fill(String(n));
      await p.locator("select").selectOption(String(i));
      assert.equal(await p.locator(".open").getAttribute("href"), link(item.r, item.id, i));
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width);
    }
    if (!dev && width === 1440) {
      await p.evaluate(() => document.activeElement.blur());
      await p.screenshot({ path: "evidence/overdrive-finder.jpg", quality: 91, fullPage: true });
    }
    const [d] = await Promise.all([
      p.waitForEvent("download"),
      p.getByText("Save links", { exact: false }).click(),
    ]);
    const file = JSON.parse(fs.readFileSync(await d.path(), "utf8"));
    assert.equal(file.number, plans);
    assert.equal(file.sections.length, 38);
    const { r, id } = plan(plans);
    for (const [i, row] of file.sections.entries()) {
      assert.equal(row.url, link(r, id, i));
      assert.equal(row.label, worlds[r].labels[i]);
    }
    const [archive] = await Promise.all([p.waitForEvent("download"), p.locator(".zip").click()]);
    const { unzipSync, strFromU8 } = await import("fflate");
    const entries = Object.entries(unzipSync(fs.readFileSync(await archive.path())));
    assert.equal(entries.length, 38);
    entries
      .sort(([a], [b]) => a.localeCompare(b))
      .forEach(([, bytes], i) =>
        assert(
          strFromU8(bytes)
            .replaceAll("&amp;", "&")
            .includes(link(r, id, i)),
        ),
      );
    const { sectionHTML } = await import("./section-html.mjs");
    const { edition } = await import("../src/lib/overdrive/catalog.ts");
    for (const [i, [, bytes]] of entries.entries()) {
      assert.equal(
        strFromU8(bytes),
        sectionHTML({
          title: edition(r, id).title,
          label: worlds[r].labels[i],
          url: new URL(link(r, id, i), base).href,
        }),
      );
    }
    await p.locator(".open").click();
    await p.locator('main[data-active="37"]').waitFor();
    assert.equal(await p.locator("main > section").count(), 1);
    await p.goto(base + "plans/?run=20001&section=9");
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
      "evidence/overdrive-finder.json",
      JSON.stringify(
        {
          browser: browser.version(),
          method:
            "Test site and series boundaries, download all 38 chapter links for the last plan, check all 38 HTML files, open the directory, restore a URL selection, and reject zero.",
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
