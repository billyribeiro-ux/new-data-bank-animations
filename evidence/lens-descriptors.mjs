import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
const width = 32,
  height = 18,
  pixels = width * height;
export function descriptors(dir) {
  const files = readdirSync(dir)
    .filter((name) => name.endsWith(".webp"))
    .sort();

  assert(files.every((name) => /^[a-z0-9-]+\.webp$/.test(name)));
  // ASCII names and the C locale keep glob order identical to the sorted filenames.
  const raw = execFileSync(
    "ffmpeg",
    [
      "-v",
      "error",
      "-xerror",
      "-pattern_type",
      "glob",
      "-i",
      dir + "/*.webp",
      "-vf",
      "scale=" + width + ":" + height + ":flags=area",
      "-pix_fmt",
      "rgb24",
      "-f",
      "rawvideo",
      "-",
    ],
    { env: { ...process.env, LC_ALL: "C" }, maxBuffer: files.length * pixels * 3 + 1024 },
  );
  assert.equal(raw.length, files.length * pixels * 3);
  function signature(i) {
    const offset = i * pixels * 3;
    const luma = Float64Array.from({ length: pixels }, (_, k) => {
      const j = offset + k * 3;
      return 0.299 * raw[j] + 0.587 * raw[j + 1] + 0.114 * raw[j + 2];
    });
    const mean = luma.reduce((a, b) => a + b, 0) / pixels;
    const length = Math.sqrt(luma.reduce((a, b) => a + (b - mean) ** 2, 0));
    assert(length > 0, "Flat poster " + files[i]);
    return luma.map((value) => (value - mean) / length);
  }

  return new Map(files.map((name, i) => [name, signature(i)]));
}
export function correlation(a, b) {
  let sum = 0;
  for (let k = 0; k < pixels; k++) sum += a[k] * b[k];
  return Math.max(-1, Math.min(1, sum));
}
