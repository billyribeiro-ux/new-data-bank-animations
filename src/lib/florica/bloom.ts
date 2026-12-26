import { decode } from "./motion";
import { inks } from "./catalog";
export type Frame = {
  id: string;
  time: number;
  chapter: number;
  tilt: number;
  seed: number;
  side?: number;
  zoom?: number;
  bank?: number;
  view?: number;
  exposure?: number;
  overlay?: boolean;
  opening?: number;
  mirror?: boolean;
};
const { PI, sin, cos, min, floor, pow } = Math,
  turn = PI * 2;
const fract = (n: number) => n - floor(n);
const hash = (i: number) => fract(sin(125.7 * i + 36) * 7347.123);
export function paint(c: CanvasRenderingContext2D, f: Frame) {
  const [kind, ink, lean, garden, pollen, leaf, heart, wind, lens, turning, tempo, dew] = decode(
    f.id,
  );
  const { high, base, glow } = inks[ink],
    { width: w, height: h } = c.canvas;
  const side = f.side ?? 0,
    mobile = w <= h,
    unit = min(w, h),
    seed = f.seed;
  const t = f.time * (0.49 + tempo * 0.068) + 0.11 * f.chapter + seed * 0.33;
  const strength = 0.013 + (wind % 12) * 0.004,
    mode = floor(wind / 12);
  const drift = (a: number) =>
    strength *
    (sin(a * (1 + mode * 0.17) + t * (0.7 + mode * 0.12)) + cos(2.1 * t - a * 2 + mode) * 0.4);
  const scale = unit * (mobile && side ? 0.326 : 0.351) * (0.86 + lens * 0.015) * (f.zoom ?? 1);
  const x = w * (0.5 + (mobile ? 0 : side * 0.191) + 0.046 * f.tilt + 0.19 * drift(1)),
    y = h * (mobile && side ? 0.307 : 0.485) + unit * 0.024 * cos(t * 0.65);
  const angle =
    (lean - 9.5) * 0.06981 + 0.185 * sin(t * 0.35) + 0.32 * f.tilt + (f.bank ?? 0) + drift(0);
  const shade = ["#082820", "#182729", "#281b2c", "#233226", "#31201d"][garden % 5];
  function haze(x: number, y: number, r: number, col: string) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, col.slice(0, 7) + "00");
    c.fillStyle = g;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  function ellipse(x: number, y: number, a: number, b: number, color: string, rotation = 0) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, a, b, rotation, 0, turn);
    c.fill();
  }
  c.save();
  const wash = c.createRadialGradient(x, y, 0, x, y, unit * 1.03);
  wash.addColorStop(0, "#436451");
  wash.addColorStop(0.48, shade);
  wash.addColorStop(1, "#070f0c");
  c.fillStyle = wash;
  c.fillRect(0, 0, w, h);
  haze(x + scale * (f.view ?? 0), y - 0.49 * scale, scale * 1.7, glow + "44");
  for (let i = 0; i < 26; i++) {
    const a = hash(i + garden * 51),
      r = unit * (0.016 + a * 0.116);
    haze(
      w * hash(i * 22 + garden) + 0.18 * r * cos(t + i),
      h * hash(2 * i + garden * 53) + 0.23 * r * sin(t + i),
      r,
      i % 2 ? high + "19" : "#bbf2ac15",
    );
  }
  c.translate(x, y);
  c.scale(f.mirror ? -scale : scale, scale);
  c.lineCap = "round";
  if (f.overlay) {
    c.strokeStyle = "#f3dead80";
    c.lineWidth = 0.0026;
    for (const r of [1.09, 1.13]) {
      c.beginPath();
      c.arc(0, 0, r, 0, turn);
      c.stroke();
    }
    for (let i = 0; i < 96; i++) {
      const a = (i * turn) / 96 + angle * 0.3;
      ellipse(1.11 * cos(a), 1.11 * sin(a), i % 8 ? 0.004 : 0.013, 0.004, high, a);
    }
  }
  const stem = 0.34 * cos(angle * 2) + drift(0.5);
  c.beginPath();
  c.moveTo(0, 0);
  c.bezierCurveTo(stem, 1.05, -stem, 1.1, stem * 0.5, 3);
  c.strokeStyle = "#4e7953";
  c.lineWidth = 0.034;
  c.stroke();
  c.strokeStyle = "#cddba173";
  c.lineWidth = 0.006;
  c.stroke();
  const type = floor(leaf / 8);
  for (let i = 0; i < 4 + (leaf % 8); i++) {
    c.save();
    const a = angle * 0.4 + 2.4 * i + leaf * 0.15 + drift(i);
    c.rotate(a);
    c.translate(0.12, 0);
    c.scale(0.92 + 0.34 * hash(i + seed), 0.62 + type * 0.19);
    const edge = 0.105 + type * 0.045;
    const g = c.createLinearGradient(0.6, -edge, 0.65, edge);
    g.addColorStop(0, "#1c4336");
    g.addColorStop(0.48, "#729166");
    g.addColorStop(0.51, "#274c3a");
    g.addColorStop(1, "#122f27");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(0.52, -edge * 1.1, 0.73, -edge, 1.12, 0.07);
    c.bezierCurveTo(0.72, edge, 0.62, edge * 1.42, 0, 0);
    c.fill();
    c.lineWidth = 0.002;
    c.strokeStyle = "#dbeb9e65";
    c.beginPath();
    c.moveTo(0.2, 0);
    c.lineTo(1.12, 0.07);
    for (let j = 0; j < 11; j++) {
      const u = 0.23 + j * 0.064;
      for (const sign of [-1, 1]) {
        c.moveTo(u, u * 0.05);
        c.lineTo(u + 0.145, u * 0.05 + sign * edge * 0.69 * sin(PI * u));
      }
    }
    c.stroke();
    c.restore();
  }
  haze(0, 0.07, 1.12, "#020806cc");
  c.rotate(angle);
  const species = floor(kind / 4),
    detail = kind % 4;
  const count = [6, 5, 15, 11, 7, 19][species] + detail;
  const layers = [2, 2, 2, 4, 4, 2][species],
    opening = f.opening ?? 1;
  c.scale(1, 0.89 + 0.091 * cos(t * 0.62 + turning * 0.32));
  c.rotate((turning * turn) / 16 + 0.076 * t);
  const bloom = 0.89 + 0.08 * sin(t * 0.76) + 0.026 * cos(t * 2.2);
  const lightAngle = (f.view ?? 0) * 1.3 + 1.17;
  for (let layer = 0; layer < layers; layer++) {
    const length = pow([0.81, 0.79, 0.81, 0.75, 0.74, 0.63][species], layer) * bloom;
    for (let j = 0; j < count; j++) {
      const theta = ((j + 0.5 * layer) * turn) / count + layer * 0.16 + drift(j) * 0.42;
      const rnd = hash(j + layer * 42 + seed * 11),
        bend = drift(theta) + 0.083 * (rnd - 0.5) + (species === 5 ? 0.12 : 0);
      const width =
        [0.232, 0.54, 0.115, 0.174, 0.348, 0.074][species] *
        (0.9 + rnd * 0.19) *
        (1 - detail * 0.04);
      const tip = [0.02, 0.76, 0.4, 0.13, 0.87, 0.28][species];
      c.save();
      c.rotate(theta);
      const height = length * (0.94 + rnd * 0.14) * (0.63 + 0.37 * opening + drift(theta) * 0.6);
      c.scale(height, width * length * (0.72 + 0.28 * opening + 0.14 * cos(t + j + layer)));
      const path = new Path2D();
      path.moveTo(0.01, 0);
      path.bezierCurveTo(0.36, -0.35 + bend, 0.65, -1.26 + bend, 0.917, -tip + bend);
      path.bezierCurveTo(1.06, -tip * 0.45 + bend, 0.99, -0.04 + bend, 1.03 + rnd * 0.027, bend);
      path.bezierCurveTo(1.02, tip * 0.9 + bend, 0.78, 1.09 + bend, 0.54, 0.76);
      path.quadraticCurveTo(0.26, 0.38, 0.01, 0);
      const g = c.createLinearGradient(0.09, -0.37, 0.99, 0.09);
      g.addColorStop(0, base);
      g.addColorStop(0.36, glow);
      g.addColorStop(0.72, glow);
      g.addColorStop(1, high);
      c.fillStyle = g;
      c.fill(path);
      const fold = c.createLinearGradient(0.56, -0.94 + bend, 0.56, 0.82 + bend);
      fold.addColorStop(0, high + "ca");
      fold.addColorStop(0.24, base + "70");
      fold.addColorStop(0.49, high + "55");
      fold.addColorStop(0.54, base + "55");
      fold.addColorStop(1, base + "cb");
      c.fillStyle = fold;
      c.fill(path);
      c.fillStyle = base;
      c.globalAlpha =
        0.08 + 0.22 * (1 + sin(theta + lightAngle + t * 0.23)) - 0.018 * (f.exposure ?? 0);
      c.fill(path);
      c.globalAlpha = 1;
      c.clip(path);
      const veins = unit > 530 ? 18 : 9;
      for (let k = 0; k < 2; k++) {
        c.beginPath();
        for (let l = k; l < veins; l += 2) {
          const v = (l / veins - 0.5) * 1.75;
          c.moveTo(0.07, 0);
          c.bezierCurveTo(
            0.43,
            v * 0.34,
            0.71,
            v * 1.18 + bend,
            1.07,
            v * 0.6 + bend + 0.043 * sin(9 * l),
          );
        }
        c.lineWidth = 0.005;
        c.strokeStyle = k ? high + "6b" : base + "61";
        c.stroke();
      }
      if (detail === 3)
        for (let v = 0; v < 10; v++)
          ellipse(
            0.32 + hash(v + 9) * 0.32,
            (hash(j * 7 + v) - 0.5) * 0.84,
            0.014,
            0.033,
            base + "ac",
          );
      c.restore();
    }
  }
  const cores = ["#fbb942", "#faf2cc", "#81472f", "#df8249", "#fcceae", "#bbd867"];
  const core = cores[floor(heart / 9)],
    radius = 0.126 + 0.009 * (heart % 9);
  haze(0, 0, radius * 1.85, "#321508ed");
  ellipse(0, 0, radius, radius, "#3c210d");
  for (let j = 0; j < 140; j++) {
    const a = j * 2.39996,
      u = radius * Math.sqrt(j / 140),
      s = 0.012 + 0.004 * cos(j + t);
    ellipse(u * cos(a), u * sin(a), s, s * 0.8, j % 4 ? core : high, a);
  }
  for (let j = 0; j < 32; j++) {
    const a = (j * turn) / 32 + drift(j),
      r = radius + 0.061 * hash(j) + 0.03 + 0.012 * cos(t + j);
    c.beginPath();
    c.moveTo(radius * 0.77 * cos(a), radius * 0.77 * sin(a));
    c.lineTo(r * cos(a), r * sin(a));
    c.lineWidth = 0.003;
    c.strokeStyle = high + "dc";
    c.stroke();
    ellipse(r * cos(a), r * sin(a), 0.023, 0.011, j % 3 ? core : high, a);
  }
  for (let i = 0; i <= dew; i++) {
    const a = i * 2.399 + seed,
      r = 0.28 + 0.42 * hash(i + 6),
      xx = r * cos(a),
      yy = r * sin(a),
      d = 0.012 + 0.02 * hash(i);
    ellipse(xx, yy, d, d, base + "70");
    ellipse(xx, yy, d * 0.83, d * 0.8, "#ffffff44");
    ellipse(xx - d * 0.39, yy - d * 0.35, d * 0.28, d * 0.22, "#ffffffef");
  }
  c.restore();
  for (let i = 0; i < 36 + pollen * 7; i++) {
    const u = hash(i + 17),
      a = t * (0.33 + u * 0.23) + mode * 0.7;
    const px = fract(hash(i * 4) + 0.07 * cos(a + i) + drift(i) * 0.76) * w,
      py = fract(hash(i * 5 + 12) - t * 0.023 * (0.45 + u) + 0.04 * sin(i + a)) * h;
    const r = unit * (0.0007 + 0.0028 * u * u);
    ellipse(px, py, r * 1.2, r * 0.62, high + "b0", a + i);
    if (i % 9 === 0) haze(px, py, r * 4, high + "5c");
  }
}
