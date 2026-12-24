import { type Frame, PI, tau, hash, sin, cos, seq, clamp, bold, tall, book } from "./kit";
import { variety } from "./editions";
import { cinemaPair } from "./print";

type Cell = (x: number, y: number, i: number) => void;
// All sections partition poster coordinates, so a displacement of zero restores the source.
function sections(f: Frame, kind: number, show: Cell) {
  const { h, c, r } = f;
  const cell = (x: number, y: number, i: number, path: Path2D) => {
    c.save();
    c.clip(path);
    show(x, y, i);
    c.restore();
  };
  const poly = (points: number[][]) => {
    const path = new Path2D();
    for (const [x, y] of points) path.lineTo(x, y);
    path.closePath();
    return path;
  };
  const reach = Math.hypot(600, h / 2) + 2;
  if (kind === 4 || kind === 5) {
    const n = kind === 4 ? 24 : 14;
    for (let i = 0; i < n; i++) {
      const path = new Path2D(),
        a = (i * tau) / n,
        b = reach / n;
      if (kind === 4) {
        path.moveTo(0, 0);
        path.arc(0, 0, reach, a, a + tau / n + 0.002);
      } else {
        path.arc(0, 0, b * (i + 1) + 1, 0, tau);
        if (i) {
          path.moveTo(b * i, 0);
          path.arc(0, 0, b * i, tau, 0, true);
        }
      }
      const d = kind === 4 ? r * 0.7 : b * (i + 0.5);
      cell(d * cos(a), d * sin(a), i, path);
    }
    return;
  }
  const cols = [1, 15, 8, 5, 0, 0, 6, 5, 7, 1][kind];
  const rows = kind === 1 ? 1 : Math.max(3, Math.round(h / (kind === 0 || kind === 9 ? 56 : 165)));
  const w = 1200 / cols,
    b = h / rows;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const k = j * cols + i,
        x = i * w - 600,
        y = j * b - h / 2;
      if (kind === 3) {
        cell(
          x + w * 0.33,
          y + b * 0.33,
          2 * k,
          poly([
            [x, y],
            [x + w + 1, y],
            [x, y + b + 1],
          ]),
        );
        cell(
          x + w * 0.66,
          y + b * 0.66,
          2 * k + 1,
          poly([
            [x + w, y + b],
            [x + w, y],
            [x, y + b],
          ]),
        );
      } else if (kind === 7 || kind === 8) {
        const corners = kind === 7 ? 4 : 6;
        for (const side of [0, 1]) {
          const u = x + (side * w) / 2,
            v = y + (side * b) / 2;
          const X = kind === 7 ? w / 2 : (w * 2) / 3;
          const path = (cx: number, cy: number) =>
            poly(
              seq(corners, (n) => [
                cx + (X + 1) * cos((n * tau) / corners),
                cy + ((b / 2 + 1) * sin((n * tau) / corners)) / (corners === 6 ? 0.8660254 : 1),
              ]),
            );
          cell(u, v, k * 2 + side, path(u, v));
          if (!side && i === 0) cell(600, v, k + 20, path(600, v));
          if (!side && j === 0) cell(u, h / 2, k + 31, path(u, h / 2));
          if (!side && j === 0 && i === 0) cell(600, h / 2, 40, path(600, h / 2));
        }
      } else if (kind === 9 || kind === 6) {
        const offset = kind === 9 ? b * 1.4 : 45;
        const edge = (m: number) => (m === 0 ? -h / 2 : m === rows ? h / 2 : y + (m - j) * b);
        const y1 = edge(j),
          y2 = edge(j + 1);
        cell(
          x + w / 2,
          y + b / 2,
          k,
          poly([
            [x, y1 - (j ? offset : 0)],
            [x + w + 1, y1],
            [x + w + 1, y2 + 1],
            [x, y2 + 1 - (j + 1 === rows ? 0 : offset)],
          ]),
        );
      } else {
        const region = new Path2D();
        region.rect(x, y, w + 1, b + 1);
        cell(x + w / 2, y + b / 2, k, region);
      }
    }
}
export function cut(f: Frame) {
  const { h, p, q, slot, fg, hot, text, textBox, at, box, bg, r } = f;
  const k = variety(f.id);
  const font = [bold, tall, bold, book, bold, tall, bold, tall, bold, book][k];
  const height = Math.min(h * 0.62, 710),
    width = Math.min(text.length * 315, 1080);
  const title = (ink: string, outline = 0) =>
    textBox(text, 0, 0, width, height, ink, font, outline);
  title(hot, 1);
  sections(f, k, (x, y, i) => {
    const s = i % 2 ? 1 : -1,
      t = q + i * 0.67 + y / h + x / 850,
      a = sin(t),
      b = cos(t),
      m = sin(p * PI);
    const shade = b > 0.6 ? hot : fg;
    if (slot === 0) at(115 * m * s, 37 * sin(q * 2 + i), () => title(shade));
    if (slot === 1) at(40 * b, r * 0.32 * a, () => title(shade), 0.09 * sin(q + x * 0.01));
    if (slot === 2) at(x, y, () => at(-x, -y, () => title(shade)), 0, 1, 0.18 + 0.98 * Math.abs(b));
    if (slot === 3) at(0.22 * x * m, 0.3 * y * m, () => title(shade), s * 0.12 * m, 1 + 0.14 * a);
    if (slot === 4)
      at(
        0,
        0,
        () => {
          box(-680, -h, 1360, h * 2, b > 0 ? fg : hot);
          title(bg);
        },
        s * 0.16 * sin(q),
        1 + 0.17 * b,
      );
    if (slot === 5)
      at(85 * sin(q + y * 0.005), 15 * b, () => title(shade), 0.24 * cos(q + x * 0.003));
    if (slot === 6)
      for (const j of [-1, 0, 1]) at(1160 * (j + p - 0.5) + 52 * a, 40 * b, () => title(shade));
    if (slot === 7)
      at(
        -x * 0.1 * a,
        -y * 0.3 * b,
        () => {
          title(fg);
          at(13 * sin(t), 13 * cos(t), () => title(hot, 1.2));
        },
        s * 0.06 * a,
        1 + 0.22 * a,
        1 - 0.12 * a,
      );
  });
}
export function optical(f: Frame) {
  const { c, h, p, q, slot, at, hot } = f;
  const k = variety(f.id),
    [one, two] = cinemaPair(f.id);
  function photo(image: HTMLImageElement, z = 1, dx = 0, dy = 0) {
    const s = Math.max(1200 / image.width, h / image.height) * z,
      w = image.width * s,
      b = image.height * s;
    c.drawImage(image, -w / 2 + dx, -b / 2 + dy, w, b);
  }
  photo(one, 1.1 + 0.12 * p);
  if (f.id < 496) {
    const travel = (i: number, x: number, y: number) =>
      clamp(
        1.65 * p -
          0.65 *
            [
              0.5 + x / 1200,
              0.5 + y / h,
              hash(i * 3),
              Math.hypot(x / 600, (y * 2) / h) * 0.69,
              Math.abs(x / 630),
              (sin(x / 215 + y / 144) + 1) / 2,
              i % 2 ? 0.78 : 0.22,
              1 - hash(i),
            ][slot],
      );
    const reveal = (path: Path2D, u: number, x: number, y: number) => {
      if (u === 0) return;
      c.save();
      c.clip(path);
      const t = 1 - u;
      switch (slot) {
        case 0:
          photo(two, 1 + 0.22 * t);
          break;
        case 1:
          at(0, 0, () => photo(two, 1.25), 0, 1, 0.5 + 0.5 * u);
          break;
        case 2:
          photo(two, 1 + t, 0.6 * t * x, 0.6 * t * y);
          break;
        case 3:
          at(0, 0, () => photo(two), 0, u < 0.5 ? -1 : 1, 1);
          break;
        case 4:
          at(0, 0, () => photo(two, 1 + 0.6 * t), 0.31 * t);
          break;
        case 5:
          photo(two, 1 + 0.55 * t, 320 * t);
          break;
        case 6:
          photo(two, 1 + 0.4 * t, 0, (x > 0 ? 1 : -1) * h * 0.18 * t);
          break;
        case 7:
          at(0, 0, () => photo(two, 1 + t), t * 1.2);
          break;
      }
      if (u < 1 && k !== 4) {
        c.strokeStyle = hot;
        c.lineWidth = 4;
        c.stroke(path);
      }
      c.restore();
    };
    const n = k === 3 ? 1 : k === 0 || k === 1 || k === 8 ? 13 : k === 5 ? 18 : 8;
    const b = h / n,
      w = 1200 / n;
    for (let j = 0; j < n; j++) {
      const count = [1, n, n, 1, 1, 1, n, n, 1, 1][k];
      if (k === 1 && j) break;
      for (let i = 0; i < count; i++) {
        const l = i * w - 600,
          d = j * b - h / 2,
          x = l + w / 2,
          y = d + b / 2;
        const t = travel(j * n + i, count === 1 ? 0 : x, k === 1 ? 0 : y);
        const u = t * t * (3 - 2 * t),
          path = new Path2D();
        if (k === 0) path.rect(-600, d, 1200 * u, b + 1);
        if (k === 1) path.rect(l, -h / 2, w + 1, h * u);
        if (k === 2) path.rect(x - (w * u) / 2, y - (b * u) / 2, (w + 1) * u, (b + 1) * u);
        if (k === 3) path.arc(0, 0, Math.hypot(600, h / 2) * u, 0, tau);
        if (k === 4) {
          for (let a = -600; a <= 600; a += 10)
            path.lineTo(a, d + b * (u + 0.25 * sin(q + (7 * a) / 600) * sin(PI * u)));
          path.lineTo(600, d - 1);
          path.lineTo(-600, d - 1);
        }
        if (k === 5) {
          path.moveTo(0, 0);
          path.arc(0, 0, Math.hypot(600, h / 2), (j * tau) / n, ((j + u) * tau) / n + 0.001);
        }
        if (k === 6) path.arc(x, y, Math.hypot(w, b) * u * 0.51, 0, tau);
        if (k === 7) {
          path.moveTo(x, y - b * u);
          path.lineTo(x + w * u, y);
          path.lineTo(x, y + b * u);
          path.lineTo(x - w * u, y);
        }
        if (k === 8) {
          const edge = -600 + 1420 * u;
          path.moveTo(-600, d);
          path.lineTo(edge, d);
          path.lineTo(edge - 215, d + b + 1);
          path.lineTo(-600, d + b + 1);
        }
        if (k === 9) path.rect(j % 2 ? -600 : 600 - 1200 * u, d, 1200 * u, b + 1);
        path.closePath();
        reveal(path, u, x, y);
      }
    }
    return;
  }
  sections(f, k, (x, y, i) => {
    const t = q * 1.25 + i * 0.58 + x * 0.003 + y * 0.001,
      a = sin(t),
      b = cos(t),
      odd = i % 2 ? 1 : -1;
    const image = sin(i * 0.79 + q) > 0.12 ? two : one;
    if (slot === 0) {
      photo(image, 1 + 0.26 * (1 + a));
      c.globalAlpha = 0.4;
      photo(two, 1.3, 155 * b);
    }
    if (slot === 1) at(0, 0, () => photo(image, 1.25, 122 * a), 0, odd, 1);
    if (slot === 2) at(0, 0, () => photo(image, 1 + 0.7 * Math.abs(a)), 0.68 * a);
    if (slot === 3) photo(image, 1.5, 265 * odd * cos(q), 0.12 * h * a);
    if (slot === 4) photo(image, 1.35, 190 * sin(q + y * 0.005), 0.14 * h * b);
    if (slot === 5) photo(image, 2.3 + 1.2 * a, -x * 0.09, -y * 0.09);
    if (slot === 6) at(0, 0, () => photo(image, 1.33, 120 * sin(t * 3)), 0.12 * cos(5 * t));
    if (slot === 7) photo(image, 1.7, x * 0.55 * cos(q), y * 0.65 * sin(q));
  });
}
