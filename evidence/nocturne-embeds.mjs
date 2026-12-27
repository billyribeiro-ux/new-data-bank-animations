import { chromium } from "playwright-core";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import fs from "node:fs";
import assert from "node:assert/strict";
const root = fs.mkdtempSync(join(tmpdir(), "nocturne-embeds-")),
  browser = await chromium.launch({ channel: "chrome" }),
  errors = [];
try {
  const rooms = fs.readdirSync("evidence/nocturne-sections").sort();
  const results = await Promise.all(
    rooms.map(async (bank) => {
      const dir = join(root, bank);
      const sample = fs
        .readFileSync("evidence/nocturne-sections/" + bank + "/01-prelude.csv", "utf8")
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
      assert.equal(items.length, 34);
      fs.writeFileSync(join(dir, "sections.jsonl"), out);
      const p = await browser.newPage({
        viewport: { width: 1024, height: 680 },
        reducedMotion: "reduce",
      });
      p.on("pageerror", (e) => errors.push(e.message));
      for (const [i, item] of items.entries()) {
        await p.goto(pathToFileURL(join(dir, item.file)).href);
        assert.equal(await p.locator("iframe").getAttribute("src"), item.url);
        const frame = p.frameLocator("iframe");
        const section = frame.locator("main[data-nocturne] > section:not([inert])");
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
    join(root, "README.txt"),
    "Open an HTML file in a browser while the animation preview is running at http://127.0.0.1:4480/. Each file embeds one live section. The JSONL files list addresses, motion IDs and filenames. Run the section exporter with --origin to use a different host.\n",
  );
  const zip = resolve("evidence/nocturne-embeds.zip");
  const entries = [
    "README.txt",
    ...rooms.flatMap((b) =>
      fs
        .readdirSync(join(root, b))
        .sort()
        .map((f) => b + "/" + f),
    ),
  ];
  for (const file of entries)
    fs.utimesSync(
      join(root, file),
      new Date("2000-01-01T00:00:00Z"),
      new Date("2000-01-01T00:00:00Z"),
    );
  const zipped = execFileSync("zip", ["-Xq", "-", ...entries], {
    cwd: root,
    env: { ...process.env, TZ: "UTC" },
  });
  fs.writeFileSync(zip, zipped);
  execFileSync("unzip", ["-tq", zip]);
  fs.writeFileSync(
    "evidence/nocturne-embeds.json",
    JSON.stringify(
      {
        browser: browser.version(),
        method:
          "Open each exported HTML wrapper as a local file. Check the frame source, displayed chapter, label, absence of gallery navigation and wrapper height. Test ZIP integrity.",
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
