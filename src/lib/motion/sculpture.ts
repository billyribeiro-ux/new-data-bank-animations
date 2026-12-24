import { mat4, vec3 } from "gl-matrix";
import { type Frame, PI, tau, cos, sin, seq, wrap } from "./kit";
import { variety } from "./editions";

function curve(i: number, t: number, u: number) {
  const x = cos(t),
    y = sin(t);
  switch (i) {
    case 0:
      return [x * cos(3 * t + u), y * cos(3 * t + u)];
    case 1:
      return [x ** 3 + 0.18 * cos(u + 3 * t), y ** 3 + 0.15 * sin(u - 3 * t)];
    case 2:
      return [
        x * (0.3 + 0.6 * wrap(t / tau)) + 0.13 * cos(8 * t + u),
        y * (0.3 + 0.6 * wrap(t / tau)) + 0.13 * sin(8 * t + u),
      ];
    case 3:
      return [x * sin(2 * t + u), y * 0.83];
    case 4:
      return [0.64 * x + 0.33 * cos(7 * t + u), 0.64 * y + 0.33 * sin(7 * t + u)];
    case 5:
      return [x * (0.64 + 0.33 * cos(4 * t + u)), y * (0.64 + 0.33 * cos(4 * t + u))];
    case 6:
      return [0.84 * sin(3 * t + u), 0.79 * sin(4 * t)];
    case 7:
      return [x * 0.85, sin(8 * t + u) * 0.24 + 0.65 * y];
    case 8:
      return [sin(4 * t + u) * (0.42 - 0.29 * y), 0.87 * y];
    default:
      return [x ** 3 + 0.08 * cos(u + 7 * t), 0.79 * y + 0.26 * cos(2 * t) - 0.08 * sin(u + 7 * t)];
  }
}
export function plot(f: Frame) {
  const { q, slot, fg, hot, bg, r, line, dot, at } = f;
  const k = variety(f.id);
  const count = [8, 18, 14, 21, 6, 32, 29, 12][slot];
  for (let i = 0; i < count; i++) {
    const v = i / count,
      g = v * tau;
    const points = seq(241, (j) => {
      let t = (j * tau) / 240,
        phase = g * 0.48 + q;
      if (slot === 0) t *= 0.58 + 0.41 * sin(q + g * 0.31);
      if (slot === 1) phase = g + sin(t * 4 + q);
      if (slot === 2) t = t * 0.72 + q + g;
      if (slot === 3) phase = cos(t * 3 + q) * g;
      if (slot === 4) t += q + g * 0.6;
      if (slot === 5) phase = q + 0.31 * g;
      if (slot === 6) phase = sin(q + t * 2) * 0.68 + v * 0.96;
      if (slot === 7) phase = q + 0.8 * g;
      const [x, y] = curve(k, t, phase);
      return [r * x, r * y];
    });
    const angle = [q * 0.2, g * 0.17, q * 0.03, g * 0.09, q + g, 0, sin(q) * v, g + q * 0.2][slot];
    const scale = [
      0.68 + v * 0.3,
      0.75 + v * 0.14,
      0.32 + 0.66 * v,
      0.83,
      0.82,
      0.13 + v * 0.85,
      0.83,
      0.4,
    ][slot];
    const ink = i % 5 === 0 ? hot : fg;
    at(
      slot === 7 ? r * 0.54 * cos(g) : 0,
      slot === 7 ? r * 0.54 * sin(g) : 0,
      () => {
        if (slot === 4 || slot === 6) line(points, bg, slot === 4 ? 16 : 5);
        line(points, ink, [4, 1.8, 2, 1.5, 6, 1.4, 2.4, 3][slot]);
        if (slot === 0 || slot === 2 || slot === 4) {
          const [x, y] = points[240];
          dot(x, y, 10, hot);
        }
      },
      angle,
      scale,
    );
  }
}

