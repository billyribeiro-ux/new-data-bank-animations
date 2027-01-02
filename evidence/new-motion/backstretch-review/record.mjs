// Record a silent Chrome screencast. Use timestamps for playback, never as an FPS benchmark.
import { chromium } from "playwright-core";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const temp = mkdtempSync(join(tmpdir(), "relay-screencast-"));
const out = process.env.OUT || temp;
mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  await p.goto("http://127.0.0.1:4524/atlas50/backstretch/");
  await p.waitForSelector("[data-ready]");
  await p.evaluate(() => document.fonts.ready);
  const c = await p.context().newCDPSession(p);
  const frames = [];
  c.on("Page.screencastFrame", ({ data, sessionId, metadata }) => {
    void c.send("Page.screencastFrameAck", { sessionId });
    const key = frames.length + ".jpg";
    writeFileSync(join(temp, key), Buffer.from(data, "base64"));
    frames.push({ key, time: metadata.timestamp });
  });
  await c.send("Page.startScreencast", {
    format: "jpeg",
    quality: 80,
    maxWidth: 960,
    maxHeight: 600,
    everyNthFrame: 2,
  });
  await p.waitForTimeout(1000);
  await p.locator(".speed").click();
  await p.locator(".speed").click();
  await p.locator(".play").click();
  await p.mouse.move(24, 135);
  await p.waitForFunction(
    () => document.querySelector(".play").textContent.includes("Replay"),
    null,
    { timeout: 42000 },
  );
  await p.waitForTimeout(700);
  await p.keyboard.press("End");
  await p.waitForTimeout(1300);
  for (let i = 0; i < 114; i++) {
    await p.mouse.wheel(0, -104);
    await p.waitForTimeout(49);
  }
  await p.waitForTimeout(1300);
  await c.send("Page.stopScreencast");
  console.log(
    temp,
    frames.length,
    frames.at(-1).time - frames[0].time,
    await p.evaluate(() => scrollY),
  );
  const list =
    frames
      .map(
        ({ key, time }, i) =>
          "file " + key + "\nduration " + (frames[i + 1] ? frames[i + 1].time - time : 0.5) + "\n",
      )
      .join("") +
    "file " +
    frames.at(-1).key +
    "\n";
  writeFileSync(join(temp, "sequence.txt"), list);
  execFileSync("ffmpeg", [
    "-v",
    "error",
    "-f",
    "concat",
    "-i",
    join(temp, "sequence.txt"),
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
    join(out, "walkthrough.mp4"),
  ]);
  console.log(out);
} finally {
  await b.close();
}
