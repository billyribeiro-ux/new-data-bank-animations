import {
  type Frame,
  PI,
  tau,
  hash,
  sin,
  cos,
  seq,
  clamp,
  wrap,
  bold,
  tall,
  book,
  mono,
} from "./kit";
import { variety } from "./editions";

export function journey(f: Frame) {
  const { p, q, slot, fg, hot, bg, chars, textBox, at, r, line, dot } = f;
  const k = variety(f.id);
  function path(u: number) {
    const t = u * tau,
      x = (u - 0.5) * 944,
      s = sin(t),
      c = cos(t);
    switch (k) {
      case 0:
        return [x, r * (0.42 - 0.96 * sin(t * 0.5))];
      case 1:
        return [x, r * (0.52 - 0.26 * (Math.floor(u * 5) + 0.1 * sin(t * 5)))];
      case 2:
        return [x, r * (0.48 - 0.91 * c * c)];
      case 3:
        return [x, r * 0.42 * sin(t * 2)];
      case 4:
        return [r * 0.73 * sin(t), -r * 0.73 * cos(t)];
      case 5:
        return [x, -r * 0.52 * Math.abs(sin(t * 1.5)) + r * 0.2];
      case 6:
        return [x + 56 * c, r * 0.45 * sin(t * 2.5)];
      case 7:
        return [x, r * (u - 0.5) * 1.22];
      case 8:
        return [x, r * (0.57 - 2.2 * Math.abs(0.5 - u))];
      default:
        return [x, r * 0.48 * s];
    }
  }
  line(
    seq(241, (i) => path(i / 240)),
    hot,
    2,
  );
  const letters = chars.length < 3 ? [...chars, " ", ...chars] : chars;
  const n = letters.length,
    w = Math.min(960 / (n + 0.1), r * 0.54);
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n,
      t = u * tau + q,
      s = sin(t),
      b = cos(t);
    const v = slot === 0 ? wrap(u + p) : slot === 4 ? clamp(u + 0.16 * s * sin(u * PI)) : u;
    const [x, y] = path(v),
      [a, d] = path(v + 0.001);
    let dx = 0,
      dy = 0,
      angle = Math.atan2(d - y, a - x),
      z = 1,
      sy = 1;
    if (slot === 0) {
      z = 0.7 + 0.32 * sin(v * PI);
      sy = z;
    }
    if (slot === 1) {
      dy = -r * 0.4 * Math.abs(s);
      angle += 0.5 * b;
    }
    if (slot === 2) {
      dy = r * 0.47 * s * s;
      angle = 0.4 * b;
      sy = 0.65 + 0.42 * Math.abs(b);
      line(
        [
          [x, y],
          [x, y + dy],
        ],
        fg,
        2,
      );
    }
    if (slot === 3) {
      angle += 0.95 * s;
      z = 0.74 + 0.28 * b;
      sy = z;
    }
    if (slot === 4) {
      angle = 0.52 * b;
      sy = 1 + 0.5 * b;
    }
    if (slot === 5) {
      dy = r * 0.44 * b;
      sy = 0.18 + Math.abs(s);
      angle = sin(t * 2) * 0.26;
    }
    if (slot === 6) {
      dx = x * 0.17 * sin(2 * q);
      z = 0.6 + 0.52 * Math.abs(s);
      sy = 1.45 - 0.67 * z;
    }
    if (slot === 7) {
      angle *= 0.28;
      dy = 25 * s;
      dx = 19 * b;
    }
    dot(x, y, 5, hot);
    at(
      x + dx,
      y + dy,
      () => {
        const letter = (x: number, y: number, color: string, outline = 0) =>
          textBox(letters[i], x, y, w * 0.84, w * 1.24, color, k % 2 ? tall : bold, outline);
        if (slot === 7) for (let j = 5; j > 0; j--) letter(j * 8 * s, j * 9 * b, hot, 1);
        letter(0, 0, bg, 5);
        letter(0, 0, b > 0.68 ? hot : fg);
      },
      angle,
      z,
      sy,
    );
  }
}
export function verse(f: Frame) {
  const { c, h, q, slot, fg, hot, bg, text, at, label, box, r } = f;
  const k = variety(f.id);
  const words = text.split(/\s+/),
    n = words.length;
  const height = Math.min(h * 0.78, 1180);
  const font = [book, tall, book, bold, mono, book, mono, book, bold, tall][k];
  c.font = font;
  const lines = [3, 2, 4, 1, 1, 1, 2, 3, 2, 1][k];
  const rows = Math.ceil(n / lines),
    cell = 1010 / lines;
  const b = Math.min(height / rows, 178);
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / lines),
      column = i % lines;
    const u = (i + 0.5) / n,
      v = (row + 0.5) / rows,
      a = q - u * tau;
    let x = (column - (Math.min(n - row * lines, lines) - 1) / 2) * cell,
      y = (row + 0.5 - rows / 2) * b,
      angle = 0;
    let width = cell * 0.84,
      size = b * 0.78;
    if (k === 1) y += column * b * 0.38;
    if (k === 2) {
      y += (row % 2 ? 0.25 : -0.25) * b;
      angle = -0.17;
    }
    if (k === 3) x = i % 2 ? -175 : 175;
    if (k === 4) {
      x = (0.5 - v) * 680;
      angle = 0.16;
    }
    if (k === 5) {
      angle = tau * u;
      x = r * 0.65 * sin(angle);
      y = -r * 0.65 * cos(angle);
      width = (r * 3.55) / n;
      size = width * 0.63;
    }
    if (k === 6) {
      size *= column ? 0.52 : 1.05;
      x += column ? -50 : 0;
    }
    if (k === 7) {
      y += b * 0.24 * cos(u * tau);
      x += sin(v * tau) * 64;
    }
    if (k === 8) {
      x += 75 * sin(v * tau);
      y += column * b * 0.3;
    }
    if (k === 9) {
      x = (v - 0.5) * 630;
      angle = -0.17;
    }
    if (k === 3 || k === 4 || k === 9) width = 492;
    const s = Math.min(size, (width * 100) / Math.max(1, c.measureText(words[i]).width));
    const w = (c.measureText(words[i]).width * s) / 100,
      light = (1 + cos(a)) / 2;
    const ink = light > 0.82 ? hot : fg;
    at(
      x,
      y,
      () => {
        if (slot === 0 && light > 0.78) box(-w * 0.56, -s * 0.51, w * 1.12, s * 1.05, hot);
        if (slot === 1) c.scale(1, 0.08 + 0.92 * Math.abs(sin(a)));
        if (slot === 2) c.globalAlpha = 0.12 + 0.88 * light ** 3;
        if (slot === 3) c.translate((1 - light) * (i % 2 ? 1 : -1) * 99, 0);
        if (slot === 4) box(-w / 2, s * 0.47, w * light, Math.max(3, s * 0.09), hot);
        if (slot === 5) c.scale(0.74 + 0.52 * light ** 3, 0.74 + 0.52 * light ** 3);
        if (slot === 6) c.rotate(sin(a) * 0.48);
        if (slot === 7) c.translate(31 * sin(a), Math.min(54, b * 0.38) * cos(a));
        label(words[i], 0, 0, s, slot === 0 && light > 0.78 ? bg : ink, font);
      },
      angle,
    );
  }
}
let previous = "",
  points: number[][] = [];
