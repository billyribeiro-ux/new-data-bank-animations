import { polygonHull } from "d3-polygon";
import { PI, tau, sin, cos, seq, hash } from "./kit";
import type { Rig } from "./motionRig";
export function bloom(f: Rig) {
  const { c, a, k, field, at, r, q, fg, hot, bg, dot } = f;
  const n = [7, 16, 5, 11, 22, 6, 14, 18, 24, 9][k];
  for (let i = 0; i < n; i++) {
    const m = field(i, n),
      d = m.t + (a === 4 ? q : 0.35 * sin(q)) + 0.21 * m.turn;
    const w = r * (0.82 + 0.14 * m.g) * (a === 0 ? 0.64 + 0.34 * sin(m.phase) : 1);
    const b = r * [0.27, 0.12, 0.42, 0.18, 0.08, 0.24, 0.22, 0.19, 0.1, 0.26][k];
    at(
      r * 0.09 * m.x,
      r * 0.09 * m.y,
      () => {
        const edge = b * (a === 3 ? 1 + 0.6 * cos(m.phase) : 1),
          bias = m.x * b * (a === 2 ? 2 : 0.63);
        c.beginPath();
        c.moveTo(0, 0);
        c.bezierCurveTo(-edge, w * 0.4, -edge * 1.38 + bias, w, w * 0.12 * m.y, w);
        c.bezierCurveTo(edge * 1.38 + bias, w, edge, w * 0.4, 0, 0);
        c.fillStyle = i % 3 ? fg : hot;
        c.fill();
        c.lineWidth = 3;
        c.strokeStyle = bg;
        c.stroke();
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(bias * 0.67, w * 0.73, m.y * 0.08 * w, w * 0.92);
        c.stroke();
      },
      d + (a === 1 ? 0.48 * m.y : 0),
    );
  }
  dot(0, 0, r * 0.14, hot);
  dot(0, 0, r * 0.065, bg);
}
export function strings(f: Rig) {
  const { a, k, field, r, q, fg, hot, line, at, dot } = f;
  const n = 22;
  for (let i = 0; i < n; i++) {
    const m = field(i, n),
      u = m.u;
    const points = seq(86, (j) => {
      const v = j / 85,
        t = tau * v,
        phase = t * (1 + (k % 4)) + m.phase;
      const wave = [
        sin(phase),
        cos(phase * 2) * sin(t * 0.5),
        sin(q + t + u * 6),
        sin(phase) * cos(q + u * 3),
        sin(phase + t * m.g),
      ][a];
      const x = (v - 0.5) * 1100,
        y = r * ((u - 0.5) * 1.2 + 0.26 * wave + 0.17 * m.y + 0.13 * m.x * cos(t));
      switch (k) {
        case 1:
          return [y * 1.3, x * 0.0015 * r];
        case 2:
          return [x + 112 * sin(phase), y];
        case 3:
          return [r * cos(t) * (0.56 + 0.36 * u), y * 0.46 + r * 0.55 * sin(t)];
        case 4:
          return [x, y * (0.53 + 0.65 * sin(t))];
        case 5:
          return [x, r * (u - 0.5) * 0.7 + y * Math.abs(sin(t))];
        case 6:
          return [x * cos(u * PI), y + x * 0.24 * sin(q)];
        case 7:
          return [x + 27 * m.g, y + 88 * cos(t + q)];
        case 8:
          return [x, y * 0.5 + r * 0.48 * sin(t * 2 + u * 3)];
        case 9:
          return [x * cos(t), y + r * 0.3 * sin(t)];
        default:
          return [x, y];
      }
    });
    at(
      0,
      0,
      () => {
        line(points, i % 4 ? fg : hot, i % 4 ? 2 : 5);
        const [x, y] = points[Math.round(42 * (1 + sin(m.phase)))];
        dot(x, y, 5, hot);
      },
      m.turn * 0.07,
    );
  }
}
export function crystal(f: Rig) {
  const { k, a, field, seat, troupe, at, line, fg, bg, hot } = f;
  troupe((i, n) => {
    const { x, y, size, spin } = seat(i),
      m = field(i, n);
    const pts = Array.from({ length: 6 + k }, (_, j): [number, number] => {
      const angle = (j * tau) / (6 + k),
        l = size * (0.22 + 0.27 * hash(j + 31 * i) + 0.1 * sin(j + m.phase));
      return [l * sin(angle), l * cos(angle)];
    });
    const hull = polygonHull(pts)!;
    at(
      x + size * m.x * (a === 1 ? 0.49 : 0.21),
      y + size * m.y * (a === 4 ? 0.44 : 0.17),
      () => {
        const core = [m.g * size * 0.11, m.y * size * 0.13];
        for (let j = 0; j < hull.length; j++) {
          const tri = [hull[j], hull[(j + 1) % hull.length], core, hull[j]];
          line(tri, [hot, fg, bg][j % 3], 2, true);
          line(tri, fg, 2);
        }
      },
      spin + m.turn * 0.47 + [0, m.g, m.phase * 0.25, f.q, sin(m.t + f.q)][a],
      a === 2 ? 1 + m.x * 0.57 : 1,
      1 + m.g * 0.23,
    );
  });
}
export function planets(f: Rig) {
  const { c, field, r, k, a, q, at, dot, fg, hot, bg } = f;
  const n = 5 + k;
  dot(0, 0, r * 0.14, hot);
  for (let i = 0; i < n; i++) {
    const m = field(i, n),
      w = r * (0.21 + 0.67 * m.u),
      h = w * (0.65 + 0.31 * m.y);
    const beta = [m.phase, q + m.t, m.t + q * 2, q - m.t, m.t - q * 2][a],
      x = w * cos(beta),
      y = h * sin(beta);
    at(
      r * m.x * (a === 2 ? 0.3 : 0.09),
      r * m.y * 0.08,
      () => {
        c.strokeStyle = fg;
        c.lineWidth = 2;
        c.beginPath();
        c.ellipse(0, 0, w, h, 0, 0, tau);
        c.stroke();
        dot(x, y, r * (0.064 + 0.026 * m.g), i % 2 ? hot : fg);
        dot(x + r * 0.013, y, r * 0.034, bg);
      },
      m.turn * 0.4 + m.t * k * 0.12 + (a === 1 ? q : a === 3 ? sin(q) : 0),
      a === 4 ? 1 + 0.28 * m.g : 1,
    );
  }
}
export function gears(f: Rig) {
  const { a, k, field, seat, troupe, at, line, fg, hot, bg, dot, q } = f;
  troupe((i, n) => {
    const { x, y, size, spin } = seat(i),
      m = field(i, n),
      teeth = 8 + k * 2;
    at(
      x + size * 0.19 * m.x,
      y + size * m.y * (a === 2 ? 0.4 : 0.17),
      () => {
        line(
          seq(teeth * 4, (j) => {
            const t = (tau * j) / (4 * teeth),
              r = size * (j % 4 < 2 ? 0.54 : 0.44);
            return [r * cos(t), r * sin(t)];
          }),
          i % 2 ? hot : fg,
          1,
          true,
        );
        dot(0, 0, size * 0.31, bg);
        for (let j = 0; j < 5; j++)
          at(
            0,
            0,
            () => f.box(-size * 0.036, 0, size * 0.072, size * 0.36, i % 2 ? hot : fg),
            (j * tau) / 5,
          );
        dot(0, 0, size * 0.13, hot);
        dot(0, 0, size * 0.05, bg);
      },
      spin + 0.31 * m.turn + [q * m.s, 0.4 * cos(m.phase), -q, m.phase, 2 * q * m.s][a],
      1 + 0.1 * m.g,
    );
  });
}
