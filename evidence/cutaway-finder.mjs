import { chromium } from "playwright-core";
import { registerHooks } from "node:module";
import assert from "node:assert/strict";
import fs from "node:fs";
const hooks = registerHooks({
  resolve: (s, c, f) => f(s.startsWith(".") && !s.endsWith(".ts") ? s + ".ts" : s, c),
});
const { plans, plan, link, worlds } = await import("../src/lib/cutaway/catalog.ts");
hooks.deregister();
const dev = process.argv.includes("--dev"),
  base = "http://127.0.0.1:" + (dev ? "4494" : "4480") + "/cutaway/";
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
    if (dev && width === 1440) await p.screenshot({ path: "/private/tmp/c-home.jpg" });
    await p.locator('a[href="/cutaway/plans/"]').click();
    await p.waitForFunction(() => document.querySelector("canvas")?.width > 300);
    const input = p.locator('input[type="number"]');
    const list = [
      1,
      20000,
      20001,
      4800000,
      4800001,
      9600000,
      9600001,
      14400000,
      14400001,
      19200000,
      19200001,
      24000000,
      24000001,
      plans,
    ];
    for (const [j, n] of list.entries()) {
      const item = plan(n),
        i = j === list.length - 1 ? 35 : j;
      await input.fill(String(n));
      await p.locator("select").selectOption(String(i));
      assert.equal(await p.locator(".open").getAttribute("href"), link(item.r, item.id, i));
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width);
    }
    if (dev && width === 1440) await p.screenshot({ path: "/private/tmp/c-plan.jpg" });
    const [d] = await Promise.all([
      p.waitForEvent("download"),
      p.getByText("Save links", { exact: false }).click(),
    ]);
    const file = JSON.parse(fs.readFileSync(await d.path(), "utf8"));
    assert.equal(file.number, plans);
    assert.equal(file.sections.length, 36);
    const { r, id } = plan(plans);
    for (const [i, row] of file.sections.entries()) {
      assert.equal(row.url, link(r, id, i));
      assert.equal(row.label, worlds[r].labels[i]);
    }
    await p.locator(".open").click();
    await p.locator('main[data-active="35"]').waitFor();
    assert.equal(await p.locator("main > section").count(), 1);
    await p.goto(base + "plans/?plan=20001&section=9");
    await p.waitForFunction(() => document.querySelector("select")?.value === "8");
    assert.equal(await input.inputValue(), "20001");
    await input.fill("0");
    await p.getByRole("alert").waitFor();
    assert.equal(await p.locator(".open").count(), 0);
    views.push({ width, height, verified: list.length, downloads: file.sections.length });
    await p.close();
  }
  assert.deepEqual(errors, []);
  console.log(views);
  if (!dev)
    fs.writeFileSync(
      "evidence/cutaway-finder.json",
      JSON.stringify(
        {
          browser: browser.version(),
          method:
            "Test site and district boundaries, download all 36 chapter links for the last plan, open credits, restore a URL selection, and reject zero.",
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
