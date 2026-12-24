import { contours } from "d3-contour";
import { interpolateInferno, interpolateGnBu, interpolateTurbo } from "d3-scale-chromatic";
import { createNoise2D } from "simplex-noise";
import { type Frame, hash, PI, tau, cos, sin, seq } from "./kit";
import { variety } from "./editions";
let seed = 0;
const noise = createNoise2D(() => hash(++seed));
export function field(f: Frame) {
  const { c, q, slot, fg, hot, r, h, line, dot } = f;
  const k = variety(f.id);
  const phase = (x: number, y: number) => {
    const a = Math.atan2(y, x),
      d = Math.hypot(x, y);
    switch (k) {
      case 0:
        return a + PI / 2 + 0.42 * sin(q + d * 4);
      case 1:
        return Math.atan2(y, x - 0.55) - Math.atan2(y, x + 0.55) + q;
      case 2:
        return sin(y * 6 + q + x * 2) * 0.77;
      case 3:
        return noise(x + cos(q), y + sin(q)) * 4;
      case 4:
        return a - d * 4 + q;
      case 5:
        return sin(d * 9 - q * 2) + a;
      case 6:
        return sin(x * 4 + q) + cos(4 * y - q);
      case 7:
        return Math.atan2(sin(y * 6 + q), cos(x * 6 - q));
      case 8:
        return a + 0.87 * sin(a * 5 + q);
      default:
        return 0.785 * Math.round(4 * noise(x * 1.5 + q * 0.3, y * 1.5));
    }
  };
  const grid = slot === 2 || slot === 7;
  const count = grid ? 28 * Math.ceil(h / 44) : slot === 3 ? 280 : 540;
  for (let i = 0; i < count; i++) {
    const u = hash(i),
      v = hash(i + 600),
      t = q + u * 12;
    let x = grid ? ((i % 28) - 13.5) * 42 : (u - 0.5) * 1350;
    let y = grid ? (Math.floor(i / 28) + 0.5) * 44 - h / 2 : (v - 0.5) * h * 1.14;
    const size = grid ? 35 : 45 + 55 * hash(2 * i);
    const n = [15, 6, 1, 32, 12, 2, 9, 1][slot];
    const path = [[x, y]];
    for (let j = 0; j < n; j++) {
      const a = phase(x / r, y / r);
      x += ((cos(a) * size) / n) * (slot === 3 ? 3 : 1);
      y += ((sin(a) * size) / n) * (slot === 3 ? 3 : 1);
      path.push([x, y]);
    }
    const col = sin(t) > 0.38 ? hot : fg;
    if (slot === 0 || slot === 3) {
      c.globalAlpha = slot === 0 ? 0.76 : 0.55;
      line(path, col, slot === 0 ? 2.6 : 1.55);
      dot(x, y, slot === 0 ? 3.6 : 1.7, col);
    }
    if (slot === 1) {
      for (let j = 1; j < n; j += 2) line([path[j], path[j + 1]], col, 4);
    }
    if (slot === 2) {
      line(path, col, 3);
      dot(x, y, 5, hot);
    }
    if (slot === 4)
      for (let j = 0; j <= n; j++) {
        c.globalAlpha = (j + 1) / (n + 1);
        dot(path[j][0], path[j][1], j * 0.45, col);
      }
    if (slot === 5 || slot === 7) {
      const [a, b] = path[0],
        dx = (x - a) * 0.17,
        dy = (y - b) * 0.17;
      line(
        [
          [a + dy, b - dx],
          [x, y],
          [a - dy, b + dx],
        ],
        col,
        1,
        true,
      );
      if (slot === 7) dot(a, b, 3, fg);
    }
    if (slot === 6) {
      line(path, col, 2);
      line(
        path.map(([x, y]) => [x + 6, y + 6]),
        hot,
        2,
      );
    }
  }
}

