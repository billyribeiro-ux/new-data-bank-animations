import type { Rig } from "./motionRig";
import { tau, sin, cos, bold, tall, book, mono, seq, wrap } from "./kit";

export function bill(f: Rig) {
  const { c, h, k, a, text, fg, bg, hot, q, p, at, clip, box, textBox, field } = f;
  const n = [3, 4, 5, 2, 6, 7, 5, 3, 4, 8][k],
    b = h / n;
  const font = [bold, tall, bold, book, mono, bold, tall, book, bold, tall][k];
  for (let i = 0; i < n; i++) {
    const { s, x, y, turn, g, phase } = field(i, n);
    const w = [830, 655, 485, 1090, 720, 680, 570, 890, 435, 550][k];
    const z = i % 3 === 0 ? hot : fg;
    at(
      0,
      b * (i + 0.5) - h / 2,
      () =>
        clip(-800, -b / 2, 1600, b, () => {
          if (k % 3 === 1 && i % 2 === 0) box(-800, -b / 2, 1600, b, z);
          const ink = k % 3 === 1 && i % 2 === 0 ? bg : z;
          const speed = [s * p * 2, 0.25 * sin(phase), s * p, s * p * 0.7, p + cos(q) * 0.3][a];
          const shift = w * (wrap(speed + x * 0.3) - 0.5);
          const mag =
            a === 1
              ? 0.6 + 0.38 * sin(q + i * 0.6)
              : a === 3
                ? 0.14 + 0.88 * Math.abs(cos(phase))
                : 1;
          for (let j = -2; j <= 2; j++)
            at(
              j * w + shift,
              b * y * 0.32,
              () => {
                textBox(
                  text,
                  0,
                  0,
                  w * 0.91,
                  b * (0.8 + g * 0.16),
                  ink,
                  font,
                  a === 4 && cos(phase + j) > 0 ? 1.4 : 0,
                );
              },
              turn * 0.16 + (a === 2 ? 0.39 * sin(phase + j) : 0),
              1,
              mag,
            );
        }),
      [0, 0.13, -0.18, 0.09, 0, -0.12, 0.21, 0, 0.07, -0.04][k],
    );
  }
  c.globalAlpha = 1;
}

