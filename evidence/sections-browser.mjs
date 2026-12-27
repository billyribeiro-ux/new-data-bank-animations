import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
const port = process.argv.includes("--dev") ? 4493 : 4480;
const base = "http://127.0.0.1:" + port;
const errors = [],
  runs = [];
try {
  for (const [width, height] of [
    [390, 844],
    [768, 1024],
    [1440, 900],
  ]) {
    const p = await b.newPage({
      viewport: { width, height },
      reducedMotion: "reduce",
      permissions: ["clipboard-read", "clipboard-write"],
    });
    p.setDefaultTimeout(10000);
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 160));
    });
    const preview = p.frameLocator("iframe");
    async function verify(j) {
      const section = preview.locator("main > section:not([inert])");
      await section.first().waitFor({ state: "visible" });
      await p.waitForFunction((n) => {
        const doc = document.querySelector("iframe")?.contentDocument;
        const active = doc?.querySelector("main > section:not([inert])");
        return (
          active &&
          ((active.dataset.scene !== undefined && Number(active.dataset.scene) === n) ||
            ([...doc.querySelectorAll("main > section")].indexOf(active) === n &&
              !!doc.documentElement.dataset.isolated))
        );
      }, j);
      assert.equal(await section.count(), 1);
      assert.equal(
        await preview
          .locator("main > nav:visible, main > header:visible, main > footer:visible")
          .count(),
        0,
      );
    }
    await p.goto(base + "/sections/");
    await preview.locator(".press canvas").waitFor();
    const banks = [
      "pleat",
      "relief",
      "cinema",
      "atlas",
      "original",
      "line",
      "prism",
      "hadal",
      "sidera",
      "florica",
      "calibre",
      "argile",
      "lumen",
      "trame",
      "strata",
      "flux",
      "meridian",
      "shoal",
      "alpine",
      "timber",
      "metro",
      "zenith",
      "loop",
      "quire",
      "rally",
      "forma",
      "spoke",
      "pivot",
      "medusa",
      "echo",
      "helix",
      "veil",
      "corolla",
      "orrery",
      "cove",
      "pines",
      "depot",
      "stack",
      "quay",
      "rotor",
      "apex",
      "spray",
      "vector",
      "bolt",
      "frost",
      "burn",
      "brio",
      "halo",
      "strand",
      "dial",
      "plume",
      "fold",
      "fells",
      "skerry",
      "erg",
      "taiga",
      "cinderfall",
      "boreal",
    ];
    const cases = [
      [2099999, 15],
      [179999, 4],
      [39999, 6],
      [3999, 8],
      [0, 2],
      [69119999, 17],
      [2303999999, 19],
      [73727999999, 21],
      [3981311999999, 23],
      [429981695999999, 25],
      ...Array.from({ length: 6 }, () => [7739670527999999, 27]),
      ...Array.from({ length: 6 }, () => [928760463359999999n, 29]),
      ...Array.from({ length: 6 }, () => [111451255603199999999n, 31]),
      ...Array.from({ length: 6 }, () => [13374150672383999999999n, 33]),
      ...Array.from({ length: 6 }, () => [1604898080686079999999999n, 35]),
      ...Array.from({ length: 6 }, () => [192587769682329599999999999n, 37]),
      ...Array.from({ length: 6 }, () => [23110532361879551999999999999n, 39]),
      ...Array.from({ length: 6 }, () => [2773263883425546239999999999999n, 41]),
    ];
    for (const [i, [id, j]] of cases.entries()) {
      await p.locator("aside select").first().selectOption(String(i));
      const input = p.getByLabel("Edition number");
      await input.fill("" + (BigInt(id) + 1n));
      await input.press("Tab");
      if (i >= 10) {
        await p.getByText("← Prev", { exact: true }).click();
        assert.equal(await input.inputValue(), String(id));
        await p.getByText("Next →", { exact: true }).click();
        assert.equal(await input.inputValue(), String(BigInt(id) + 1n));
      }
      await p.locator("aside select").last().selectOption(String(j));
      console.log(i, id, j);
      await verify(j);
      const src = await p.locator("iframe").getAttribute("src");
      assert.ok(src.endsWith("section=" + (j + 1)));
      await p.getByText("Copy embed", { exact: true }).click();
      await p.getByText("Embed copied").waitFor();
      const code = await p.evaluate(() => navigator.clipboard.readText());
      assert.ok(code.includes(src.replaceAll("&", "&amp;")));
      await p.getByText("+ Add to sequence").click();
      assert.equal(await p.locator(".row").count(), i + 1);
      assert.ok((await p.url()).includes("bank=" + banks[i]));
    }
    await p.getByLabel("Move up").last().click();
    await p
      .getByLabel("Move down")
      .nth(cases.length - 2)
      .click();
    await p.getByText("Share sequence").click();
    await p.getByText("Sequence copied").waitFor();
    const url = await p.evaluate(() => navigator.clipboard.readText());
    await p.goto("about:blank");
    await p.goto(url);
    await p.locator(".row").last().waitFor();
    assert.equal(await p.locator(".row").count(), 58);
    const [d] = await Promise.all([p.waitForEvent("download"), p.getByText("Save JSON").click()]);
    const items = JSON.parse(fs.readFileSync(await d.path(), "utf8"));
    assert.deepEqual(
      items.map((x) => String(x.id)),
      cases.map((t) => String(t[0])),
    );
    assert.deepEqual(
      items.map((x) => x.s),
      cases.map((t) => t[1]),
    );
    await p.getByText("Play ↗").click();
    for (const [i, [, j]] of cases.entries()) {
      console.log("play", i, j);
      await verify(j);
      if (i === 0) {
        await p.waitForTimeout(850);
        await p.mouse.move(width / 2, height / 2);
        await p.mouse.wheel(0, 350);
      } else if (i < 57) await p.getByRole("button", { name: "↓", exact: true }).click();
    }
    await p.getByText("Exit", { exact: true }).click();
    await p.getByLabel("Remove", { exact: true }).last().click();
    assert.equal(await p.locator(".row").count(), 57);
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
    runs.push({
      width,
      height,
      isolated: 58,
      embeds: 58,
      sequence: items.map((e) => e.key),
      json: true,
    });
    console.log(width, runs.at(-1));
    await p.close();
  }
  assert.deepEqual(errors, []);
  if (port === 4480)
    fs.writeFileSync(
      "evidence/sections-browser.json",
      JSON.stringify(
        {
          browser: b.version(),
          method:
            "Select one isolated chapter per collection. Check that only one section is active, navigation is hidden and embed URLs match. Add, reorder, share, reload, save JSON and play all sixteen, including a wheel step.",
          runs,
          errors,
        },
        null,
        2,
      ) + "\n",
    );
} finally {
  console.log(errors.slice(0, 4));
  await b.close();
}
