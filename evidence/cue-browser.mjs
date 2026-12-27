import assert from "node:assert/strict";
import fs from "node:fs";
import { chromium } from "playwright-core";
import { unzipSync } from "fflate";
import { hash, read, save } from "./relay-common.mjs";
import { extract, positionOfChapter } from "./cue-extract.mjs";
import { pathToFileURL } from "node:url";
import os from "node:os";
import { join } from "node:path";
const origin = "http://127.0.0.1:4480";
const tmp = fs.mkdtempSync(join(os.tmpdir(), "relay-check-"));
const browser = await chromium.launch({ channel: "chrome" });
const errors = [],
  sampled = [],
  inline = [],
  widths = [];
const p = await browser.newPage({ viewport: { width: 1260, height: 810 }, hasTouch: true });
p.on("pageerror", (err) => errors.push(err.message));
const go = async (path) => {
  await p.goto(origin + path);
  await p.locator(".stage").waitFor({ timeout: 12000 });
};
const until = async (n, scene, playing = false) =>
  p.waitForSelector(
    '.booth[data-cue="' + n + '"][data-scene="' + scene + '"][data-playing="' + playing + '"]',
    { timeout: 8500 },
  );
async function download() {
  const event = p.waitForEvent("download");
  await p.locator(".save").click();
  return unzipSync(fs.readFileSync(await (await event).path()));
}
try {
  await go("/relay/?volume=wildlight&folio=1&take=31&cue=34");
  await until(34, 1, true);
  await p.waitForTimeout(1540);
  await p.screenshot({ path: "evidence/cue-desktop.jpg", quality: 90 });
  await until(34, 1);
  await p.mouse.move(330, 295);
  const now = Date.now();
  await p.mouse.wheel(0, 400);
  await until(34, 2, true);
  await p.locator(".cue-art").waitFor();
  await until(34, 2);
  const elapsed = Date.now() - now;
  assert(elapsed >= 3500 && elapsed < 6000);
  await p.keyboard.press("ArrowUp");
  await until(34, 1);
  await p.setViewportSize({ width: 360, height: 776 });
  await p.locator(".trigger").click();
  await p.locator('[aria-label="Art scene"]').selectOption({ index: 4 });
  await p.locator('[aria-label="Title motion"]').selectOption({ index: 7 });
  await p.waitForTimeout(1450);
  await p.screenshot({ path: "evidence/cue-studio.jpg", quality: 92 });
  await p.locator(".play").click();
  await until(48, 1, true);
  await p.waitForTimeout(1510);
  await p.screenshot({ path: "evidence/cue-phone.jpg", quality: 90 });
  assert.equal(new URL(p.url()).searchParams.get("cue"), "48");
  await until(48, 1);
  await p.getByRole("link", { name: /Solo section/ }).click();
  await until(48, 1);
  const zip = await download();
  const expected = extract((2332800000n + 30n) * 100n + 48n);
  assert.equal(Object.keys(zip).length, 44);
  for (const [name, data] of Object.entries(zip))
    assert.equal(hash(data), hash(expected.files[name]));
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.getByRole("link", { name: /Full journey/ }).click();
  await until(48, 1);
  await p.keyboard.press("ArrowRight");
  await until(48, 2);
  assert.equal(await p.locator(".cue-art").count(), 0);
  for (const width of [320, 360, 390, 768, 1280]) {
    await p.setViewportSize({ width, height: 810 });
    const overflow = await p.evaluate(() =>
      [...document.querySelectorAll("nav,header,.booth")].map(
        (el) => el.scrollWidth - el.clientWidth,
      ),
    );
    assert(
      overflow.every((x) => x <= 1),
      JSON.stringify({ width, overflow }),
    );
    widths.push(width);
  }
  await p.goto(origin + "/relay/?cue=101");
  await p.getByText(/outside the library/).waitFor();
  await p.emulateMedia({ reducedMotion: "no-preference" });
  await go("/relay/?bank=cinema&edition=1&take=38&section=5&cue=64");
  await until(64, 5, true);
  await until(64, 5);
  const live = await download();
  for (const [file, bytes] of Object.entries(live)) {
    const text = new TextDecoder().decode(bytes);
    assert(text.includes("cue=64") && text.includes("take=38"));
    if (file !== "index.html") assert(text.includes("section=" + Number(file.slice(8, 10))));
  }
  console.log("Playback and exports passed");
  await p.emulateMedia({ reducedMotion: "reduce" });
  for (const row of read("relay-positions").urls.filter((r) => !r.physical && r.chapter)) {
    const cue = (sampled.length % 100) + 1;
    const url = row.url + "&cue=" + cue;
    await go(url);
    await p.frameLocator("iframe").locator("body").waitFor({ state: "attached", timeout: 8000 });
    assert.equal(p.frames()[1].url(), origin + row.original);
    assert.equal(await p.locator(".booth").getAttribute("data-cue"), String(cue));
    sampled.push(url);
  }
  await p.context().setOffline(true);
  for (const position of [1n, 9331200000000n, 9331200000001n, 9573120000000n]) {
    const [n, s] = positionOfChapter(position),
      { files, cue, take } = extract(n, s);
    const file = join(tmp, position + ".html");
    fs.writeFileSync(file, Object.values(files)[0]);
    await p.goto(pathToFileURL(file).href);
    await until(cue, s);
    assert.equal(await p.locator(".booth").getAttribute("data-take"), String(take));
    inline.push({ position: String(position), n: String(n), s, cue, take });
  }
  assert.deepEqual(errors, []);
  save("cue-browser", {
    method:
      "Production Chrome checks for a wheel transition, keyboard reversal, cue editing, solo and journey navigation, reduced motion, responsive layout and both ZIP formats. First and last configured chapter in each bank checked by iframe URL. Four inline exports tested offline.",
    elapsed,
    widths,
    offlineFiles: Object.keys(zip).length,
    liveFiles: Object.keys(live).length,
    sampled,
    inline,
    errors,
  });
  console.log(elapsed, sampled.length, inline.length);
} finally {
  await browser.close();
  fs.rmSync(tmp, { force: true, recursive: true });
}
