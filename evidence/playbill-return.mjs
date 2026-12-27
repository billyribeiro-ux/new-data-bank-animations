import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
const wild = process.argv.includes("--wildlight"),
  gem = wild || process.argv.includes("--vitrine"),
  race = gem || process.argv.includes("--overdrive"),
  town = race || process.argv.includes("--cutaway"),
  night = process.argv.includes("--nocturne"),
  bank = wild
    ? "wildlight"
    : gem
      ? "vitrine"
      : race
        ? "overdrive"
        : town
          ? "cutaway"
          : night
            ? "nocturne"
            : "playbill";
const browser = await chromium.launch({ channel: "chrome" }),
  errors = [],
  results = [];
try {
  const compare = await browser.newPage();
  async function diff(a, b) {
    return compare.evaluate(
      async ([a, b]) => {
        const canvas = document.createElement("canvas"),
          ctx = canvas.getContext("2d", { willReadFrequently: true });
        async function read(b) {
          const im = new Image();
          im.src = "data:image/png;base64," + b;
          await im.decode();
          canvas.width = im.width;
          canvas.height = im.height;
          ctx.drawImage(im, 0, 0);
          return ctx.getImageData(0, 0, im.width, im.height).data;
        }
        const x = await read(a),
          y = await read(b);
        let total = 0,
          max = 0,
          changed = 0;
        for (let i = 0; i < x.length; i += 4) {
          const d = Math.max(
            Math.abs(x[i] - y[i]),
            Math.abs(x[i + 1] - y[i + 1]),
            Math.abs(x[i + 2] - y[i + 2]),
          );
          if (d > 0) changed++;
          max = Math.max(d, max);
          total += d;
        }
        return { changed, max, mean: (total * 4) / x.length };
      },
      [a, b],
    );
  }

  for (const id of [
    "9007199254740993",
    wild
      ? "1597399996853114634239999999999999"
      : gem
        ? "13311666640442621951999999999999"
        : race
          ? "110930555337021849599999999999"
          : town
            ? "924421294475182079999999999"
            : night
              ? "7703510787293183999999999"
              : "64195923227443199999999",
  ])
    for (const [width, height] of [
      [390, 844],
      [1440, 900],
    ]) {
      const p = await browser.newPage({ viewport: { width, height } });
      p.on("pageerror", (e) => errors.push(e.message));
      await p.goto("http://127.0.0.1:4480/" + bank + "/lab/?m=" + id + "&seed=3&time=0.46&p=0");
      await p.getByText("Motion " + (BigInt(id) + 1n) + " / Cut").waitFor();
      await p.waitForFunction(() => document.querySelector("canvas").width > 300);
      await p.evaluate(() => document.fonts.ready);
      const frame = async () =>
        (await p.locator(".stageview").screenshot({ type: "png" })).toString("base64");
      const a = await frame();
      async function set(time) {
        await p.getByLabel("Time", { exact: true }).fill(time);
        await p.evaluate(
          () =>
            new Promise((done) =>
              requestAnimationFrame(() => requestAnimationFrame(() => done(true))),
            ),
        );
        return frame();
      }
      const early = wild ? await diff(a, await set("2.12")) : undefined;
      const earlyReturn = wild ? await diff(a, await set("0.46")) : undefined;
      if (early && earlyReturn) {
        assert(early.changed > 0);
        assert(earlyReturn.mean < early.mean * 0.01);
      }
      const b = await set(wild ? "5.12" : "2.12"),
        c = await set("0.46");
      const forward = await diff(a, b),
        back = await diff(a, c);
      results.push({
        id,
        width,
        height,
        early,
        earlyReturn,
        forward,
        back,
        ratio: back.mean / forward.mean,
      });
      await p.close();
    }
  console.log(results, errors);
  assert.deepEqual(errors, []);
  assert.ok(results.every((x) => x.forward.mean > 1 && x.ratio < 0.01));
  fs.writeFileSync(
    "evidence/" + bank + "-return.json",
    JSON.stringify(
      {
        method: wild
          ? "Measure the original 0.46 to 2.12 second change and return, then measure a longer 0.46 to 5.12 second change and return for slow landscape motion. Retain early differences even below one unit on the 0–255 scale. Require both returns to differ by less than 1% of the corresponding forward change. Require mean forward change above one at 5.12 seconds."
          : "Production Chrome screenshots of the visible motion lab, with no canvas readback. On each fresh page compare the opening frame at 0.46 seconds to 2.12 seconds and back. Use mean absolute maximum channel difference per pixel. Repeat two motion IDs above the safe Number range at desktop and phone sizes.",
        browser: browser.version(),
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