function surface(k: number, u: number, v: number) {
  const t = tau * u,
    b = v * 2 - 1,
    x = cos(t),
    y = sin(t),
    s = sin(tau * v),
    c = cos(tau * v);
  switch (k) {
    case 0:
      return [x * (0.68 + 0.29 * c), y * (0.68 + 0.29 * c), s * 0.29];
    case 1:
      return [x * 0.67, y * 0.67, b * 0.78];
    case 2:
      return [
        (0.6 + 0.24 * cos(3 * t) + 0.14 * c) * cos(2 * t),
        (0.6 + 0.24 * cos(3 * t) + 0.14 * c) * sin(2 * t),
        0.38 * sin(3 * t) + 0.14 * s,
      ];
    case 3:
      return [u * 1.6 - 0.8, b * 0.76, 0.49 * sin(t + v * 4)];
    case 4:
      return [x * (0.21 + 0.45 * b * b), y * (0.21 + 0.45 * b * b), b * 0.94];
    case 5:
      return [
        x * (0.68 + 0.33 * b * cos(t / 2)),
        y * (0.68 + 0.33 * b * cos(t / 2)),
        0.44 * b * sin(t / 2),
      ];
    case 6:
      return [x * (0.45 + 0.21 * sin(v * 7)), y * (0.45 + 0.21 * sin(v * 7)), b * 0.85];
    case 7:
      return [
        cos(t * 2.75) * (0.56 + 0.19 * c),
        sin(t * 2.75) * (0.56 + 0.19 * c),
        (u - 0.5) * 1.6 + s * 0.2,
      ];
    case 8:
      return [(u - 0.5) * 1.75, b * 0.82, 0.19 * cos(9 * Math.hypot(u * 2 - 1, b))];
    default:
      return [
        x * (0.68 + 0.12 * cos(t * 8)) * Math.sin(v * PI),
        y * (0.68 + 0.12 * cos(t * 8)) * Math.sin(v * PI),
        b,
      ];
  }
}
export function wire(f: Frame) {
  const { q, p, slot, fg, hot, bg, r, line, dot, c } = f;
  const k = variety(f.id),
    view = mat4.create();
  mat4.rotateZ(view, view, slot === 0 ? q : slot === 7 ? q * 0.7 : -0.35);
  mat4.rotateX(view, view, slot === 1 ? q : slot === 7 ? q + 1 : 1.08 + 0.22 * sin(q));
  mat4.rotateY(view, view, slot === 5 ? q : slot === 7 ? q * 2 : 0.34);
  const pos = vec3.create();
  const mesh = Array.from({ length: 25 }, (_, j) =>
    seq(57, (i) => {
      const u = i / 56,
        v = j / 24;
      let [x, y, z] = surface(k, slot === 2 ? u * (0.25 + 0.74 * p) : u, v);
      if (slot === 3) {
        const a = sin(q) * z * 3;
        [x, y] = [x * cos(a) - y * sin(a), y * cos(a) + x * sin(a)];
      }
      if (slot === 4) {
        z = z * (1 + 0.5 * cos(q)) + 0.19 * sin(4 * tau * u + q);
        y *= 0.77 + 0.33 * sin(q);
      }
      if (slot === 6) {
        const a = 0.91 + 0.29 * cos(q + u * 12 + v * 6);
        x *= a;
        y *= a;
        z *= a;
      }
      vec3.set(pos, x, y, z);
      vec3.transformMat4(pos, pos, view);
      const d = 3.9 / (4.5 - pos[2]);
      return [pos[0] * r * d, pos[1] * r * d, pos[2]];
    }),
  );
  if (slot === 1 || slot === 4 || slot === 7) {
    const quads = [];
    for (let j = 1; j < 25; j++)
      for (let i = 1; i < 57; i++) {
        const corners = [mesh[j][i], mesh[j][i - 1], mesh[j - 1][i - 1], mesh[j - 1][i]];
        quads.push({ corners, z: corners.reduce((sum, a) => sum + a[2], 0), i, j });
      }
    quads.sort((a, b) => a.z - b.z);
    for (const { corners, j, i } of quads) {
      const tone = slot === 1 ? j % 4 === 0 : slot === 4 ? (i + j) % 2 === 0 : i % 7 < 3;
      line(corners, tone ? hot : bg, 1, true);
      line([...corners, corners[0]], fg, 1);
    }
  } else {
    for (let j = 0; j < mesh.length; j++) {
      const row = mesh[j];
      c.globalAlpha = 0.4 + (0.6 * j) / 24;
      line(row, j % 6 === 0 ? hot : fg, j % 6 === 0 ? 3 : 1.6);
      if (slot === 5 || slot === 2)
        for (let i = 0; i <= 56; i += 4) dot(row[i][0], row[i][1], 3.5, fg);
    }
    c.globalAlpha = 0.7;
    for (let i = 0; i <= 56; i += 2)
      line(
        mesh.map((row) => row[i]),
        i % 14 === 0 ? hot : fg,
        1.25,
      );
  }
}
