import { chromium } from "playwright-core";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { unzipSync, strFromU8 } from "fflate";
import fs from "node:fs";
import assert from "node:assert/strict";
const root = fs.mkdtempSync(join(tmpdir(), "wildlight-embeds-")),
  browser = await chromium.launch({ channel: "chrome" }),
  errors = [];
try {
  const rooms = fs.readdirSync("evidence/wildlight-sections").sort();
  const results = await Promise.all(
    rooms.map(async (bank) => {
      const dir = join(root, bank);
      const archive = unzipSync(fs.readFileSync("evidence/wildlight-" + bank + ".zip"));
      const sample = fs
        .readFileSync("evidence/wildlight-sections/" + bank + "/01-prelude.csv", "utf8")
        .split("\n")[1]
        .split('","')[2];
      const out = execFileSync(
        process.execPath,
        ["evidence/sections.mjs", "--bank", bank, "--edition", sample, "--output-dir", dir],
        { encoding: "utf8" },
      );
      const items = out
        .trim()
        .split("\n")
        .map((line) => JSON.parse(line));
      assert.equal(items.length, 42);
      fs.writeFileSync(join(dir, "sections.jsonl"), out);
      const p = await browser.newPage({
        viewport: { width: 1024, height: 680 },
        reducedMotion: "reduce",
      });
      p.on("pageerror", (e) => errors.push(e.message));
      for (const [i, item] of items.entries()) {
        const slug = new URL(item.url).pathname.split("/").filter(Boolean).at(-1);
        const name = slug + "/" + item.file.split("-").slice(2).join("-");
        assert.equal(fs.readFileSync(join(dir, item.file), "utf8"), strFromU8(archive[name]));
        await p.goto(pathToFileURL(join(dir, item.file)).href);
        assert.equal(await p.locator("iframe").getAttribute("src"), item.url);
        const frame = p.frameLocator("iframe");
        const section = frame.locator("main[data-wildlight] > section:not([inert])");
        await section
          .locator("canvas")
          .first()
          .waitFor()
          .catch((e) => {
            throw Error(
              item.url +
                " " +
                p
                  .frames()
                  .map((f) => f.url())
                  .join(" ") +
                " " +
                e.message,
            );
          });
        await frame.locator('main[data-active="' + i + '"]').waitFor();
        assert.equal(await section.getAttribute("aria-label"), item.label);
        assert.equal(await frame.locator("main > section").count(), 1);
        assert.equal(await frame.locator("nav,footer").count(), 0);
        assert.equal(await p.evaluate(() => document.body.scrollHeight), 680);
      }
      await p.close();
      console.log(bank, items.length);
      return { bank, edition: sample, checked: items.length };
    }),
  );
  assert.deepEqual(errors, []);
  assert.equal(results.length, 6);
  fs.writeFileSync(
    "evidence/wildlight-embeds.json",
    JSON.stringify(
      {
        browser: browser.version(),
        method:
          "Compare all 42 chapter files for one site per series with the archived HTML, then open these files in Chrome. Check the frame source, displayed chapter, label, absence of gallery navigation and wrapper height.",
        results,
        errors,
      },
      null,
      2,
    ) + "\n",
  );
} finally {
  await browser.close();
}
