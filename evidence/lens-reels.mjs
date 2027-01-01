// Generate the 25 silent optical overlays for the Lens film group.
// Run node evidence/lens-reels.mjs, or add --verify to check the existing encodes.
import { spawn, execFileSync } from "node:child_process";
import { once } from "node:events";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { mkdirSync, statSync, readFileSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
const root = "static/lens/reels";
const fps = 24,
  frames = fps * 8,
  W = 360,
  H = 202;
const { sin, cos, PI, sqrt, min, max, abs, floor } = Math,
  T = 2 * PI;
const cinder = [254, 44, 6],
  amber = [250, 131, 22],
  white = [255, 224, 178],
  ice = [125, 202, 255],
  ruby = [251, 11, 60],
  jade = [0, 231, 196],
  orchid = [170, 87, 255],
  sky = [45, 73, 243],
  pink = [251, 114, 164];
const stock = [
  "Gate fog",
  "Iris ghost",
  "Coastal halation",
  "Chrome glint",
  "Aerial ribbons",
  "Candle bokeh",
  "Polar fringe",
  "Sprocket test",
  "Spin glass",
  "Pressure plate",
  "Violet arc",
  "Tungsten seams",
  "Wandering caustic",
  "Roll end",
  "Double star",
  "Dust chamber",
  "Aurora",
  "Flame front",
  "Amethyst veil",
  "Signal streaks",
  "Eclipse",
  "Black glass",
  "Summer tilt",
  "Lighthouse",
  "Lunar burn",
];
function raster(id) {
  // Evaluate additive exposures at half resolution, then resample with a Lanczos filter.
  const data = new Float32Array(W * H * 3),
    pixels = Buffer.alloc(W * H * 3);
  let seed = id * 1397 + 3267;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  function expose(x, y, w, h, color, power = 1, angle = 0, inner = 0) {
    if (power <= 0) return;
    const [r, g, b] = color,
      c = cos(angle),
      s = sin(angle),
      dx = abs(w * c) + abs(h * s),
      dy = abs(w * s) + abs(h * c);
    const x0 = max(0, floor(x - dx)),
      x1 = min(W, x + dx);
    const ax = c / w,
      ay = s / w,
      bx = -s / h,
      by = c / h;
    for (let j = max(0, floor(y - dy)); j < min(H, y + dy); j++) {
      let u = (x0 - x) * ax + (j - y) * ay,
        v = (x0 - x) * bx + (j - y) * by;
      for (let i = x0; i < x1; i++, u += ax, v += bx) {
        const d = u * u + v * v;
        if (d >= 1) continue;
        const t = inner > 0 ? 1 - abs((sqrt(d) - inner) / (1 - inner)) : 1 - d;
        if (t <= 0) continue;
        const gain = power * (inner > 0 ? t * t * (3 - 2 * t) : t * t * t * t),
          p = (j * W + i) * 3;
        data[p] += r * gain;
        data[p + 1] += g * gain;
        data[p + 2] += b * gain;
      }
    }
  }
  function flare(x, y, color, power = 1, theta = 0) {
    expose(x, y, 180, 70, color, 0.35 * power, theta);
    expose(x, y, 194, 6, color, 0.95 * power, theta);
    expose(x, y, 50, 21, color, 0.92 * power, theta);
    expose(x, y, 88, 2, white, 1.5 * power, theta);
    expose(x, y, 14, 14, white, power * 2);
  }
  function burn(x, y, w, h, theta = 0) {
    expose(x, y, w, h, cinder, 1.1, theta);
    expose(x, y, w * 0.78, h * 0.61, amber, 1.4, theta);
    expose(x, y, w * 0.47, h * 0.41, white, 1.75, theta);
  }
  function ring(x, y, w, h, color, angle = 0, power = 1, band = 0.04) {
    expose(x, y, w, h, color, power * 0.42, angle, 1 - band * 3);
    expose(x, y, w, h, color, power, angle, 1 - band);
  }
  return function frame(i) {
    const u = i / frames,
      t = u * T,
      a = sin(t),
      b = cos(t),
      pulse = 0.5 + 0.5 * sin(t * 2 + id),
      tilt = 0.25 * a;
    const x = 180 + 115 * a,
      y = 101 + 76 * b;
    data.fill(0);
    switch (id) {
      case 0:
        burn(-26 + 40 * a, y, 145 + 65 * pulse, 326, tilt);
        expose(351, 132, 16, 182, cinder, 0.6 + 0.2 * b);
        break;
      case 1:
        flare(x, y, ice, 0.86, -0.34);
        for (let j = 0; j < 8; j++) {
          const v = 0.5 - j * 0.29,
            r = 7 + j * 3.3;
          ring(180 + 115 * a * v, 101 + 76 * b * v, r, r, [jade, sky, amber][j % 3], 0, 0.4, 0.18);
        }
        break;
      case 2:
        expose(180, 200, 390, 138, sky, 0.54);
        for (let j = 0; j < 18; j++) {
          const n = j / 18;
          expose(
            x + (n - 0.5) * 50,
            184 - 97 * n + 7 * sin(3 * t + j * 0.53),
            186 - 106 * n,
            3.3 + 18 * n * n,
            n > 0.68 ? ice : jade,
            0.32 + 0.21 * cos(j * 0.8 + t),
            -0.06,
          );
        }
        break;
      case 3:
        for (let j = -1; j <= 1; j++) {
          flare(x + j * 14, y + j * 7, [ruby, ice, sky][j + 1], 0.78 - j * j * 0.39, 0.22 + tilt);
        }
        break;
      case 4:
        for (let j = 0; j < 26; j++) {
          const h = j / 25;
          expose(
            180 + 206 * sin(t + h * 0.67),
            101 + (h - 0.5) * 266,
            12 + h * 115,
            49,
            h > 0.57 ? amber : ruby,
            0.16 + h * 0.18,
            0.4 + sin(t + h * 2),
          );
        }
        break;
      case 5:
        for (let j = 0; j < 17; j++) {
          const fx = ((j * 71) % 440) - 40 + 39 * sin(t + j),
            fy = 111 + 92 * cos(t + j * 11.6);
          const size = 9 + 25 * (0.5 + 0.5 * cos(j * 6.8 + t));
          expose(fx, fy, size * 2.1, size * 2.1, j % 4 ? amber : white, 0.36);
          ring(fx, fy, size, size, j % 3 ? amber : ruby, 0, 0.38, 0.21);
        }
        break;
      case 6:
        for (let j = 0; j < 6; j++)
          ring(
            144 + 123 * a,
            103 + 54 * sin(2 * t),
            92 + j * 13,
            134 + j * 8,
            [ruby, amber, white, jade, ice, sky][j],
            t * 0.5,
            0.75,
            0.09,
          );
        break;
      case 7:
        burn(-20 + 7 * b, 120, 142, 420);
        for (let n = -1; n < 6; n++) {
          const h = 50 * (n + u);
          expose(31, h, 31, 21, amber, 0.9);
          expose(31, h, 16, 13, white, 1.9);
        }
        expose(335, 101, 62, 190, pink, 0.5);
        break;
      case 8:
        for (let j = 0; j < 9; j++) {
          const phase = t + (j * T) / 9;
          ring(
            180 + 92 * cos(phase),
            101 + 68 * sin(phase),
            54,
            19,
            j % 2 ? jade : ice,
            phase,
            0.56,
            0.13,
          );
        }
        expose(180, 101, 149, 77, sky, 0.44, t);
        break;
      case 9:
        for (let j = 0; j < 7; j++) {
          const fx = 325 - j * 7.9 + 36 * sin(t + j * 0.16);
          expose(fx, 101, 5 + j * 5, 232, j % 3 ? cinder : ruby, 0.43, tilt + 0.1);
        }
        expose(324 + 40 * a, 72, 7, 284, white, 0.93, tilt + 0.09);
        break;
      case 10:
        ring(240 + 72 * sin(2 * t), 242 + 66 * b, 255, 188, orchid, -tilt, 1, 0.08);
        ring(240 + 72 * sin(2 * t), 234 + 66 * b, 255, 188, pink, -tilt, 0.71, 0.022);
        expose(338, y, 92, 191, orchid, 0.34);
        break;
      case 11:
        for (let j = -3; j <= 3; j++) {
          const fx = x + j * 42;
          expose(fx, 112, 42, 298, amber, 0.34 + 0.31 * cos(t + j), -0.43);
          expose(fx, 112, 6, 218, white, 0.5 + 0.4 * sin(3 * t + j), -0.43);
        }
        break;
      case 12:
        for (let j = 0; j < 67; j++) {
          const h = (j / 66) * T,
            fx = 180 + 126 * cos(h) + 44 * sin(3 * h + t),
            fy = 100 + 55 * sin(h) + 36 * cos(h * 3 - t);
          expose(fx, fy, 56, 17, j % 2 ? jade : sky, 0.31, h + t);
          expose(fx, fy, 20, 7, ice, 0.55, h + t);
        }
        break;
      case 13:
        burn(195 + 224 * b, 206 + 30 * a, 230, 113, 0.2 * sin(3 * t));
        expose(180, 184 + 15 * b, 421, 5, ruby, 0.35);
        break;
      case 14:
        flare(x, y, amber, 0.7, t * 0.5);
        flare(360 - x, 202 - y, ice, 0.68, -0.13);
        break;
      case 15:
        expose(112 + 61 * b, 112, 220, 83, amber, 0.38, 0.6);
        for (let j = 0; j < 58; j++) {
          const h = 2 + t + j * 9.8,
            r = 3 + 2.5 * sin(t + j * 17.1);
          expose(
            161 + 158 * cos(h) + 15 * sin(2 * h),
            101 + 77 * sin(t + j * 9.56),
            r,
            r,
            white,
            0.55 + 0.4 * cos(t + j),
          );
        }
        break;
      case 16:
        for (let j = 0; j < 32; j++) {
          const h = j / 31;
          expose(
            h * 407 - 23,
            26 + 45 * sin(t + h * 8),
            12 + 23 * h,
            132 + 62 * cos(8 * h + 2 * t),
            j < 17 ? jade : orchid,
            0.45,
            tilt + 0.23,
          );
        }
        break;
      case 17:
        for (let j = 0; j < 29; j++) {
          const h = j / 28;
          expose(
            10 + 337 * h,
            192 + 22 * sin(4 * h + t),
            42,
            65 + 105 * (0.5 + 0.5 * cos(t * 2 + h * 12)),
            j % 2 ? cinder : amber,
            0.46,
            0.4 * sin(t + h * 7),
          );
        }
        break;
      case 18:
        for (let j = 0; j < 4; j++) {
          const theta = tilt + 0.73 + j * 0.19;
          expose(x - 91 + j * 44, 118, 90, 240, j % 2 ? pink : orchid, 0.53, theta);
          expose(x - 92 + j * 44, 118, 11, 229, ice, 0.3, theta);
        }
        break;
      case 19:
        for (let j = 0; j < 8; j++) {
          const d = j * 0.74 + t;
          expose(180 + 135 * sin(d), 30 + j * 21, 113, 17, j % 2 ? ruby : ice, 0.47, -0.06);
          expose(180 + 135 * sin(d), 30 + j * 21, 61, 2, white, 0.86, -0.06);
        }
        break;
      case 20: {
        const r = 83 + 11 * sin(2 * t);
        ring(180 + 73 * a, 101 + 28 * b, r, r, cinder, 0, 1, 0.14);
        ring(180 + 73 * a, 101 + 28 * b, r, r, white, 0, 1.2, 0.019);
        flare(180 + 73 * a + r * cos(t), 101 + 28 * b + r * sin(t), amber, 0.67, 0.13);
        break;
      }
      case 21:
        for (let j = 0; j < 4; j++)
          ring(
            179 + 105 * b,
            101 + 78 * a,
            65 + j * 14,
            122 + j * 9,
            j % 2 ? sky : ice,
            -0.67,
            0.67,
            0.054,
          );
        expose(193 + 105 * b, 112 + 78 * a, 69, 156, ice, 0.3, -0.67);
        break;
      case 22:
        burn(185 + 233 * cos(t), -23 + 50 * sin(t * 2), 235, 145, tilt);
        for (let j = -2; j <= 2; j++) expose(x + j * 38, 101, 11, 450, amber, 0.29, -0.79);
        break;
      case 23:
        for (let n = 0; n < 16; n++) {
          const theta = t + n * 0.018;
          expose(
            185 + 128 * cos(theta),
            98 + 128 * sin(theta),
            263,
            16,
            white,
            0.2 - n * 0.009,
            theta,
          );
        }
        flare(185, 98, amber, 0.48, -tilt);
        break;
      case 24:
        ring(-7 + 44 * sin(t), 104, 182 + 42 * a, 165 + 35 * a, pink, 0, 0.55, 0.13);
        ring(367 + 44 * sin(t), 108, 197 - 42 * a, 158 - 35 * a, ice, 0, 0.56, 0.11);
        flare(179 + 74 * a, 101 + 44 * b, orchid, 0.59, 0.05);
        break;
    }
    // Film wear. A few brief physical marks hold their column across frames.
    if (id % 3 === 0 && sin(3 * t + id) > 0.31)
      expose(59 + ((id * 38) % 250) + 1.1 * b, 111, 1.5, 325, white, 0.17, 0.002);
    for (let j = 0; j < 9; j++) {
      const r = 0.65 + rand() * 2.4;
      expose(rand() * W, rand() * H, r, r, white, 0.44 * rand());
    }
    const shutter = 0.95 + rand() * 0.05;
    for (let k = 0; k < data.length; k++) pixels[k] = min(255, data[k] * shutter + 0.5);
    return pixels;
  };
}
function check(id) {
  const path = join(root, id + ".mp4");
  const bytes = statSync(path).size;
  const report = JSON.parse(
    execFileSync(
      "ffprobe",
      [
        "-v",
        "error",
        "-show_entries",
        "stream=codec_name,width,height,avg_frame_rate,duration,pix_fmt:frame=key_frame",
        "-of",
        "json",
        path,
      ],
      { encoding: "utf8" },
    ),
  );
  const tracks = report.streams;
  assert.equal(tracks.length, 1);
  const track = tracks[0];
  assert.equal(track.codec_name, "h264");
  assert.equal(track.pix_fmt, "yuv420p");
  assert.equal(track.width, 720);
  assert.equal(track.height, 404);
  assert.equal(track.avg_frame_rate, "24/1");
  assert.equal(+track.duration, 8);
  assert.equal(report.frames.length, frames);
  for (let i = 0; i < frames; i += 12) assert.equal(report.frames[i].key_frame, 1);
  assert(bytes < 300000, "Clip size " + bytes);
  const hashes = execFileSync(
    "ffmpeg",
    ["-v", "error", "-i", path, "-vf", "fps=1,scale=90:50", "-f", "framemd5", "-"],
    { encoding: "utf8" },
  )
    .split("\n")
    .filter((x) => x.startsWith("0,"))
    .map((s) => s.split(",").at(-1).trim());
  assert.equal(new Set(hashes).size, 8);
  return {
    id,
    name: stock[id],
    bytes,
    sha256: createHash("sha256").update(readFileSync(path)).digest("hex"),
  };
}
async function encode(id) {
  const file = join(root, id + ".mp4");
  const tmp = file + "." + process.pid + ".mp4";
  try {
    const frame = raster(id);
    const ff = spawn(
      "ffmpeg",
      [
        "-v",
        "error",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "rgb24",
        "-s",
        "360x202",
        "-framerate",
        "24",
        "-i",
        "pipe:0",
        "-an",
        "-vf",
        "scale=720:404:flags=lanczos,format=yuv420p,noise=alls=2:allf=t+u",
        "-c:v",
        "libx264",
        "-threads",
        "2",
        "-preset",
        "fast",
        "-crf",
        "20",
        "-maxrate",
        "244k",
        "-bufsize",
        "188k",
        "-g",
        "12",
        "-keyint_min",
        "12",
        "-sc_threshold",
        "0",
        "-movflags",
        "+faststart",
        "-metadata",
        "title=" + stock[id],
        tmp,
      ],
      { stdio: ["pipe", "ignore", "inherit"] },
    );
    const completed = once(ff, "close");
    for (let i = 0; i < frames; i++)
      if (!ff.stdin.write(Buffer.from(frame(i)))) await once(ff.stdin, "drain");
    ff.stdin.end();
    const [code] = await completed;
    assert.equal(code, 0);
    renameSync(tmp, file);
  } finally {
    rmSync(tmp, { force: true });
  }
}
if (process.argv.includes("--clip")) {
  const id = Number(process.argv.at(-1));
  assert(Number.isInteger(id) && id >= 0 && id < 25);
  await encode(id);
  const result = check(id);
  console.log(JSON.stringify(result));
} else {
  const verifyOnly = process.argv.includes("--verify");
  if (!verifyOnly) mkdirSync(root, { recursive: true });
  const results = [];
  const queue = stock.map((_, i) => i);
  async function worker() {
    while (queue.length) {
      const id = queue.shift();
      if (!verifyOnly) {
        const job = spawn(
          process.execPath,
          [fileURLToPath(import.meta.url), "--clip", String(id)],
          { stdio: ["ignore", "pipe", "inherit"] },
        );
        let line = "";
        job.stdout.on("data", (data) => {
          line += data;
        });
        const [code] = await once(job, "close");
        assert.equal(code, 0);
        results.push(JSON.parse(line));
      } else results.push(check(id));
      console.log(results.at(-1));
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker));
  assert.equal(new Set(results.map((r) => r.sha256)).size, 25);
  console.log(
    "All 25 unique silent H.264 clips passed verification",
    results.reduce((sum, r) => sum + r.bytes, 0),
    "bytes",
  );
}
// Exercise the browser's decoder in non-monotonic order as a scroll reversal would.
if (process.argv.includes("--verify")) {
  const { chromium } = await import("playwright-core");
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const p = await browser.newPage();
    for (const id of stock.keys()) {
      const framesSeen = await p.evaluate(
        async (payload) => {
          const bytes = Uint8Array.from(atob(payload), (c) => c.charCodeAt(0));
          const src = URL.createObjectURL(new Blob([bytes], { type: "video/mp4" }));
          const video = document.createElement("video"),
            canvas = document.createElement("canvas");
          video.muted = true;
          video.playsInline = true;
          video.preload = "auto";
          document.body.appendChild(video);
          canvas.width = 90;
          canvas.height = 50;
          const ctx = canvas.getContext("2d", { willReadFrequently: true });
          const waitFor = (evt) =>
            new Promise((resolve, reject) => {
              const timeout = setTimeout(() => reject(Error(evt + " timed out")), 3500);
              video.addEventListener(
                evt,
                () => {
                  clearTimeout(timeout);
                  resolve();
                },
                { once: true },
              );
            });
          const loaded = waitFor("loadeddata");
          video.src = src;
          await loaded;
          const images = new Set();
          for (const target of [0.1, 4.3, 7.9, 2.49, 0.7]) {
            const sought = waitFor("seeked");
            video.currentTime = target;
            await sought;
            if (Math.abs(video.currentTime - target) > 0.042) throw Error("Seek error");
            ctx.drawImage(video, 0, 0, 90, 50);
            images.add(canvas.toDataURL());
          }
          video.removeAttribute("src");
          video.load();
          video.remove();
          URL.revokeObjectURL(src);
          return images.size;
        },
        readFileSync(join(root, id + ".mp4")).toString("base64"),
      );
      assert.equal(framesSeen, 5, "Chrome clip " + id);
    }
    console.log("Passed 125 Chrome seeks", browser.version());
  } finally {
    await browser.close();
  }
}
