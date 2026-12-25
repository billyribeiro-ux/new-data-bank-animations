import { parts } from "./score";
const { PI, sin, cos, abs, hypot } = Math;
const tau = PI * 2;
export const random = (i: number) => {
  const x = sin(89.218 * i + 413.3) * 7426.53;
  return x - Math.floor(x);
};
function layout(l: number, j: number, n: number) {
  const u = (j + 0.5) / n,
    t = u * tau,
    x = 2 * u - 1,
    b = j % 2 ? 1 : -1;
  const col = ((j % 4) - 1.5) * 0.48,
    row = (Math.floor(j / 4) - 1) * 0.58;
  switch (l) {
    case 0:
      return [col, row, 0, 0.4];
    case 1:
      return [0.69 * cos(t), 0.69 * sin(t), t, 0.32];
    case 2:
      return [x * 0.97, ((j % 3) - 1) * 0.47, 0, 0.32];
    case 3:
      return [b * (0.15 + 0.65 * abs(x)), x * 0.76, x * b, 0.3];
    case 4:
      return [0.2 * cos(t * 1.5), x * 0.89, 0, 0.32];
    case 5:
      return [((j % 3) - 1) * 0.63, (Math.floor(j / 3) - 1) * 0.57, -0.21, 0.48];
    case 6:
      return [0.88 * u * cos(t * 2), 0.88 * u * sin(t * 2), 2 * t, 0.14 + 0.26 * u];
    case 7:
      return [0.94 * x, 0.49 * sin(1.5 * t), cos(t * 1.5) * 0.63, 0.28];
    case 8:
      return [0.81 * x, 0.94 * x * x - 0.46, Math.atan(2 * x), 0.3];
    case 9:
      return [
        (random(j) - 0.5) * 1.66,
        (random(j + 78) - 0.5) * 1.45,
        random(j + 2) - 0.5,
        0.19 + random(j + 14) * 0.33,
      ];
    case 10:
      return [0.52 * cos(t), 0.52 * sin(t), t - PI * 0.5, 0.46];
    case 11:
      return [0.65 * cos(0.7 * t + 1), 0.76 * sin(0.7 * t + 1), -0.5 * t, 0.28];
    case 12:
      return [col + row * 0.17, row - col * 0.37, 0.08, 0.36];
    default:
      return [0.91 * x, b * (0.17 + 0.37 * Math.sin(t / 2)), b * 0.26, 0.29];
  }
}
function wave(mode: number, u: number, i: number) {
  const t = u * tau;
  switch (mode) {
    case 0:
      return t;
    case 1:
      return abs(u - 0.5) * tau * 1.7;
    case 2:
      return i % 2 ? 1.9 : -1.9;
    case 3:
      return tau * random(i * 3 + 5);
    case 4:
      return (u < 0.5 ? -1 : 1) * t * 0.57;
    case 5:
      return ((i % 3) * tau) / 3;
    case 6:
      return sin(t * 2.5) * 2.5;
    case 7:
      return -t;
    case 8:
      return Math.cos(t) * 2;
    default:
      return ((i % 4) * PI) / 2 + u;
  }
}
export type Pose = {
  x: number;
  y: number;
  angle: number;
  width: number;
  height: number;
  phase: number;
  depth: number;
  index: number;
};
export function score(id: number) {
  const [art, move, grid, waveform, projection] = parts(id);
  const count = [12, 14, 12, 12, 9, 9, 18, 14, 11, 17, 16, 11, 12, 14][grid];
  const actors = Array.from({ length: count }, (_, i) => {
    const u = (i + 0.5) / count;
    const [x, y, angle, size] = layout(grid, i, count);
    return { i, u, x, y, angle, size, delay: wave(waveform, u, i) };
  });
  return { art, move, grid, projection, actors };
}
export type Score = ReturnType<typeof score>;
export function poses(spec: Score, p: number) {
  const q = p * tau;
  return spec.actors
    .map(({ i, u, x, y, angle, size, delay }): Pose => {
      const f = q + delay,
        s = sin(f),
        b = cos(f),
        sign = i % 2 ? 1 : -1;
      let X = x,
        Y = y,
        A = angle,
        W = size,
        H = size,
        D = 0;
      switch (spec.move) {
        case 0:
          X += 0.11 * b;
          Y += 0.29 * s;
          A += 0.45 * b;
          break;
        case 1:
          X += 0.42 * s;
          A += 0.18 * s;
          W *= 1 + 0.36 * b;
          break;
        case 2:
          X += 0.31 * b;
          Y += sign * 0.21 * s;
          A += s * b;
          break;
        case 3: {
          const dx = 0.61 * cos(q) - x,
            dy = 0.52 * sin(q) - y;
          const d = 0.21 + (0.46 * (1 + s)) / 2;
          X += dx * d;
          Y += dy * d;
          A += b * 0.9;
          H *= 0.74 + 0.27 * b;
          break;
        }
        case 4:
          Y -= 0.37 * abs(s);
          W *= 0.8 + 0.28 * abs(b);
          H *= 1 + 0.38 * s;
          A += 0.26 * b;
          break;
        case 5:
          A += f * sign;
          X += 0.14 * s;
          W *= 0.92 + 0.25 * b;
          break;
        case 6:
          Y += 0.53 * s;
          H *= 0.78 + 0.48 * b;
          X += 0.09 * b;
          break;
        case 7: {
          const t = 0.88 * s;
          X = x * cos(t) + y * sin(t);
          Y = y * cos(t) - x * sin(t);
          A += t;
          W *= 0.9 + 0.29 * b;
          break;
        }
        case 8: {
          const m = sin(f - 4 * hypot(x, y));
          X += x * 0.27 * m;
          Y += y * 0.27 * m;
          W *= 1 + 0.46 * m;
          H *= 1 - 0.23 * m;
          A += 0.25 * b;
          break;
        }
        case 9:
          W *= 0.09 + 0.91 * abs(s);
          X += 0.14 * b;
          A += 0.11 * s;
          Y += 0.05 * b;
          break;
        case 10:
          A += s * 1.27;
          X += sin(y * 2 + f) * 0.24;
          Y += 0.21 * b;
          break;
        case 11:
          W *= 0.67 + 0.31 * s;
          H *= 0.67 + 0.31 * s;
          Y += 0.25 * b;
          X -= 0.24 * s;
          break;
        case 12: {
          const m = (0.5 + 0.5 * s) ** 5;
          X += 0.11 * b;
          W *= 0.72 + m;
          H *= 0.72 + m;
          A += 0.46 * m;
          break;
        }
        case 13:
          X += 0.43 * s * cos(31 * i);
          Y += 0.39 * s * sin(75 * i);
          A += 2 * b;
          break;
        case 14:
          X += 0.11 * cos(y * 4 + f);
          Y += 0.3 * sin(x * 4 + f);
          A += 0.49 * cos(x * 4 + f);
          break;
        case 15:
          A += 1.41 * s;
          H *= 0.9 + 0.4 * b;
          X += 0.28 * s * y;
          Y -= 0.28 * s * x;
          break;
        case 16:
          X += 0.26 * cos(2 * f);
          Y += 0.43 * s;
          W *= 1 + 0.14 * s;
          A += 0.19 * b;
          break;
        case 17:
          X += 0.23 * b;
          Y += 0.23 * s;
          A += q + 0.2 * b;
          break;
        case 18:
          X += 0.27 * sin(f + 0.7 * s);
          Y += 0.14 * cos(f * 3);
          A += 0.46 * s;
          W *= 1 + 0.11 * s;
          break;
        case 19:
          X += 0.42 * sin(u * tau + f);
          Y += 0.16 * b;
          H *= 0.7 + 0.36 * cos(u * tau + f);
          A += 0.24 * s;
          break;
      }
      if (spec.projection === 1) {
        const t = X * 1.8 + 0.26 * sin(q);
        X = 0.86 * sin(t);
        D = cos(t);
        Y *= 0.76 + 0.28 * D;
        W *= 0.17 + 0.83 * abs(D);
        A += 0.24 * sin(t);
      } else if (spec.projection === 2) {
        const r = hypot(X, Y),
          d = 1.36 / (0.92 + 0.52 * r * r);
        D = 1 - r;
        X *= d;
        Y *= d;
        W *= d;
        H *= d;
        A += 0.55 * r * cos(q);
      } else if (spec.projection === 3) {
        const t = q * 0.71,
          sx = X * cos(t) - Y * sin(t),
          sy = X * sin(t) + Y * cos(t);
        D = sy;
        X = sx * 0.92;
        Y = sy * 0.59;
        W *= 0.83 + 0.33 * D;
        H *= 0.68 + 0.3 * D;
        A += t;
      }
      return { x: X, y: Y, angle: A, width: W, height: H, depth: D, phase: f, index: i };
    })
    .sort((a, b) => a.depth - b.depth);
}
