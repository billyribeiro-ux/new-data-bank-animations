import { writeLensReport } from "./write-lens-report.mjs";
import assert from "node:assert/strict";
import { spawn, execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, existsSync } from "node:fs";
import { once } from "node:events";
import { chromium } from "playwright-core";
import { sites } from "../src/lib/lens/editorial/index.ts";

const origin = "http://127.0.0.1:4520",
  out = "build/offline/lens-recordings";
const viewport = { width: 800, height: 450 },
  fps = 24;
mkdirSync(out, { recursive: true });
const workers = Number(process.env.LENS_WORKERS ?? 8);
const reportPath = "evidence/lens-record.json";
const results = process.argv.includes("--resume")
  ? JSON.parse(readFileSync(reportPath, "utf8")).results.filter(
      (r) =>
        existsSync(r.path) &&
        r.sha256 === createHash("sha256").update(readFileSync(r.path)).digest("hex"),
    )
  : [];
const prior = new Set(results.map((s) => s.url));
const queue = sites
  .filter((s) => !prior.has(origin + "/lens/" + s.slug + "/"))
  .sort((a, b) => a.variant - b.variant);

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
  assert(+probe.duration >= 7 && +probe.duration < 18);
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
    await page.goto(url.replace(origin, process.env.LENS_HOST ?? origin));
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
    await session.send("Page.startScreencast", { format: "jpeg", quality: 87, everyNthFrame: 1 });
    await page.waitForTimeout(480);
    const began = performance.now();
    let total = 0;
    for (;;) {
      const u = Math.min(1, (performance.now() - began) / 7400);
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
    for (let k = 0; k < 15; k++) {
      await page.waitForTimeout(180);
      const pos = await page.evaluate(() => Number(document.querySelector("canvas").dataset.p));
      if (pos >= 22.999) break;
      if (k >= 3) await page.mouse.wheel(0, Math.min(410, (23 - pos) * viewport.height));
    }
    await page.waitForFunction(
      () => Number(document.querySelector("canvas").dataset.p) >= 22.999,
      null,
      { timeout: 2200 },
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
    if (results.length % 10 === 0) await checkpoint();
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
// Serialize writes so a slower checkpoint cannot overwrite a newer one.
let pending = Promise.resolve();
function checkpoint() {
  const ordered = results.toSorted((a, b) => a.url.localeCompare(b.url));
  const totalBytes = ordered.reduce((n, s) => n + s.bytes, 0);
  assert(totalBytes < 4000000000);
  const report = {
    chrome: browser.version(),
    viewport,
    workers,
    totalBytes,
    method:
      "Chrome compositor with normal motion. Trusted browser wheel input traverses all 24 stops in a fast continuous pass. H.264 at 24 fps resamples wall-clock compositor timestamps. Callback intervals include concurrent capture and encoding load.",
    results: ordered,
  };
  pending = pending.then(() => writeLensReport(reportPath, report));
  return pending;
}
try {
  await Promise.all(Array.from({ length: workers }, worker));
  await checkpoint();
  assert.equal(results.length, 500);
  assert.equal(new Set(results.map((r) => r.sha256)).size, 500);
} finally {
  await browser.close();
}
