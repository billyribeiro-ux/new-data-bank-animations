import { chromium } from "playwright-core";
import { execFile, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, statfsSync, writeFileSync, mkdirSync } from "node:fs";
import { once } from "node:events";
import { promisify } from "node:util";
import assert from "node:assert/strict";
import { sites } from "../src/lib/lens/editorial/index.ts";

const output = "build/offline/lens-recordings",
  host = "http://127.0.0.1:4520",
  report = "evidence/lens-compact.json";
const viewport = { width: 640, height: 360 };
mkdirSync(output, { recursive: true });
const hash = (path) => createHash("sha256").update(readFileSync(path)).digest("hex");
const safeDisk = () => {
  const fs = statfsSync(output);
  assert(fs.bavail * fs.bsize > 800000000, "Low disk space");
};
safeDisk();
const run = promisify(execFile);
const queue = sites.filter((s) => s.variant !== 0).sort((a, b) => a.variant - b.variant);
assert.equal(queue.length, 480);
assert.equal(new Set(sites.map((s) => s.slug)).size, 500);
const results =
  process.argv.includes("--resume") && existsSync(report)
    ? JSON.parse(readFileSync(report, "utf8")).results.filter(
        (row) => existsSync(row.path) && hash(row.path) === row.sha256,
      )
    : [];
const prior = new Set(results.map((row) => row.url));
const browser = await chromium.launch({ channel: "chrome" });
function checkpoint() {
  const ordered = results.toSorted((a, b) => a.id - b.id);
  const totalBytes = ordered.reduce((n, s) => n + s.bytes, 0);
  assert(totalBytes < 600000000);
  writeFileSync(
    report,
    JSON.stringify(
      {
        method:
          "Synthetic held-scroll contact reels, retimed to 84 frames at 12 fps. Each stop checks the heading, section number and painted position in a live WebGL page. Captured via Chrome compositor. Timing is for review and does not measure playback speed.",
        chrome: browser.version(),
        viewport,
        totalBytes,
        projects: ordered.length,
        titleStops: ordered.reduce((n, r) => n + r.titleStops, 0),
        results: ordered,
      },
      null,
      2,
    ) + "\n",
  );
}
async function encode(frames, path) {
  const proc = spawn(
    "ffmpeg",
    [
      "-nostdin",
      "-loglevel",
      "error",
      "-y",
      "-f",
      "mjpeg",
      "-framerate",
      "12",
      "-i",
      "pipe:0",
      "-an",
      "-c:v",
      "libx264",
      "-threads",
      "1",
      "-crf",
      "25",
      "-preset",
      "veryfast",
      "-maxrate",
      "920k",
      "-bufsize",
      "700k",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      path,
    ],
    { stdio: ["pipe", "ignore", "inherit"] },
  );
  const close = once(proc, "close");
  const used = new Set();
  for (let f = 0; f < 84; f++) {
    const i = Math.round((f * (frames.length - 1)) / 83);
    used.add(i);
    if (!proc.stdin.write(frames[i])) await once(proc.stdin, "drain");
  }
  proc.stdin.end();
  assert.equal((await close)[0], 0);
  const { stdout } = await run("ffprobe", [
    "-v",
    "error",
    "-of",
    "json",
    "-show_entries",
    "stream=codec_name,width,height,avg_frame_rate,duration,nb_frames:format=size",
    path,
  ]);
  const {
    streams: [probe],
    format,
  } = JSON.parse(stdout);
  assert.equal(probe.codec_name, "h264");
  assert.equal(probe.nb_frames, "84");
  assert.equal(probe.width, 640);
  assert.equal(probe.height, 360);
  assert.equal(Number(probe.duration), 7);
  return { probe, bytes: +format.size, sha256: hash(path), usedFrames: used.size };
}

async function record(page, session, s, url, slow) {
  const frames = [];
  const errors = [];
  const onError = (e) => errors.push(e.message);
  page.on("pageerror", onError);
  const read = ({ sessionId, data }) => {
    void session.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
    frames.push(Buffer.from(data, "base64"));
  };
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("[data-ready=true][data-engine=lenis][data-kind=webgl]", {
    timeout: 10000,
  });
  await page.evaluate(() => document.fonts.ready);
  session.on("Page.screencastFrame", read);
  await session.send("Page.startScreencast", { format: "jpeg", quality: 68, everyNthFrame: 1 });
  let titleStops;
  try {
    titleStops = await page.evaluate(
      async ({ headings, slow }) => {
        const root = document.querySelector("[data-index]"),
          canvas = root.querySelector("canvas");
        const tick = () => new Promise((resolve) => requestAnimationFrame(resolve));
        const length = (root.offsetHeight - innerHeight) / 23;
        window.dispatchEvent(new Event("touchstart"));
        let verified = 0;
        for (let i = 0; i < 24; i++) {
          const offsets = i === 23 ? [0] : [0, 0.37];
          for (const offset of offsets) {
            scrollTo(0, (i + offset) * length);
            let n = 0;
            do {
              await tick();
              if (++n > 45)
                throw Error("Stalled at " + canvas.dataset.p + " seeking " + (i + offset));
            } while (Math.abs(+canvas.dataset.p - i - offset) > 0.005);
            if (!offset) {
              await tick();
              const h = root.querySelector("h1");
              if (
                +root.dataset.index !== i + 1 ||
                h.getAttribute("aria-label") !== headings[i] ||
                h.getBoundingClientRect().width <= 0 ||
                Number(getComputedStyle(root.querySelector("main")).opacity) < 0.99
              )
                throw Error("Chapter " + i);
              verified++;
              if (slow) await tick();
            }
          }
        }
        await tick();
        await tick();
        window.dispatchEvent(new Event("touchend"));
        return verified;
      },
      { headings: s.sections.map((o) => o.title), slow },
    );
  } finally {
    await session.send("Page.stopScreencast");
    session.off("Page.screencastFrame", read);
    page.off("pageerror", onError);
  }
  assert.deepEqual(errors, []);
  assert.equal(titleStops, 24);
  assert(frames.length >= 36, "Insufficient frames " + frames.length);
  const path = output + "/" + s.slug + ".mp4";
  return {
    id: s.id,
    url,
    path,
    titleStops,
    sourceFrames: frames.length,
    ...(await encode(frames, path)),
  };
}
async function worker() {
  const page = await browser.newPage({
    viewport,
    deviceScaleFactor: 1,
    reducedMotion: "no-preference",
  });
  const session = await page.context().newCDPSession(page);
  while (queue.length) {
    const s = queue.shift(),
      url = host + "/lens/" + s.slug + "/";
    if (prior.has(url)) continue;
    let row;
    try {
      row = await record(page, session, s, url, false);
    } catch (e) {
      console.error(s.slug, e.message);
      row = await record(page, session, s, url, true);
    }
    results.push(row);
    if (results.length <= 6 || results.length % 12 === 0) {
      console.log(new Date().toISOString(), results.length, s.slug, row.sourceFrames, row.bytes);
      safeDisk();
      checkpoint();
    }
  }
  await page.close();
}
try {
  await Promise.all(Array.from({ length: 6 }, worker));
  checkpoint();
  assert.equal(results.length, 480);
  assert.equal(new Set(results.map((r) => r.sha256)).size, 480);
} finally {
  await browser.close();
}
