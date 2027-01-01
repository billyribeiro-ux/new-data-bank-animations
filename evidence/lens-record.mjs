import assert from "node:assert/strict";
import { spawn, execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { once } from "node:events";
import { chromium } from "playwright-core";
import { sites } from "../src/lib/lens/editorial/index.ts";

const origin = "http://127.0.0.1:4520",
  out = "build/offline/lens-recordings";
const viewport = { width: 960, height: 540 },
  fps = 24;
mkdirSync(out, { recursive: true });
const queue = sites.filter((s) => s.variant === 0),
  results = [];
assert.equal(queue.length, 20);

// Sample the real browser compositor at wall-clock times. An output frame may
// repeat when the tab paints slowly. Report source and encoded counts separately.
async function encode(frames, path) {
  const proc = spawn(
    "ffmpeg",
    [
      "-nostdin",
      "-hide_banner",
      "-loglevel",
      "error",
      "-y",
      "-f",
      "mjpeg",
      "-framerate",
      String(fps),
      "-i",
      "pipe:0",
      "-an",
      "-c:v",
      "libx264",
      "-threads",
      "3",
      "-crf",
      "18",
      "-maxrate",
      "4800k",
      "-bufsize",
      "3600k",
      "-preset",
      "veryfast",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      path,
    ],
    { stdio: ["pipe", "ignore", "inherit"] },
  );
  const closed = once(proc, "close");
  const used = new Set();
  let i = 0;
  for (let k = 0; k / fps <= frames.at(-1).time - frames[0].time; k++) {
    const now = frames[0].time + k / fps;
    while (i + 1 < frames.length && frames[i + 1].time <= now) i++;
    used.add(i);
    if (!proc.stdin.write(frames[i].jpeg)) await once(proc.stdin, "drain");
  }
  proc.stdin.end();
  assert.equal((await closed)[0], 0);
  const probe = JSON.parse(
    execFileSync(
      "ffprobe",
      [
        "-v",
        "error",
        "-of",
        "json",
        "-show_entries",
        "stream=codec_name,width,height,avg_frame_rate,duration,nb_frames",
        path,
      ],
      { encoding: "utf8" },
    ),
  ).streams[0];
  assert.equal(probe.width, viewport.width);
  assert.equal(probe.height, viewport.height);
  assert.equal(probe.codec_name, "h264");
  assert(+probe.duration >= 10 && +probe.duration < 18);
  const bytes = readFileSync(path);
  return {
    probe,
    sourceFrames: frames.length,
    usedFrames: used.size,
    bytes: bytes.length,
    sha256: createHash("sha256").update(bytes).digest("hex"),
  };
}

const browser = await chromium.launch({ channel: "chrome" });
async function record(site) {
  const page = await browser.newPage({
    viewport,
    deviceScaleFactor: 1,
    reducedMotion: "no-preference",
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const url = origin + "/lens/" + site.slug + "/";
  const frames = [];
  try {
    await page.goto(url);
    await page.waitForSelector("[data-ready=true][data-engine=lenis][data-kind=webgl]");
    await page.mouse.move(712, 254);
    const distance = await page.evaluate(async () => {
      await document.fonts.ready;
      const el = document.querySelector("[data-index]");
      const stats = (window.metrics = { indices: [+el.dataset.index], wheel: 0, deltas: [] });
      new MutationObserver(() => stats.indices.push(+el.dataset.index)).observe(el, {
        attributes: true,
        attributeFilter: ["data-index"],
      });
      addEventListener(
        "wheel",
        (e) => {
          if (e.isTrusted) stats.wheel++;
        },
        { passive: true },
      );
      let t = performance.now();
      const tick = (now) => {
        if (now > t) stats.deltas.push(now - t);
        t = now;
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      return el.offsetHeight - innerHeight;
    });
    assert(distance > 0);
    const session = await page.context().newCDPSession(page);
    session.on("Page.screencastFrame", ({ sessionId, data, metadata }) => {
      void session.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
      if (metadata.timestamp)
        frames.push({ time: metadata.timestamp, jpeg: Buffer.from(data, "base64") });
    });
    await session.send("Page.startScreencast", { format: "jpeg", quality: 91, everyNthFrame: 1 });
    await page.waitForTimeout(480);
    const began = performance.now();
    let total = 0;
    for (;;) {
      const u = Math.min(1, (performance.now() - began) / 10500);
      const desired =
        ((u - (0.24 * Math.sin(2 * Math.PI * u)) / (2 * Math.PI)) * distance * 1.008) / 0.89;
      if (desired - total >= 1) {
        await page.mouse.wheel(0, desired - total);
        total = desired;
      }
      if (u >= 1) break;
      await page.waitForTimeout(11);
    }
    // Allow the natural Lenis easing and the final section snap to settle.
    await page.waitForFunction(
      () => Number(document.querySelector("canvas").dataset.p) >= 22.999,
      null,
      { timeout: 3500 },
    );
    await page.waitForTimeout(580);
    await session.send("Page.stopScreencast");
    const stats = await page.evaluate(() => {
      const { indices, wheel, deltas } = window.metrics;
      const sorted = deltas.toSorted((a, b) => a - b);
      return {
        chapters: [...new Set(indices)],
        trustedWheelEvents: wheel,
        animationFrameIntervals: sorted.length,
        p95IntervalMs: +sorted[Math.floor(0.95 * sorted.length)].toFixed(2),
        intervalsOver50ms: sorted.filter((t) => t > 50).length,
        lastPosition: +document.querySelector("canvas").dataset.p,
      };
    });
    await session.detach();
    assert.deepEqual(errors, []);
    assert.deepEqual(
      stats.chapters,
      Array.from({ length: 24 }, (_, i) => i + 1),
    );
    assert(stats.trustedWheelEvents > 0);
    assert(frames.length > 30);
    frames.sort((a, b) => a.time - b.time);
    const path = out + "/" + site.slug + ".mp4";
    return { group: site.group, url, path, ...stats, ...(await encode(frames, path)) };
  } finally {
    await page.close();
  }
}
async function worker() {
  while (queue.length) {
    const s = queue.shift();
    let row;
    try {
      row = await record(s);
    } catch (error) {
      console.warn(s.slug, error.message);
      row = await record(s);
    }
    results.push(row);
    console.log(
      results.length,
      s.slug,
      row.probe.duration,
      row.sourceFrames,
      row.usedFrames,
      row.bytes,
    );
  }
}
try {
  await Promise.all([worker(), worker()]);
  results.sort((a, b) => a.group - b.group);
  const totalBytes = results.reduce((n, s) => n + s.bytes, 0);
  assert.equal(results.length, 20);
  assert(totalBytes < 250000000);
  const report = {
    chrome: browser.version(),
    viewport,
    totalBytes,
    method:
      "Chrome compositor capture with normal motion, trusted Playwright wheel events and Lenis. One accelerated traversal per discipline. H.264 at 24 fps resamples compositor timestamps. The output frame rate is not a performance measurement. Animation frame intervals were observed during capture with two workers.",
    results,
  };
  writeFileSync("evidence/lens-record.json", JSON.stringify(report, null, 2) + "\n");
} finally {
  await browser.close();
}
