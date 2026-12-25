import { type Frame, hash, tau, sin, cos, PI } from "./kit";
import { decode } from "./studio";

// A local motion vector, rotation and signed extension for each moving part.
// All fields evaluate at absolute scroll time, with no integration history.
export function rig(f: Frame) {
  const { family, form: k, action: a, route } = decode(f.id);
  const { q, h, r } = f;
  function field(i: number, n: number) {
    const u = (i + 0.5) / n,
      t = u * tau,
      l = q + t,
      s = i % 2 ? -1 : 1,
      b = hash(i + 15) * tau;
    let x = 0,
      y = 0,
      turn = 0,
      g = 0;
    switch (route) {
      case 0:
        x = sin(l);
        y = cos(l * 2);
        turn = cos(l);
        g = sin(q - t);
        break;
      case 1:
        x = sin(q + 0.4 * sin(t));
        y = 1 - 2 * x * x;
        turn = -x;
        g = cos(q) * s;
        break;
      case 2:
        x = cos(l * 2) * (1 - u * 0.72);
        y = sin(q + t * 2);
        turn = sin(q * 2 - t);
        g = x * y;
        break;
      case 3:
        x = 0.4 * sin(q + b);
        y = sin(q + b + 0.76 * sin(q + b));
        turn = 0.4 * cos(l);
        g = cos(y * PI);
        break;
      case 4:
        x = cos(3 * q + b) * 0.57;
        y = sin(4 * q + t * 2) * cos(l);
        turn = sin(3 * q + t);
        g = sin(q * 2 + b);
        break;
      case 5:
        x = cos(q - t);
        y = 1 - 2 * Math.abs(sin(l));
        turn = y * s;
        g = 2 * Math.abs(cos(l)) ** 6 - 1;
        break;
      case 6:
        x = s * cos(q);
        y = s * sin(q);
        turn = s * sin(q * 2);
        g = s * sin(q + t * 0.35);
        break;
      case 7:
        x = cos(q * 2 + t);
        y = sin(q * 2 + t);
        turn = sin(t - q);
        g = cos(q + 3 * t);
        break;
      case 8:
        x = sin(q - t * 2) * cos(t);
        y = sin(q - t * 2) * sin(t);
        turn = cos(2 * q + t);
        g = cos(2 * q - t);
        break;
      case 9:
        x = sin(b + q) * cos(2 * q + t);
        y = cos(b + 2 * q) * sin(q - t);
        turn = sin(q + b);
        g = cos(q * 3 + b);
        break;
    }
    return { u, t, s, x, y, turn, g, phase: q + 0.8 * turn + 0.42 * y + t };
  }
  // A normalized layout useful for products, instruments and specimens.
  function seat(i: number, layout = k) {
    const cols = [3, 5, 3, 4, 3, 5, 2, 4, 3, 3][layout];
    const rows = [1, 1, 2, 2, 3, 1, 2, 1, 1, 2][layout];
    const n = cols * rows,
      u = (i + 0.5) / n,
      t = u * tau;
    const w = 1050 / cols,
      b = Math.min((h * 0.76) / rows, 460);
    let x = ((i % cols) + 0.5 - cols / 2) * w,
      y = (Math.floor(i / cols) + 0.5 - rows / 2) * b,
      spin = 0;
    let size = Math.min(w * 0.84, b * 0.88);
    switch (layout) {
      case 1:
        y = r * 0.46 * cos(t);
        spin = 0.26 * sin(t);
        break;
      case 2:
        x += i < 3 ? -45 : 45;
        break;
      case 3:
        spin = i % 2 ? 0.22 : -0.22;
        break;
      case 4:
        size *= 0.86;
        break;
      case 5:
        x = r * 0.69 * cos(t);
        y = r * 0.69 * sin(t);
        size = Math.min(r * 0.61, 220);
        spin = t + PI / 2;
        break;
      case 6:
        spin = i % 2 ? 0.25 : -0.25;
        size *= 0.98;
        break;
      case 7:
        y = (0.5 - u) * r;
        spin = -0.17;
        break;
      case 8:
        x = (i - 1) * size * 0.77;
        y = i === 1 ? -r * 0.26 : r * 0.15;
        spin = (i - 1) * 0.36;
        break;
      case 9:
        x += 0.24 * y;
        spin = -0.22;
        y *= 0.9;
        break;
    }
    return { n, x, y, size, spin };
  }
  function troupe(fn: (i: number, n: number) => void) {
    const { n } = seat(0);
    for (let i = 0; i < n; i++) fn(i, n);
  }
  return { ...f, family, k, a, route, field, seat, troupe };
}
export type Rig = ReturnType<typeof rig>;
