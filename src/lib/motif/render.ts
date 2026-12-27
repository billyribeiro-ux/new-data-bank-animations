import { decode } from "./motion";
import { inks } from "./catalog";
export type Frame = {
  id: string;
  seed: number;
  chapter: number;
  time: number;
  tilt: number;
  side?: number;
  bank?: number;
  zoom?: number;
  exposure?: number;
  view?: number;
  overlay?: boolean;
  opening?: number;
  mirror?: boolean;
};
const { sin, cos, PI, min, max, floor, pow } = Math,
  tau = 2 * PI;
const frac = (x: number) => x - floor(x),
  rnd = (x: number) => frac(8961 * sin(x * 87.221 + 14));
type Point = [number, number, number];
type Style = string | CanvasGradient;
export function paint(c: CanvasRenderingContext2D, f: Frame) {
  const [room, k, ink, pitch, set, dust, grain, lamp, move, phase, lens, rot, speed, bloom] =
    decode(f.id);
  const { base, glow, high } = inks[ink],
    { width: w, height: h } = c.canvas,
    m = min(w, h);
  const side = f.side ?? 0,
    portrait = h >= w,
    variant = f.seed,
    model = floor(k / 4),
    detail = k % 4;
  const t = f.time * (0.45 + 0.063 * speed) + variant * 0.37 + phase * 0.349 + f.chapter * 0.23;
  const mode = floor(move / 12),
    amp = 0.025 + 0.009 * (move % 12),
    u = t * (0.44 + mode * 0.06) + mode;
  const x = w * (0.5 + (portrait ? 0 : side * 0.19) + 0.056 * f.tilt) + m * amp * cos(u) * 0.42;
  const y = h * (portrait && side ? 0.311 : 0.495) + m * amp * sin(u + mode) * 0.31;
  const radius =
    m * (portrait && side ? 0.323 : 0.355) * (f.zoom ?? 1) * (0.84 + 0.016 * lens + 0.027 * sin(t));
  const angle = (pitch - 9.5) * 0.029 + amp * sin(u + 1.2) + (f.bank ?? 0) * 0.67 + 0.26 * f.tilt;
  const azimuth = (rot * tau) / 16 + 0.29 * t + 0.38 * f.tilt + amp * cos(u * 1.4);
  const light = (lamp * tau) / 54 + (f.view ?? 0) * 1.4 + 0.073 * sin(t),
    v = f.opening ?? 1;
  function line(a: number, b: number, x: number, y: number, color: Style, size = 0.005) {
    c.beginPath();
    c.moveTo(a, b);
    c.lineTo(x, y);
    c.strokeStyle = color;
    c.lineWidth = size;
    c.stroke();
  }
  function disk(x: number, y: number, r: number, color: Style, sy = r, stroke = 0) {
    c.beginPath();
    c.ellipse(x, y, r, sy, 0, 0, tau);
    if (stroke) {
      c.lineWidth = stroke;
      c.strokeStyle = color;
      c.stroke();
    } else {
      c.fillStyle = color;
      c.fill();
    }
  }
  function haze(x: number, y: number, r: number, color: string) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + "00");
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function grad(x: number, y: number, a: number, b: number, ...stops: string[]) {
    const g = c.createLinearGradient(x, y, a, b);
    stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
    return g;
  }
  const bg = ["#342724", "#2a3935", "#282535", "#2a3343", "#3b3023", "#24323c"][room];
  c.save();
  c.fillStyle = grad(0, 0, w, h, "#0a0a0c", bg, "#08080c");
  c.fillRect(0, 0, w, h);
  haze(x + 0.39 * radius * cos(light), y + 0.39 * radius * sin(light), radius * 2, glow + "60");
  haze(w * rnd(set + 302), h * rnd(set + 102), m * 0.76, high + "22");
  c.translate(x, y);
  c.scale(f.mirror ? -radius : radius, radius);
  c.lineJoin = "round";
  c.lineCap = "round";
  if (f.overlay) {
    for (let i = -6; i <= 6; i++) {
      line(i * 0.17, -1.02, i * 0.17, 1.02, high + "24", 0.002);
      line(-1.02, i * 0.17, 1.02, i * 0.17, high + "24", 0.002);
    }
    disk(0, 0, 1.1, high + "99", 1.1, 0.002);
    for (let i = 0; i < 4; i++) {
      c.rotate(PI / 2);
      line(0.99, 1.04, 1.08, 1.04, high);
      line(1.04, 0.99, 1.04, 1.08, high);
    }
  }
  c.rotate(angle);
  c.save();
  c.translate(0, 1.09);
  c.scale(1, 0.123);
  haze(0, 0, 1.2, "#000000c0");
  c.restore();
  const metal = grad(
    -cos(light),
    -sin(light),
    cos(light),
    sin(light),
    base,
    high,
    glow,
    "#170f13",
    glow,
    high,
    base,
  );
  const rim = grad(-1, 0, 1, 0.4, "#161822", glow, high, base, high);
  const tone = grad(-0.8, -0.2, 0.75, 0.4, base, glow, high, glow, base);
  const exposure = 0.125 + (f.exposure ?? 0) * 0.029;
  function watch() {
    c.rotate(0.09 * sin(t) + rot * 0.021);
    const band = grad(-0.3, 0, 0.3, 0, "#17151a", base, glow, base, "#101113");
    c.fillStyle = band;
    c.fillRect(-0.29, -1.9, 0.58, 3.8);
    for (let i = -16; i <= 16; i++) line(-0.28, i * 0.115, 0.28, i * 0.115, "#05060aba", 0.014);
    for (const s of [-1, 1]) {
      line(0.245 * s, -1.8, 0.245 * s, 1.8, high + "66");
      line(s * 0.285, -1.8, s * 0.285, 1.8, rim, 0.012);
    }
    c.fillStyle = metal;
    c.fillRect(0.85, -0.098, 0.183, 0.196);
    for (let i = 0; i < 8; i++)
      line(0.917 + i * 0.015, -0.092, 0.917 + i * 0.015, 0.092, high + "bb", 0.004);
    disk(0, 0.045, 0.926, "#08070c");
    disk(0, 0, 0.93, metal);
    disk(0, 0, 0.895, "#121114");
    disk(0, 0, 0.878, rim);
    disk(0, 0, 0.832, base);
    disk(0, 0, 0.806, "#080b10");
    disk(0, 0, 0.792, grad(-1, -1, 0.6, 0.9, glow, base, "#0c1015"));
    for (let j = 0; j < 65 + grain * 3; j++) {
      const a = (j * tau) / (65 + grain * 3);
      line(0.12 * sin(a), 0.12 * cos(a), 0.78 * sin(a), 0.78 * cos(a), high + "16", 0.003);
    }
    for (let j = 0; j < 120; j++) {
      c.rotate(tau / 120);
      line(0, 0.876, 0, 0.912, j % 2 ? "#0a0b12" : high, 0.006);
      if (!(j % 2))
        line(
          0,
          0.772,
          0,
          j % 10 ? 0.743 : 0.61 - detail * 0.02,
          j % 10 ? high + "9b" : high,
          j % 10 ? 0.007 : 0.033,
        );
    }
    const inner = (a: number, b: number, r: number, rate: number) => {
      disk(a, b, r + 0.012, metal);
      disk(a, b, r, "#0e1218");
      c.save();
      c.translate(a, b);
      for (let j = 0; j < 24; j++) {
        c.rotate(tau / 24);
        line(0, r * 0.86, 0, r * 0.98, glow, 0.008);
      }
      disk(0, 0, r * 0.67, rim, r * 0.67, 0.005);
      c.rotate(t * rate);
      line(0, -r * 0.85, 0, r * 0.16, high, 0.012);
      disk(0, 0, 0.018, glow);
      c.restore();
    };
    inner(0, 0.395, 0.16 + detail * 0.008, 1.32);
    if (model === 0 || model === 1 || model === 5) inner(-0.396, 0, 0.143, -0.36);
    if (model === 1 || model === 3 || model === 5) inner(0.396, 0, 0.143, 0.86);
    if (model === 4 || model === 5) {
      c.save();
      c.rotate(-1.35);
      for (let i = 0; i < (model === 4 ? 5 : 9); i++) {
        c.beginPath();
        c.arc(0, 0, 0.547, i * 0.29, i * 0.29 + 0.25);
        c.strokeStyle = i % 2 ? high : "#ff5639";
        c.lineWidth = 0.065;
        c.stroke();
      }
      c.restore();
    }
    c.textAlign = "center";
    c.fillStyle = high;
    c.font = "0.065px serif";
    c.fillText("C A L I B R E", 0, -0.382);
    function hand(a: number, len: number, size: number, color: Style) {
      c.save();
      c.rotate(a);
      line(0, 0.105, 0, -len * (0.55 + 0.45 * v), color, size);
      if (size > 0.02) line(0, -0.115, 0, -len * (0.55 + 0.45 * v) + 0.035, high, size * 0.3);
      c.restore();
    }
    hand(-0.99 + t * 0.007, 0.448, 0.061, rim);
    hand(0.79 + t * 0.044, 0.67, 0.037, metal);
    hand(t * 1.15 + 0.35, 0.732, 0.011, glow);
    disk(0, 0, 0.055, metal);
    disk(0, 0, 0.02, "#1a1921");
    haze(0.72 * cos(light), 0.72 * sin(light), 0.47, high + "5c");
  }
  function vessel() {
    const n = 96;
    const lift = 0.12 + 0.032 * cos(t),
      mouth = [0.31, 0.21, 0.3, 0.84, 0.14, 0.4][model];
    function width(u: number) {
      const swell = pow(max(0, sin(u * PI)), 0.52 + detail * 0.22);
      return (
        (0.32 +
          u * (mouth - 0.32) +
          (0.26 + variant * 0.009 + v * 0.124) *
            swell *
            (1 + 0.27 * cos(u * PI * (model + 1) + k))) *
        (1 + 0.024 * sin(azimuth * 4 + u * 8))
      );
    }
    const height = model === 3 ? 1.19 : 1.9;
    for (let i = 0; i < n; i++) {
      const a = i / n,
        y = height * (0.5 - a),
        r = width(a);
      const glint = 0.32 * cos(azimuth + light + a * 1.52);
      const body = grad(-r, 0, r, 0, base, glow, high, glow, base, "#0c1115");
      disk(0, y, r, body, r * lift);
      if (i % (3 + (grain % 5)) === 0) disk(0, y, r, high + "70", r * lift, 0.005);
      for (let q = 0; q < 7 + floor(grain / 4); q++) {
        const z = (q * tau) / (7 + floor(grain / 4)) + azimuth + a * (0.7 + v);
        if (sin(z) > 0) disk(cos(z) * r, y + r * lift * sin(z), 0.007, high + "7c", 0.011);
      }
      disk(r * glint, y + r * lift * 0.93, r * 0.063, high + "23", 0.018);
    }
    const lip = width(1);
    disk(0, -height / 2, lip + 0.022, metal, lip * lift + 0.014);
    disk(0, -height / 2, lip * 0.92, grad(-lip, 0, lip, 0, base, "#06080a", base), lip * lift);
  }
  const project = (a: number, b: number, z: number): Point => {
    const q = cos(azimuth) * a + sin(azimuth) * z,
      d = cos(azimuth) * z - sin(azimuth) * a;
    return [q, b * 0.93 + d * 0.32, d - 0.29 * b];
  };
  function path(points: Point[], color: Style, size: number, fill?: Style) {
    c.beginPath();
    for (const [x, y] of points) c.lineTo(x, y);
    if (fill) {
      c.closePath();
      c.fillStyle = fill;
      c.fill();
    }
    c.strokeStyle = color;
    c.lineWidth = size;
    c.stroke();
  }
  function pendant() {
    const count = 10 + grain;
    line(0, -2, 0, -0.72, high, 0.008);
    line(0, -0.76, 0, 0, rim, 0.028);
    haze(0, 0, 1.3, glow + "ae");
    for (let side = 0; side < 2; side++) {
      if (side === 1) {
        disk(0, 0, 0.18 + 0.025 * detail, high);
        haze(0, 0, 0.69, high + "eb");
      }
      for (let j = 0; j < count; j++) {
        const a = (tau * j) / count;
        if (sin(a - azimuth) > 0 !== !!side) continue;
        const points: Point[] = [];
        for (let l = 0; l <= 38; l++) {
          const b = l / 38,
            z = a + b * (0.16 + model * 0.28);
          const r =
            0.088 +
            pow(max(0, sin(PI * b)), 0.54 + 0.16 * detail) *
              (0.58 + 0.22 * v + 0.135 * cos(b * model * PI + t * 0.8 + j * 0.18));
          points.push(project(r * cos(z), (b - 0.5) * 1.69, r * sin(z)));
        }
        path(points, metal, 0.04 - detail * 0.004);
        path(points, j % 3 ? glow : high, 0.006);
      }
    }
    disk(0, -0.78, 0.125, rim, 0.073);
    disk(0, 0.78, 0.092, metal, 0.048);
  }
  function tower() {
    const n = 10 + grain,
      sides = [4, 8, 4, 6, 5, 3][model] + detail;
    const ring = (i: number, dy: number) =>
      Array.from({ length: sides }, (_, j) => {
        const u = i / (n - 1),
          a = (j * tau) / sides + u * (0.223 + model * 0.24) + 0.37 * sin(t * 0.94 + u * 2);
        const r = 0.52 + 0.092 * sin(u * PI * (detail + 1) + model) - u * (0.07 + 0.024 * model);
        return project(r * cos(a), (0.52 - u) * (1.09 + 0.76 * v) + dy, r * sin(a));
      });
    for (let i = 0; i < n; i++) {
      const thickness = 0.39 / n;
      const bot = ring(i, thickness),
        top = ring(i, -thickness),
        above = i + 1 < n ? ring(i + 1, thickness) : null;
      for (let j = 0; j < sides; j++) {
        const next = (j + 1) % sides;
        const x = top[j],
          y = top[next];
        if (x[0] < y[0]) continue;
        const fill = grad(x[0], x[1], y[0], y[1], base, glow, base);
        path([x, y, bot[next], bot[j]], high + "55", 0.003, fill);
        if (above) {
          const h = above[j];
          line(x[0], x[1], h[0], h[1], high + "ad", 0.008);
        }
      }
      path(top, high + "8c", 0.005, i === n - 1 ? metal : base + "d5");
    }
  }
  function terrain() {
    const n = 23 + grain;
    for (let j = 0; j <= n; j++) {
      const z = (j / n) * 2 - 1,
        points: Point[] = [];
      for (let i = 0; i <= 88; i++) {
        const a = i / 44 - 1,
          d = a * a + z * z;
        const q =
          (0.29 * cos(a * 4 + t + model) +
            0.22 * sin(z * 7 - a * 4 + t * 0.8) +
            0.36 * cos(d * (6 + detail) + t * 0.67) +
            0.39) *
          Math.exp(-d * 1.65);
        points.push([
          a * 0.925 - z * 0.2 + 0.038 * sin(azimuth + z * 2),
          0.205 + 0.52 * z - v * q * 0.83 + 0.055 * cos(azimuth + a * 4),
          0,
        ]);
      }
      path(
        [
          ...points,
          ...points
            .slice()
            .reverse()
            .map(([x, y, z]): Point => [x, y + 0.23, z]),
        ],
        base,
        0.002,
        grad(0, -0.66, 0, 0.9, glow, base, "#070b14"),
      );
      path(points, j % 5 ? tone : high, j % 5 ? 0.006 : 0.012);
      for (let l = 3; l < 88; l += 11) disk(points[l][0], points[l][1], 0.006, high);
    }
  }
  function knot() {
    const pts: Point[] = [],
      n = 228 + grain * 4;
    for (let j = 0; j <= n; j++) {
      const a = (j * tau) / n,
        twist = (model + 2) * a + t * 0.7;
      const r = 0.625 + (0.207 + 0.031 * detail) * cos(twist);
      pts.push(
        project(r * cos(a * (2 + (model % 2))), r * sin(a * (2 + (model % 2))), 0.49 * sin(twist)),
      );
    }
    const sorted = pts
      .slice(1)
      .map((p, i) => ({ p, q: pts[i], i }))
      .sort((a, b) => a.p[2] - b.p[2]);
    for (const { p, q, i } of sorted) {
      const thick = (0.056 + 0.155 * v) * (1 + 0.32 * p[2]);
      line(q[0], q[1], p[0], p[1], base, thick);
      const d = 0.24 * cos((i / n) * tau * 3 + light);
      line(
        q[0] + d * thick,
        q[1] - 0.12 * thick,
        p[0] + d * thick,
        p[1] - 0.12 * thick,
        i % 4 ? rim : high,
        thick * 0.61,
      );
      line(
        q[0] + d * thick,
        q[1] - 0.28 * thick,
        p[0] + d * thick,
        p[1] - 0.28 * thick,
        high + "c0",
        thick * 0.12,
      );
    }
  }
  [watch, vessel, pendant, tower, terrain, knot][room]();
  haze(
    0.7 * cos(light),
    0.72 * sin(light),
    0.37 + 0.055 * bloom,
    high +
      Math.round(exposure * 340)
        .toString(16)
        .padStart(2, "0"),
  );
  c.restore();
  for (let i = 0; i < 22 + dust * 6; i++) {
    const px = w * frac(rnd(i + 13) + 0.012 * t * rnd(i + 4)),
      py = h * frac(rnd(i + 54) - t * 0.018 * rnd(i));
    disk(px, py, m * (0.0006 + 0.0014 * rnd(i + 90)), high + "80");
  }
}
