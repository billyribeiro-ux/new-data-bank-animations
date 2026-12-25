import { decode } from "./motion";
import { stars } from "./catalog";
export type Frame = {
  id: number;
  seed: number;
  time: number;
  chapter: number;
  tilt: number;
  side?: number;
  bank?: number;
  zoom?: number;
  exposure?: number;
  view?: number;
  overlay?: boolean;
};
const { sin, cos, asin, atan2, sqrt, abs, PI, floor, max, min } = Math,
  tau = PI * 2;
const frac = (x: number) => x - floor(x);
const rand = (x: number) => frac(sin(15.31 + x * 52.84) * 7623.65);
const rgb = (s: string) => [
  parseInt(s.slice(1, 3), 16),
  parseInt(s.slice(3, 5), 16),
  parseInt(s.slice(5), 16),
];
const lattice = Float32Array.from({ length: 65536 }, (_, i) => rand(i));
const smooth = (t: number) => t * t * (3 - 2 * t);
function noise(x: number, y: number, n: number) {
  const u = floor(x),
    v = floor(y),
    a = smooth(x - u),
    b = smooth(y - v);
  const i = u & (n - 1),
    j = (u + 1) & (n - 1),
    k = (v & (n / 2 - 1)) * 256,
    l = ((v + 1) & (n / 2 - 1)) * 256;
  return (
    (lattice[k + i] * (1 - a) + lattice[k + j] * a) * (1 - b) +
    (lattice[l + i] * (1 - a) + lattice[l + j] * a) * b
  );
}
// Longitude wraps at the texture seam. Seven octaves supply the surface relief.
let terrain: Float32Array | undefined;
function surface() {
  if (terrain) return terrain;
  const data = new Float32Array(1024 * 512);
  for (let y = 0; y < 512; y++)
    for (let x = 0; x < 1024; x++) {
      const u = x / 1024,
        v = y / 512;
      let n = 0;
      for (let i = 0; i < 7; i++) {
        const freq = 4 << i;
        n += (noise(u * freq, v * freq * 0.5, freq) - 0.5) * 0.56 ** i;
      }
      data[y * 1024 + x] = n;
    }
  terrain = data;
  return data;
}
// Cache just the projected surface coordinates. Light, material and longitude
// are recomputed each frame so both hemispheres can rotate into view.
function globe(n: number) {
  const cv = document.createElement("canvas");
  cv.width = cv.height = n;
  const ctx = cv.getContext("2d")!,
    image = ctx.createImageData(n, n);
  const x = new Float32Array(n * n),
    z = new Float32Array(n * n),
    u = new Float32Array(n * n);
  const rows = Array.from({ length: n }, (_, j) => {
    const y = ((j + 0.5) * 2) / n - 1,
      half = sqrt(1 - y * y),
      start = Math.ceil(((1 - half) * n) / 2 - 0.5);
    for (let i = start; i < n - start; i++) {
      const k = j * n + i;
      x[k] = ((i + 0.5) * 2) / n - 1;
      z[k] = sqrt(max(0, 1 - y * y - x[k] ** 2));
      u[k] = (atan2(x[k], z[k]) * 1024) / tau + 1024;
    }
    return { y, start, v: 256 + (asin(y) * 512) / PI };
  });
  return { cv, ctx, image, x, z, u, rows };
}
const projections = new Map<number, ReturnType<typeof globe>>();
function sphere(
  n: number,
  kind: number,
  star: number,
  phase: number,
  seed: number,
  sun: number,
  bright: number,
) {
  if (!projections.has(n)) projections.set(n, globe(n));
  const { cv, ctx, image, x, z, u, rows } = projections.get(n)!,
    pixels = image.data,
    map = surface();
  const { base, glow, high } = stars[star],
    a = rgb(base),
    b = rgb(glow),
    h = rgb(high);
  const ambient = [4, 5, 12];
  const mode = floor(kind / 4),
    detail = kind % 4,
    offset = (phase * 64 + seed * 81 + kind * 157) % 1024;
  const lx = 0.84 * cos(sun),
    ly = 0.84 * sin(sun),
    lz = 0.315 + 0.2 * cos(sun);
  for (let j = 0; j < n; j++) {
    const { start, v, y } = rows[j];
    const row = (floor(v * (1 + detail * 0.04) + seed * 21) & 511) * 1024;
    for (let i = start; i < n - start; i++) {
      const k = j * n + i,
        xx = x[k],
        zz = z[k],
        uu = floor(u[k] + offset) & 1023;
      const d = map[row + uu],
        e = map[((floor(v * 2 + d * 27) + kind * 7) & 511) * 1024 + ((uu * 2 + 17) & 1023)];
      let mix = 0,
        heat = 0;
      switch (mode) {
        case 0:
          mix =
            0.48 +
            0.22 * sin(v * (0.21 + detail * 0.08) + d * 4) +
            0.12 * cos(v * 0.91 + e * 3) +
            0.33 * d +
            0.15 * e;
          break;
        case 1:
          mix = 0.45 + 0.4 * d + 0.12 * floor(e * 4) + 0.16 * sin(d * (16 + detail * 9) + e * 4);
          break;
        case 2:
          mix = 0.34 + 0.46 * d + 0.25 * e;
          heat = max(0, 1 - abs(d + e * 0.27 + 0.08 * detail) * 27);
          break;
        case 3:
          mix =
            0.95 -
            abs(d + e * 0.27) * 1.35 -
            (abs(e * 0.8 + d) < 0.023 ? 0.36 : 0) +
            detail * 0.025;
          break;
        case 4:
          mix = d > 0.05 * detail ? 0.51 + d * 0.3 + e * 0.6 : 0.04 + e * 0.18;
          mix += max(0, e - 0.14) * 1.4;
          break;
        default:
          mix =
            0.43 + 0.24 * cos(d * 23 + detail * 3 + e * 6) + 0.19 * sin(y * 55 + e * 4) + 0.34 * d;
      }
      mix = min(1, max(0, mix));
      const diffuse = max(0, xx * lx + y * ly + zz * lz);
      const rr = (1 - zz) * (1 - zz),
        rim = rr * rr;
      const shine = 0.052 + 0.96 * sqrt(diffuse);
      const glowEdge = rim * (0.21 + diffuse * 1.36) + max(0, mix - 0.65) * 1.46 * shine;
      const spark = heat * 1.35 + max(0, diffuse - 0.86) ** 2 * 6;
      for (let q = 0; q < 3; q++) {
        pixels[4 * k + q] =
          ((a[q] + (b[q] - a[q]) * mix) * shine + h[q] * (glowEdge + spark) + ambient[q]) * bright;
      }
      pixels[k * 4 + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return cv;
}
export function paint(c: CanvasRenderingContext2D, f: Frame) {
  const [kind, star, axis, sector, dust, rings, moon, dolly, azimuth, spin, flare] = decode(f.id);
  const { glow, base, high } = stars[star],
    { width: w, height: h } = c.canvas,
    m = min(w, h);
  const t = f.time * (0.47 + spin * 0.055) + f.chapter * 0.33 + f.seed * 0.53,
    angle = t * 0.62 + azimuth * 0.393;
  const side = f.side ?? 0,
    mobile = w <= h;
  const x = w * (0.5 + (mobile ? 0 : side * 0.19) + 0.024 * cos(angle) + f.tilt * 0.13),
    y = h * (0.5 - (mobile && side ? 0.2 : 0) + 0.03 * sin(angle));
  const r =
    m *
    (mobile && side ? 0.239 : 0.255) *
    (f.zoom ?? 1) *
    (0.86 + 0.013 * dolly + 0.042 * sin(t + dolly * 0.3));
  const bank = ((axis * 4 - 38) * PI) / 180 + 0.055 * sin(angle) + f.tilt * 0.27 + (f.bank ?? 0);
  const sun = -1.94 + 0.43 * sin(angle * 0.6) + (f.view ?? 0) * 0.95;
  const beam = 1 + (f.exposure ?? 0) * 0.16;
  function halo(cx: number, cy: number, size: number, color: string) {
    const grad = c.createRadialGradient(cx, cy, 0, cx, cy, size);
    grad.addColorStop(0, color);
    grad.addColorStop(1, color.slice(0, 7) + "00");
    c.fillStyle = grad;
    c.fillRect(cx - size, cy - size, size * 2, size * 2);
  }
  c.save();
  c.fillStyle = "#04050c";
  c.fillRect(0, 0, w, h);
  halo(x, y, m * 1.1, base + "58");
  halo(w * rand(sector + 27), h * rand(sector + 96), m * 0.85, glow + "22");
  for (let i = 0; i < 780; i++) {
    const s = rand(i + 76),
      dx = frac(rand(i + sector * 231) + 0.003 * t * s + f.tilt * 0.05 * s) * w,
      dy = rand(i * 2 + sector * 14) * h;
    c.fillStyle = i % 7 ? "#fcefe5aa" : glow + "cd";
    const size = m * 0.0007 + s ** 10 * m * 0.0019;
    c.fillRect(dx, dy, size, size);
    if (i % 47 === 0) halo(dx, dy, size * 6, high + "5e");
  }
  c.translate(x, y);
  c.rotate(bank);
  c.scale(r, r);
  const incl = 0.12 + 0.039 * (rings % 8) + 0.014 * sin(t);
  const variant = floor(rings / 8),
    start = 1.122 + variant * 0.045;
  const moonAngle = t * (0.44 + (moon % 9) * 0.065) + moon * 0.81;
  function satellite() {
    const radius = 0.045 + 0.016 * floor(moon / 9),
      a = 1.72 + (moon % 9) * 0.072;
    const sx = cos(moonAngle) * a,
      sy = sin(moonAngle) * a * (0.26 + 0.038 * (moon % 9));
    halo(sx, sy, radius * 2.2, glow + "48");
    const shadow = c.createRadialGradient(sx - radius * 0.5, sy - radius * 0.6, 0, sx, sy, radius);
    shadow.addColorStop(0, high);
    shadow.addColorStop(0.38, glow);
    shadow.addColorStop(0.82, "#161628");
    shadow.addColorStop(1, "#070812");
    c.beginPath();
    c.arc(sx, sy, radius, 0, tau);
    c.fillStyle = shadow;
    c.fill();
  }
  function arcs(front: boolean) {
    const lo = front ? 0 : PI,
      hi = lo + PI;
    const grad = c.createLinearGradient(-1.8, 0, 1.8, 0);
    grad.addColorStop(0, high);
    grad.addColorStop(0.34, glow);
    grad.addColorStop(0.65, base);
    grad.addColorStop(1, high);
    c.save();
    c.strokeStyle = grad;
    for (let j = 0; j < 66; j++) {
      const v = j / 66,
        d = start + v * (0.7 + variant * 0.099);
      if (
        (variant === 1 && abs(v - 0.42) < 0.12) ||
        (variant === 2 && j % 13 < 5) ||
        (variant === 3 && j % 4 === 0)
      )
        continue;
      c.globalAlpha =
        (0.06 + 0.52 * rand(j + variant) * (0.62 + 0.38 * sin(t + j))) * (front ? 0.99 : 0.61);
      c.lineWidth = 0.002 + rand(j + 7) * 0.014;
      c.beginPath();
      c.ellipse(0, 0, d, d * incl, 0, lo, hi);
      c.stroke();
    }
    c.globalAlpha = 1;
    for (let j = 0; j < 80 + dust * 14; j++) {
      const u = rand(j + 33),
        d = 1.24 + rand(j + 8) * 1.23,
        a = u * tau + (t * 0.4) / d ** 1.5;
      if (sin(a) > 0 !== front) continue;
      c.fillStyle = j % 3 === 0 ? high : glow + "b5";
      const v = 0.002 + 0.009 * rand(j + 207);
      c.fillRect(cos(a) * d, sin(a) * d * incl + 0.1 * (rand(j) - 0.5), v, v);
    }
    c.restore();
  }
  halo(0, 0, 1.48, glow + "63");
  arcs(false);
  if (sin(moonAngle) < 0) satellite();
  const sunX = cos(sun - bank) * 0.979,
    sunY = sin(sun - bank) * 0.979;
  halo(sunX, sunY, 0.61, glow + "b0");
  const n = m <= 190 ? 92 : m <= 530 ? 320 : m <= 1100 ? 432 : 640;
  const globeImage = sphere(n, kind, star, t, f.seed, sun - bank, beam);
  c.save();
  c.beginPath();
  c.arc(0, 0, 0.996, 0, tau);
  c.clip();
  c.drawImage(globeImage, -1, -1, 2, 2);
  c.restore();
  c.strokeStyle = high + "60";
  c.lineWidth = 0.002;
  c.beginPath();
  c.arc(0, 0, 1, 0, tau);
  c.stroke();
  arcs(true);
  if (sin(moonAngle) >= 0) satellite();
  c.save();
  c.translate(sunX, sunY);
  c.rotate(-bank);
  c.globalCompositeOperation = "screen";
  halo(0, 0, 0.16 + flare * 0.014, high + "ca");
  halo(0, 0, 0.065, high);
  c.scale(1 + flare * 0.064, 0.013);
  halo(0, 0, 0.83, glow + "c7");
  c.restore();
  if (f.overlay) {
    c.strokeStyle = high + "99";
    c.lineWidth = 0.004;
    c.beginPath();
    c.arc(0, 0, 1.1, 0, tau);
    c.stroke();
    for (let j = 0; j < 72; j++) {
      c.rotate(PI / 36);
      c.fillStyle = high;
      c.fillRect(1.1, 0, j % 6 ? 0.023 : 0.07, 0.004);
    }
  }
  c.restore();
}
