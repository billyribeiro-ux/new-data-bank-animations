// Silent browser captures. Timing measurements are separate from the recording runs.
import { chromium } from "playwright-core";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { mkdtempSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const base = process.env.BASE || "http://127.0.0.1:4526/";
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const cdp = await page.context().newCDPSession(page);
const pause = (ms) => page.waitForTimeout(ms);
const glide = (n, duration) =>
  page.evaluate(
    async ([id, d]) => {
      const here = scrollY,
        to = document.getElementById("s" + id).getBoundingClientRect().top + here;
      const start = performance.now();
      let t = 0;
      while (t < 1) {
        const now = await new Promise(requestAnimationFrame);
        t = Math.min(1, (now - start) / d);
        scrollTo(0, here + (to - here) * (t * t * (3 - 2 * t)));
      }
    },
    [n, duration],
  );
const study = async (dir, path, perform) => {
  if (process.argv.length > 2 && !process.argv.slice(2).includes(dir)) return;
  const temp = mkdtempSync(join(tmpdir(), "desk-film-"));
  const pictures = [];
  await page.goto(base + path);
  await page.waitForSelector("[data-ready=yes],[data-ready=true]");
  await page.evaluate(() => document.fonts.ready);
  await pause(350);
  const frame = ({ sessionId, metadata, data }) => {
    void cdp.send("Page.screencastFrameAck", { sessionId });
    const key = pictures.length + ".jpg";
    writeFileSync(join(temp, key), Buffer.from(data, "base64"));
    pictures.push({ key, time: metadata.timestamp });
  };
  cdp.on("Page.screencastFrame", frame);
  await cdp.send("Page.startScreencast", {
    format: "jpeg",
    quality: 78,
    maxWidth: 896,
    maxHeight: 560,
    everyNthFrame: 2,
  });
  await pause(520);
  await perform();
  await pause(600);
  await cdp.send("Page.stopScreencast");
  cdp.off("Page.screencastFrame", frame);
  const list =
    pictures
      .map(
        (f, i) =>
          "file " +
          f.key +
          "\nduration " +
          (pictures[i + 1] ? pictures[i + 1].time - f.time : 0.55) +
          "\n",
      )
      .join("") +
    "file " +
    pictures.at(-1).key +
    "\n";
  writeFileSync(join(temp, "frames.txt"), list);
  execFileSync("ffmpeg", [
    "-y",
    "-v",
    "error",
    "-f",
    "concat",
    "-i",
    join(temp, "frames.txt"),
    "-vf",
    "fps=25",
    "-pix_fmt",
    "yuv420p",
    "-crf",
    "24",
    "-preset",
    "fast",
    "-c:v",
    "libx264",
    "-movflags",
    "+faststart",
    "evidence/new-motion/" + dir + "/review.mp4",
  ]);
  console.log(dir, pictures.length);
};
try {
  await study("F013", "backstretch-pass/", async () => {
    await page.locator(".play").click();
    await page.waitForFunction(
      () => document.querySelector(".play").textContent.includes("Replay"),
      null,
      { timeout: 15500 },
    );
    await pause(460);
    await glide(1, 3900);
  });
  await study("F063", "carbon/", async () => {
    await glide(2, 880);
    await page.locator(".objects button").last().click();
    await pause(360);
    await glide(4, 1350);
    await page.locator(".tag").click();
    await pause(400);
    await glide(7, 1900);
    await pause(450);
    await page.locator("input[type=text]").pressSequentially("Olive camera", { delay: 90 });
    await page.locator("input[type=range]").focus();
    await page.keyboard.press("Home");
    await pause(440);
    await page.keyboard.press("End");
    await pause(650);
    await glide(10, 1650);
    await page.locator(".cards button").last().click();
    await pause(470);
    await glide(11, 720);
    await page.locator("#s11 button").click();
    await pause(510);
    await glide(13, 1200);
    await page.locator(".punch button").nth(3).click();
    await glide(14, 760);
    await pause(460);
    await glide(15, 750);
  });
  await study("F015", "atlas50/return-address/", async () => {
    await glide(6, 3200);
    await page.locator(".choice button").last().click();
    await pause(400);
    await glide(20, 7400);
    await pause(550);
    await glide(1, 4300);
  });
  await study("F016", "atlas50/dress-circle/", async () => {
    await page.locator("[data-chair=E5]").click();
    await pause(650);
    await glide(2, 1900);
    await pause(550);
    await glide(1, 1700);
    await page.locator("[data-chair=J6]").click();
    await pause(550);
    await glide(2, 1800);
  });
  await study("F006/broadsheet", "broadsheet/", async () => {
    await glide(2, 1400);
    await pause(500);
    await glide(5, 1600);
    await pause(250);
    await page.locator("#s5 input").first().focus();
    await page.keyboard.press("Home");
    await pause(360);
    await page.keyboard.press("End");
    await glide(11, 2900);
    await page.locator("#s11 button").first().click();
    await pause(1150);
    await glide(12, 1200);
  });
} finally {
  await browser.close();
}
