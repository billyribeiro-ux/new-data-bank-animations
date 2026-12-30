import { build } from "vite";
import { chromium } from "playwright-core";
import fs from "node:fs";
import { spawn } from "node:child_process";
import { once } from "node:events";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
const dir = "static/flagships-art";
fs.mkdirSync(dir, { recursive: true });
const res = await build({
  configFile: false,
  publicDir: false,
  logLevel: "error",
  build: {
    target: "es2022",
    write: false,
    lib: { entry: "evidence/flagships-entry.ts", name: "bank", formats: ["iife"] },
  },
});
const browser = await chromium.launch();
try {
  const p = await browser.newPage();
  const errors = [];
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 350));
  });
  await p.addScriptTag({ content: (Array.isArray(res) ? res[0] : res).output[0].code });
  await p.evaluate(() => {
    window.art = document.createElement("canvas");
    window.app = bank.stage(art);
  });
  const data = async (i, t, level, vid) =>
    Buffer.from(
      await p.evaluate(
        ({ i, t, level, vid }) => {
          if (window.last !== i) {
            window.draw = app.load(bank.sites[i]);
            window.last = i;
          }
          if (vid) {
            const u = t / 48;
            draw(
              768,
              480,
              u * 5.9,
              t / 12,
              0.15 + 0.7 * Math.sin(Math.PI * u),
              Math.sin(u * Math.PI) ** 2,
              0,
              0,
              1.15,
            );
            const frame = document.createElement("canvas");
            frame.width = 768;
            frame.height = 480;
            const c = frame.getContext("2d");
            c.fillStyle = bank.sites[i].dark ? "#16171d" : "#e4e2dc";
            c.fillRect(0, 0, 768, 480);
            c.drawImage(art, 0, 0);
            return frame.toDataURL("image/jpeg", 0.91).split(",")[1];
          }
          draw(1024, 720, 0, t, level);
          return art.toDataURL("image/webp", 0.94).split(",")[1];
        },
        { i, t, level, vid },
      ),
      "base64",
    );
  const sites = await p.evaluate(() => bank.sites.map((s) => s.slug));
  const hash = (b) => createHash("sha256").update(b).digest("hex");
  const rows = [];
  for (let i = Number(process.argv[2] || 0); i < Number(process.argv[3] || 120); i++) {
    const name = sites[i],
      a = await data(i, 0, 0.5, false),
      lower = await data(i, 0.73, 0, false),
      upper = await data(i, 0.73, 1, false);
    assert.equal(errors.length, 0, errors.join(" "));
    assert(a.length > 800, name + " " + a.length);
    if (hash(lower) === hash(upper)) console.log("check control", name);
    fs.writeFileSync(dir + "/" + name + ".webp", a);
    rows.push({ name, bytes: a.length, sha256: hash(a), low: hash(lower), high: hash(upper) });
    if (i % 10 === 0 && process.env.POSTERS_ONLY !== "1") {
      const proc = spawn(
        "ffmpeg",
        [
          "-loglevel",
          "error",
          "-y",
          "-f",
          "image2pipe",
          "-framerate",
          "12",
          "-vcodec",
          "mjpeg",
          "-i",
          "pipe:0",
          "-an",
          "-vcodec",
          "libx264",
          "-preset",
          "fast",
          "-crf",
          "18",
          "-pix_fmt",
          "yuv420p",
          "-movflags",
          "+faststart",
          dir + "/" + name + ".mp4",
        ],
        { stdio: ["pipe", "ignore", "inherit"] },
      );
      const closed = once(proc, "close");
      for (let n = 0; n < 48; n++) {
        const f = await data(i, n, 0, true);
        if (!proc.stdin.write(f)) await once(proc.stdin, "drain");
      }
      proc.stdin.end();
      assert.equal((await closed)[0], 0);
    }
    console.log(i, name, a.length);
  }
  if (rows.length === 120) {
    assert.equal(new Set(rows.map((x) => x.sha256)).size, 120);
    assert(rows.every((x) => x.low !== x.high));
    fs.writeFileSync("evidence/flagships-art.json", JSON.stringify(rows, null, 2) + "\n");
  }
} finally {
  await browser.close();
}