function raster(text: string) {
  if (previous === text) return points;
  const canvas = document.createElement("canvas");
  canvas.width = 96;
  canvas.height = 40;
  const c = canvas.getContext("2d")!;
  c.font = bold;
  const m = c.measureText(text);
  c.scale(
    92 / Math.max(1, m.width),
    35 / Math.max(1, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent),
  );
  c.fillText(text, 0, m.actualBoundingBoxAscent + 2);
  const data = c.getImageData(0, 0, 96, 40).data;
  points = [];
  for (let i = 0; i < 96 * 40; i++)
    if (data[4 * i + 3] > 85) points.push([(i % 96) - 48, Math.floor(i / 96) - 20]);
  previous = text;
  return points;
}
export function matrix(f: Frame) {
  const { c, q, slot, fg, hot, bg, text, dot, box, line, r } = f;
  const k = variety(f.id),
    stretch = Math.min(20, r * 0.043);
  const all = raster(text);
  for (let i = 0; i < all.length; i++) {
    const [a, b] = all[i],
      u = a / 48,
      v = b / 20,
      x = 11.8 * a,
      y = stretch * b;
    const t = q + u * 3 + v,
      h = hash(i),
      s = sin(t),
      d = cos(t);
    let X = x,
      Y = y,
      z = 1,
      alpha = 1;
    if (slot === 0) {
      X += 180 * h * s ** 3;
      Y += 118 * sin(i) * s ** 4;
      alpha = 1 - 0.6 * Math.abs(s) ** 3;
    }
    if (slot === 1) {
      Y += sin(t * 1.45) * r * 0.17;
      X += 21 * cos(t + v * 3);
    }
    if (slot === 2) {
      const dx = 435 * cos(q) - x,
        dy = r * 0.42 * sin(2 * q) - y,
        g = 0.59 * Math.exp(-(dx * dx + dy * dy) / 29000);
      X += dx * g;
      Y += dy * g;
      z = 1 - g;
    }
    if (slot === 3) {
      X += sin(q + b * 0.32) * 78;
      Y += cos(q + a * 0.09) * 27;
    }
    if (slot === 4) {
      Y += 0.35 * r * (1 + s) * h;
      z = 0.36 + 0.83 * Math.abs(d);
    }
    if (slot === 5) {
      const g = sin(q) * 1.85 * Math.exp(-u * u - v * v);
      X = x * cos(g) - y * sin(g);
      Y = y * cos(g) + x * sin(g);
    }
    if (slot === 6) {
      Y += r * 0.52 * Math.abs(sin(q + h * 0.52 + u * 1.7)) ** 4;
      X += 15 * h * d;
    }
    if (slot === 7) {
      z = 0.22 + Math.abs(s);
      Y += 13 * cos(t * 3);
      alpha = 0.4 + 0.6 * Math.abs(d);
    }
    const ink = d > 0.61 ? hot : fg;
    const l = z * 5.2;
    c.globalAlpha = alpha;
    if (k === 0) box(X - l, Y - l, 2 * l, 2 * l, ink);
    if (k === 1) {
      dot(X, Y, l * 0.7, ink);
      line(
        [
          [X, Y],
          [X, Y + 8],
        ],
        ink,
        1,
      );
    }
    if (k === 2)
      line(
        [
          [X - l * s, Y - l * d],
          [X + l * s, Y + l * d],
        ],
        ink,
        2.6,
      );
    if (k === 3) {
      box(X - l, Y - 1, l * 2, 2, ink);
      box(X - 1, Y - l, 2, l * 2, ink);
    }
    if (k === 4) box(X - l, Y - l * 0.5, l * 2, l, ink);
    if (k === 5) dot(X, Y, l * (1 + 0.43 * d), ink);
    if (k === 6)
      line(
        [
          [X - l, Y],
          [X, Y + l],
          [X + l, Y],
          [X, Y - l],
        ],
        ink,
        1,
        true,
      );
    if (k === 7) {
      dot(X - 2, Y - 2, l * 0.45, ink);
      dot(X + 2, Y + 2, l * 0.45, ink);
    }
    if (k === 8)
      line(
        [
          [X - l, Y + l],
          [X + l, Y - l],
        ],
        ink,
        3,
      );
    if (k === 9) {
      dot(X, Y, l, ink);
      dot(X, Y, l * 0.46, bg);
    }
  }
}
