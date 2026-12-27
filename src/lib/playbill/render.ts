import { decode } from "./motion";
import { worlds, inks } from "./catalog";
export type Frame = {
  id: string;
  time: number;
  chapter: number;
  seed: number;
  tilt: number;
  zoom?: number;
  word?: string;
  poster?: boolean;
};
const { PI, sin, cos, floor, min } = Math,
  tau = 2 * PI;
const frac = (x: number) => x - floor(x),
  rnd = (n: number) => frac(1321.79 * sin(n * 53.91));
const palettes = ["#ff5943", "#ffd94e", "#c6ed35", "#88aaf7", "#ff862e", "#ff9bbf"];
export function paint(c: CanvasRenderingContext2D, f: Frame) {
  const [
    r,
    model,
    ink,
    slant,
    paper,
    dust,
    rows,
    lamp,
    drive,
    phase,
    view,
    face,
    pattern,
    letters,
    lens,
    roll,
    speed,
    shine,
  ] = decode(f.id);
  const { width: w, height: h } = c.canvas,
    portrait = h > w,
    side = min(w, h),
    world = worlds[r],
    black = "#151419",
    cream = "#fff4d9",
    accent = inks[ink].glow,
    base = inks[ink].base;
  const t = f.time * (0.45 + 0.075 * speed) + phase * 0.349 + f.chapter * 0.67 + f.seed * 0.13,
    u = t * (0.6 + 0.006 * drive) + drive * 0.43;
  const a = t * 0.53 + roll * 0.17 + lamp * 0.116,
    angle = (slant - 9) * 0.026 + f.tilt * 0.19;
  const paperColor = palettes[r],
    v = world.name.toUpperCase();
  const cx = w * ((portrait ? 0.5 : 0.705) + 0.024 * sin(u + view) + 0.029 * f.tilt),
    cy = h * ((portrait ? 0.346 : 0.483) + 0.032 * cos(t + view * 0.45));
  const radius =
    (portrait ? min(w * 0.365, h * 0.19) : min(w * 0.244, h * 0.344)) *
    (0.88 + lens * 0.012 + sin(u + view) * 0.024) *
    (f.zoom ?? 1);
  function line(x: number, y: number, X: number, Y: number, col: string, s: number) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(X, Y);
    c.strokeStyle = col;
    c.lineWidth = s;
    c.stroke();
  }
  function ring(x: number, y: number, rad: number, col: string | CanvasGradient, stroke = 0) {
    c.beginPath();
    c.arc(x, y, rad, 0, tau);
    if (stroke) {
      c.strokeStyle = col;
      c.lineWidth = stroke;
      c.stroke();
    } else {
      c.fillStyle = col;
      c.fill();
    }
  }
  function poly(coords: number[][], color: string) {
    c.beginPath();
    for (const [x, y] of coords) c.lineTo(x, y);
    c.closePath();
    c.fillStyle = color;
    c.fill();
  }
  c.save();
  c.fillStyle = paperColor;
  c.fillRect(0, 0, w, h);
  c.globalAlpha = 0.035 + 0.012 * paper;
  c.fillStyle = accent;
  c.fillRect(0, 0, w, h);
  c.globalAlpha = 1;
  // Animated printer's marks. A separate path for each of the twelve plate shapes.
  c.save();
  c.translate(cx, cy);
  c.scale(radius, radius);
  c.rotate(angle);
  const count = 10 + rows;
  c.globalAlpha = 0.23;
  for (let j = 0; j < count; j++) {
    const q = j / count,
      z = q * 2 - 1,
      s = sin(u + q * tau + model) * 0.16;
    switch (pattern) {
      case 0:
        line(-1.4, z + s, 1.4, z + s, black, 0.012);
        break;
      case 1:
        line(z * 1.33, -1.06, z * 1.33 + s, 1.06, black, 0.013);
        break;
      case 2:
        ring(s, 0, 0.54 + q * 0.7, black, 0.012);
        break;
      case 3:
        poly(
          [
            [z, -1],
            [z + 0.072, -1],
            [z + s, 1],
          ],
          black,
        );
        break;
      case 4:
        line(0, 0, 1.37 * sin(q * tau + t * 0.19), 1.37 * cos(q * tau + t * 0.19), black, 0.023);
        break;
      case 5:
        ring(sin(q * tau + u) * 1.02, cos(q * tau + u) * 1.02, 0.037 + 0.058 * q, black);
        break;
      case 6:
        c.strokeStyle = black;
        c.lineWidth = 0.011;
        c.strokeRect(-1.27 + q + s, -1.11 + q, 1.4, 1.4);
        break;
      case 7:
        line(z * 0.95 - 1, 1.13, z * 0.95 + 1, -1.13 + s, black, 0.013);
        break;
      case 8:
        poly(
          [
            [0, 0],
            [1.21 * sin(q * tau + t), 1.21 * cos(q * tau + t)],
            [1.2 * sin(q * tau + t + 0.048), 1.2 * cos(q * tau + t + 0.048)],
          ],
          black,
        );
        break;
      case 9:
        ring(0.83 * sin(q * tau + u), 0.83 * cos(q * tau + u), 0.37, black, 0.014);
        break;
      case 10:
        line(z * 1.2, -1.12, z * 1.2, -0.75 + s, black, 0.02);
        line(z * 1.2, 1.12, z * 1.2, 0.75 + s, black, 0.02);
        break;
      default:
        for (let k = 0; k < 22; k++)
          ring(k / 9 - 1.16, z + 0.1 * cos(u + k * 0.49 + z), 0.015, black);
    }
  }
  c.globalAlpha = 1;
  c.rotate(0.055 * sin(view + t) + 0.016 * (model - 12));
  const n = 6 + (model % 7);
  if (r === 0) {
    c.rotate(a);
    ring(0, 0, 1, black);
    for (let i = 0; i < 38; i++)
      ring(0, 0, 0.36 + i * 0.016, i % 4 === 0 ? "#fff4d94b" : "#fff4d91e", 0.003);
    for (let j = 0; j < 2; j++) {
      const g = c.createConicGradient(a * 0.1 + j * PI, 0, 0);
      g.addColorStop(0, "#ffffff00");
      g.addColorStop(0.06, "#ffffff49");
      g.addColorStop(0.12, "#ffffff00");
      ring(0, 0, 0.985, g);
    }
    ring(0, 0, 0.34, cream);
    ring(0, 0, 0.31, accent);
    ring(0, 0, 0.053, black);
    for (let i = 0; i < n; i++) {
      c.rotate(tau / n);
      line(0, 0.12, 0, 0.25, cream, 0.026);
    }
  } else if (r === 1) {
    for (let j = 0; j < 16; j++) {
      const q = j / 15,
        fold = -1.19 + q * 2.34 + 0.31 * sin(t + q * 3.4);
      c.save();
      c.translate(-0.21, 0.63);
      c.rotate(fold);
      poly(
        [
          [0, 0],
          [0.74, -0.08],
          [0.71, -1.42],
          [-0.04, -1.27],
        ],
        j % 3 === 0 ? black : j % 3 === 1 ? cream : accent,
      );
      for (let i = 0; i < n; i++)
        line(0.1, -0.34 - i * 0.065, 0.64, -0.42 - i * 0.065, j % 3 === 0 ? cream : black, 0.008);
      c.restore();
    }
  } else if (r === 2) {
    c.rotate(a * 0.45);
    for (let i = 11; i > 0; i--) ring(-i * 0.064, -i * 0.051, 0.68, black, 0.012);
    const g = c.createRadialGradient(-0.16, -0.23, 0.06, 0.16, 0.08, 0.84);
    g.addColorStop(0, "#fcffb2");
    g.addColorStop(0.56, "#c3eb08");
    g.addColorStop(1, base);
    ring(0.13, 0.11, 0.84, g);
    ring(0.13, 0.11, 0.84, black, 0.012);
    c.translate(0.13, 0.11);
    c.rotate(-a * 1.11);
    for (const sign of [-1, 1]) {
      c.beginPath();
      c.moveTo(sign * 0.3, -0.777);
      c.bezierCurveTo(sign * 0.032, -0.19, sign * 0.032, 0.19, sign * 0.3, 0.777);
      c.strokeStyle = cream;
      c.lineWidth = 0.056;
      c.stroke();
    }
  } else if (r === 3) {
    for (let i = 0; i < n; i++) {
      const q = i / n,
        y = 0.79 - 1.56 * q,
        rot = t * 0.53 + q * 2.1 + 0.3 * sin(u);
      const vertices = Array.from({ length: 4 }, (_, j) => [
        0.89 * sin(rot + (j * PI) / 2),
        y + 0.31 * cos(rot + (j * PI) / 2),
      ]);
      for (let j = 0; j < 4; j++) {
        const l = vertices[j],
          b = vertices[(j + 1) % 4];
        if (l[0] > b[0]) continue;
        poly([l, b, [b[0], b[1] + 0.13], [l[0], l[1] + 0.13]], j % 2 ? black : base);
      }
      poly(vertices, i % 2 ? cream : accent);
    }
  } else if (r === 4) {
    c.rotate(a * 1.6);
    ring(0, 0, 0.94, black, 0.133);
    ring(0, 0, 0.847, cream, 0.032);
    for (let j = 0; j < 3 * n; j++) {
      c.rotate(tau / (3 * n));
      line(0.084, 0, 0.805, 0.22, black, 0.012);
      line(0.91, 0, 0.987, 0, cream, 0.012);
    }
    ring(0, 0, 0.214, black);
    ring(0, 0, 0.133, accent);
    ring(0, 0, 0.045, cream);
    for (let i = 0; i < 3; i++) {
      c.rotate(tau / 3);
      c.fillStyle = cream;
      c.fillRect(-0.06, 0.47, 0.12, 0.3);
    }
  } else {
    for (let i = n * 3; i >= 0; i--) {
      const q = i / (n * 3);
      c.save();
      c.rotate(q * tau + t * 0.32);
      c.translate(0.28 * sin(t * 0.81 + q * tau), -0.49);
      c.beginPath();
      c.ellipse(0, 0, 0.24 + 0.14 * sin(u + q * 5), 0.61, q * PI + 0.33 * sin(t), 0, tau);
      c.fillStyle = i % 3 === 0 ? accent : i % 3 === 1 ? black : cream;
      c.fill();
      c.restore();
    }
  }
  c.restore();
  const light = c.createRadialGradient(
    cx + radius * cos(a) * 0.59,
    cy + radius * sin(a) * 0.59,
    0,
    cx,
    cy,
    radius * 1.23,
  );
  light.addColorStop(0, "rgba(255,255,255," + (0.13 + shine * 0.025) + ")");
  light.addColorStop(1, "#ffffff00");
  c.fillStyle = light;
  c.fillRect(0, 0, w, h);
  c.fillStyle = black;
  c.globalAlpha = 0.2;
  for (let j = 0; j < 85 + dust * 18; j++)
    c.fillRect(w * rnd(j + model), h * rnd(j + 302), 0.0019 * side, 0.0019 * side);
  c.globalAlpha = 1;
  // Kinetic type follows the edge of the artwork.
  const families = [
    "Arial",
    "Impact",
    "Georgia",
    "Times New Roman",
    "Arial Black",
    "monospace",
    "serif",
    "sans-serif",
    "Arial",
    "Georgia",
  ];
  c.font =
    (face % 3 === 0 ? "italic " : "") +
    "900 " +
    side * (0.029 + 0.0014 * face) +
    "px " +
    families[face];
  c.textAlign = "center";
  c.textBaseline = "middle";
  const message =
    " ✦ " + v + "  /  " + (f.word || world.works[model * 10 + f.seed].title).toUpperCase() + "   ";
  const y = h * (portrait ? 0.577 : 0.893),
    pitch = w / (portrait ? 25 : 55),
    step = frac(t * 0.73);
  c.fillRect(0, y - side * 0.035, w, side * 0.07);
  c.fillStyle = cream;
  for (let j = -1; j < w / pitch + 2; j++) {
    const q = u + j * 0.32 + letters * 0.35;
    c.save();
    c.translate(
      (j - step) * pitch + pitch * 0.21 * sin(q + letters),
      y + side * 0.009 * sin(q * (1 + 0.079 * letters)),
    );
    c.rotate(0.026 * (letters + 1) * cos(q));
    c.scale(1, 0.87 + 0.12 * sin(q + face));
    c.fillText(
      message[(j + message.length + floor(t * 0.73)) % message.length],
      0,
      0,
      pitch * 1.25,
    );
    c.restore();
  }
  c.restore();
}