export function puppet(f: Rig) {
  const { r, k, a, text, fg, bg, hot, at, line, dot, field, textBox, h } = f;
  const chars = Array.from(text.length < 3 ? text + " " + text : text),
    n = chars.length;
  const w = Math.min(986 / n, r * 0.59);
  for (let i = 0; i < n; i++) {
    const { u, s, x, y, turn, g, t, phase } = field(i, n);
    const px = (u - 0.5) * 984,
      anchor = -h / 2,
      py =
        r *
        [
          -0.2,
          0.3 * cos(t),
          s * 0.25,
          0.44 * cos(t),
          0.5 - u,
          0.32 * sin(2 * t),
          0.4 * Math.abs(cos(t)),
          0.6 * (u - 0.5),
          sin(t) * 0.45,
          0.25 * sin(t * 3),
        ][k];
    const X =
      px + w * (0.39 * x + [0.4 * sin(phase), 0, 0.18 * cos(t), 0.3 * cos(phase), 0.1 * s][a]);
    const Y =
      py +
      r *
        (0.26 * y +
          [0, 0.23 * sin(phase), 0.37 * cos(phase), 0.44 * Math.abs(sin(phase)), 0.2 * g][a]);
    line(
      [
        [px, anchor],
        [X, Y],
      ],
      hot,
      3,
    );
    at(
      X,
      Y,
      () => {
        if (k % 3 === 1) dot(0, 0, w * 0.6, fg);
        if (k % 3 === 2) f.box(-w * 0.49, -w * 0.64, w * 0.98, w * 1.28, fg);
        textBox(chars[i], 0, 0, w * 0.74, w * 0.94, k % 3 ? bg : fg, k % 2 ? bold : book);
        dot(0, -w * 0.55, 6, hot);
      },
      turn * 0.38 + (a === 1 ? phase : a === 4 ? sin(phase) : -0.35 * x),
      1 + g * 0.12,
      a === 3 ? 1 + y * 0.35 : 1,
    );
  }
}
export function essays(f: Rig) {
  const { h, c, k, a, text, fg, hot, bg, field, at, box, label, r } = f;
  const parts = text.split(/\s+/);
  const words = parts.length === 1 ? [text, text, text, text, text] : parts,
    n = words.length;
  const cols = [1, 2, 3, 2, 1, 3, 1, 2, 3, 1][k],
    rows = Math.ceil(n / cols),
    b = Math.min((h * 0.72) / rows, 164);
  const w = 1010 / cols,
    font = [book, bold, mono, tall, book, tall, bold, book, mono, book][k];
  c.font = font;
  for (let i = 0; i < n; i++) {
    const { x, y, g, turn, phase, u, t, s } = field(i, n);
    const row = Math.floor(i / cols),
      col = i % cols,
      token = words[i];
    const scale = Math.min(b * 0.8, (90 * w * 0.85) / Math.max(1, c.measureText(token).width));
    const size = scale * (1 + (a === 2 ? 0.32 : 0.11) * g);
    const width = (c.measureText(token).width * size) / 100;
    const dx = [0, 0, 0, s * 53, (u - 0.5) * 480, 0, 240 * sin(t), 0, cos(t) * 50, (0.5 - u) * 160][
      k
    ];
    const dy = [0, b * 0.38 * col, 0, 0, 0, b * 0.15 * col, 0, s * 17, s * 24, 0][k];
    const X =
      w * (col + 0.5 - Math.min(n - row * cols, cols) / 2) +
      dx +
      42 * x +
      (a === 3 ? s * 85 * sin(phase) : 0);
    const Y =
      b * (row + 0.5 - rows / 2) +
      dy +
      b * 0.24 * y +
      (a === 1 ? 0.56 * b * cos(phase) : a === 4 ? r * 0.31 * sin(f.q) : 0);
    at(
      X,
      Y,
      () => {
        if (a === 0 || k === 2)
          box(-width / 2 - 9, -size * 0.46, width + 18, size, cos(phase) > 0.36 ? hot : fg);
        if (a === 4 || k === 7) box(-width / 2, size * 0.57, width * (0.5 + 0.47 * g), 4, hot);
        label(token, 0, 0, size, a === 0 || k === 2 ? bg : cos(phase) > 0.43 ? hot : fg, font);
      },
      turn * 0.1 + (k === 6 ? -0.23 : a === 1 ? 0.34 * cos(phase) : 0),
    );
  }
}
export function roundType(f: Rig) {
  const { k, a, r, p, q, at, text, fg, hot, field, label, dot } = f;
  function curve(t: number) {
    const x = sin(t),
      y = -cos(t);
    const dx = [
      x,
      x,
      sin(t),
      x,
      x,
      x * cos(2 * t),
      sin(2 * t) * 0.59,
      x * (0.82 + 0.21 * sin(5 * t)),
      x * (0.8 + 0.17 * cos(8 * t)),
      x,
    ][k];
    const dy = [
      y,
      0.52 * y,
      0.61 * sin(t * 2),
      y + 0.18 * sin(t * 5),
      0.55 * y + 0.32 * x,
      0.7 * y,
      y,
      0.85 * y * (0.82 + 0.21 * sin(5 * t)),
      y * (0.8 + 0.17 * cos(8 * t)),
      0.6 * y + 0.23 * sin(t * 3),
    ][k];
    return [dx, dy];
  }
  f.line(
    seq(201, (j) => curve((j * tau) / 200).map((v) => v * r * 0.75)),
    hot,
    2,
  );
  const word = Array.from(text + "  "),
    n = word.length * Math.max(2, Math.round(26 / word.length));
  for (let i = 0; i < n; i++) {
    const { t, s, x, y, g, turn, phase } = field(i, n);
    const z = t + [q, 0.36 * sin(q), q * 0.6, s * 0.19 * cos(q), -p * tau][a] + x * 0.1;
    const [u, v] = curve(z),
      [d, e] = curve(z + 0.008);
    const size = r * (0.76 + 0.12 * y + (a === 1 ? 0.13 * sin(phase) : a === 3 ? 0.15 * s : 0));
    const angle =
      Math.atan2(e - v, d - u) + turn * 0.68 + (a === 2 ? sin(phase) : a === 4 ? q * 2 : 0);
    at(
      u * size + r * 0.05 * x,
      v * size,
      () => {
        const ch = word[i % word.length];
        if (!ch.trim()) dot(0, 0, r * 0.019, hot);
        else label(ch, 0, 0, r * (4.9 / n) * (1 + 0.3 * g), s > 0 ? fg : hot, k % 2 ? bold : tall);
      },
      angle,
    );
  }
}
export function layers(f: Rig) {
  const { a, k, r, at, text, fg, bg, hot, textBox, field } = f;
  const n = [12, 9, 13, 8, 14, 10, 11, 13, 8, 10][k];
  for (let i = 0; i < n; i++) {
    const { u, x, y, turn, g, phase, t } = field(i, n),
      v = u - 0.5;
    const X =
      [0, 280 * v, 74 * sin(t), 0, 118 * cos(t), 255 * v, 0, 164 * cos(t), 85 * v, 0][k] + x * 75;
    const Y =
      r *
      ([
        v * 1.3,
        v,
        v * 0.83,
        1.54 * v,
        0.49 * sin(t),
        Math.abs(v) * 1.38 - 0.25,
        0,
        0.58 * sin(t),
        v,
        v * 1.62,
      ][k] +
        0.18 * y);
    const l = [
      0.84,
      1 - u * 0.42,
      0.75,
      0.92,
      0.69,
      0.72,
      1 - u * 0.85,
      0.68,
      u * 0.63 + 0.32,
      0.83,
    ][k];
    at(
      X,
      Y,
      () => {
        const w = 960 * l * (1 + 0.12 * g),
          h = r * 0.71 * (a === 0 ? 1 + 0.53 * sin(phase) : 1 + 0.2 * y);
        const type = k % 3 === 0 ? book : k % 3 === 1 ? tall : bold;
        textBox(text, 0, 0, w, h, a === 2 ? bg : i === n - 1 ? fg : bg, type);
        textBox(text, 0, 0, w, h, i % 3 ? fg : hot, type, a === 2 || i < n - 1 ? 1.6 : 0);
      },
      turn * 0.12 + [0, u * sin(f.q), -0.13, sin(phase) * 0.33, t * 0.23 + f.q * 0.43][a],
    );
  }
}