export function terrain(f: Frame) {
  const { c, q, slot, h, fg, hot, bg } = f;
  const k = variety(f.id),
    w = 82,
    b = Math.max(24, Math.round((h * w) / 1200));
  const time = q + 0.43 * sin(q * 2 + slot);
  const a = cos(time),
    d = sin(time);
  const values = Array.from({ length: w * b }, (_, i) => {
    const x = ((i % w) / w - 0.5) * 3,
      y = ((Math.floor(i / w) - b / 2) * 3) / w,
      r = Math.hypot(x, y),
      angle = Math.atan2(y, x);
    switch (k) {
      case 0:
        return sin(5 * x + time) * cos(y * 4 - d) * 0.7 + 0.34 * noise(x, y);
      case 1:
        return noise(x + 0.66 * d, y + 0.7 * a);
      case 2:
        return sin(9 * r - time * 2) * 0.55 + 0.28 * cos(3 * x - time);
      case 3:
        return 0.83 * cos(5 * (r + 0.11 * sin(angle * 4 + time))) * Math.exp(-r * 0.48) + 0.16 * a;
      case 4:
        return sin(y * 8 + 2 * sin(3 * x - time) + d) * 0.74 + 0.16 * sin(x + time);
      case 5:
        return (
          0.86 -
          2 * Math.min(Math.hypot(x - 0.55 * a, y - 0.4 * d), Math.hypot(x + 0.7 * a, y + 0.52 * d))
        );
      case 6:
        return 0.66 * cos(7 * x + 2.1 * cos(y * 4 + time)) + noise(x * 0.7, y * 0.7) * 0.32;
      case 7:
        return 0.74 * noise(x + noise(x * 2 + d, y + a), y - d * 0.41) + 0.21 * sin(y * 6 + time);
      case 8:
        return sin(angle * 6 + time * 2 - r * 3) * 0.73 + 0.2 * sin(x * y + time);
      default:
        return (
          0.38 * sin(5 * (x - y) + time) +
          0.4 * Math.tanh((x + y + d * 0.32) * 9) +
          0.14 * noise(x + d, y)
        );
    }
  });
  const n = [12, 7, 11, 16, 9, 13, 12, 8][slot];
  const levels = contours()
    .size([w, b])
    .thresholds(Array.from({ length: n }, (_, i) => (i * 1.42) / n - 0.68))(values);
  c.translate(-600, -h / 2);
  levels.forEach(({ coordinates }, i) => {
    const u = i / n;
    const path = new Path2D();
    for (const polygon of coordinates)
      for (const ring of polygon) {
        ring.forEach(([x, y], j) => {
          const X = ((x - 0.5) * 1200) / (w - 1),
            Y = ((y - 0.5) * h) / (b - 1);
          if (!j) path.moveTo(X, Y);
          else path.lineTo(X, Y);
        });
        path.closePath();
      }
    if (slot === 3) c.setLineDash([13, 9]);
    if (slot === 5) c.setLineDash([64, 6, 3, 7]);
    c.lineDashOffset = -q * 24;
    c.fillStyle = [
      i % 2 ? bg : fg,
      i % 3 === 0 ? fg : i % 3 === 1 ? hot : bg,
      interpolateInferno(u),
      bg,
      i % 3 ? bg : hot,
      bg,
      interpolateGnBu(u),
      interpolateTurbo(u),
    ][slot];
    if (slot !== 3 && slot !== 5) c.fill(path, "evenodd");
    c.strokeStyle = (i + 1) % 4 ? fg : hot;
    c.lineWidth = [2, 0, 1, 2.6, 5, 2, 1.7, 2.5][slot];
    if (slot !== 1) c.stroke(path);
  });
}

export function modular(f: Frame) {
  const { at, box, dot, c, fg, hot, bg, h, q, slot, line } = f;
  const k = variety(f.id),
    w = 144,
    m = Math.ceil(h / w);
  for (let j = 0; j < m; j++)
    for (let i = 0; i < 8; i++) {
      const x = i - 3.5,
        y = j - (m - 1) / 2,
        u = Math.hypot(x, y),
        s = sin(q + x * 0.92 + y * 0.72),
        a = Math.atan2(y, x);
      const theta = [
        0.7 * s,
        (Math.max(0, s) * PI) / 2,
        q + u * 0.71,
        s * 0.1,
        0,
        a + q,
        0,
        (i + j) % 2 ? q : -q,
      ][slot];
      const z = 0.9 + 0.1 * s;
      const sx = [z, 1, 0.76, 0.08 + 0.91 * Math.abs(s), 0.58 + 0.36 * cos(q - u), 0.81, z, 1][
        slot
      ];
      const sy = slot === 6 ? 0.54 + 0.45 * s : slot === 3 ? 1 : sx;
      const ink = (i + j) % 2 ? fg : hot,
        alt = ink === fg ? hot : fg;
      const arc = (
        cx: number,
        cy: number,
        r: number,
        start: number,
        end: number,
        stroke: string,
        b: number,
      ) => {
        c.beginPath();
        c.arc(cx, cy, r, start, end);
        c.strokeStyle = stroke;
        c.lineWidth = b;
        c.stroke();
      };
      at(
        x * w,
        y * w,
        () => {
          if (k === 0) {
            arc(-72, -72, 72, 0.16, 1.41, ink, 22);
            arc(72, 72, 72, PI + 0.16, PI + 1.41, alt, 22);
          }
          if (k === 1) {
            box(-67, -67, 134, 134, ink);
            dot(0, 0, 56, bg);
            box(0, -65, 65, 130, alt);
          }
          if (k === 2)
            for (let l = 0; l < 4; l++)
              arc(0, 0, 43, (l * PI) / 2 + 0.21, ((l + 1) * PI) / 2 - 0.21, l % 2 ? alt : ink, 18);
          if (k === 3)
            for (let l = -2; l <= 2; l++) {
              box(-60, l * 25 - 7, 120, 14, ink);
              box(l * 25 - 6, -60, 12, 120, alt);
            }
          if (k === 4) {
            for (let l = 0; l < 6; l++)
              dot(41 * cos((l * tau) / 6), 41 * sin((l * tau) / 6), 20, ink);
            dot(0, 0, 18, alt);
          }
          if (k === 5) {
            dot(-12, 0, 54, ink);
            dot(19, 0, 47, bg);
            dot(39, 0, 21, alt);
          }
          if (k === 6) {
            line(
              [
                [-56, -56],
                [-56, 56],
                [56, 56],
              ],
              ink,
              1,
              true,
            );
            dot(31, -31, 24, alt);
          }
          if (k === 7) {
            box(-58, -58, 116, 116, ink);
            for (let l = -1; l <= 1; l++) dot(l * 33, l * 33, 12, bg);
          }
          if (k === 8) {
            line(
              seq(6, (l) => [-57 + l * 23, 26 * (l % 2 ? 1 : -1)]),
              ink,
              14,
            );
            dot(36, -43, 10, alt);
          }
          if (k === 9) {
            arc(0, 26, 43, PI + 0.12, tau - 0.12, ink, 26);
            box(-61, 37, 122, 10, alt);
          }
        },
        theta + (((i % 2) + (j % 2)) * PI) / 2,
        sx,
        sy,
      );
    }
}
