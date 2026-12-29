import { type Form, hash, works } from "./catalog";
export type Vec = [number, number, number];
const { sin, cos, PI, hypot, abs, pow, exp, sign } = Math,
  T = 2 * PI;
function diff(x: Vec, y: Vec): Vec {
  return [x[0] - y[0], x[1] - y[1], x[2] - y[2]];
}
function cross([x, y, z]: Vec, [u, v, w]: Vec): Vec {
  return [y * w - z * v, z * u - x * w, x * v - y * u];
}
function unit(p: Vec): Vec {
  const n = hypot(...p) || 1;
  return [p[0] / n, p[1] / n, p[2] / n];
}
function radial(z: number, r: number, y: number): Vec {
  return [r * cos(z), y, r * sin(z)];
}
function square(x: number) {
  return sign(x) * Math.sqrt(abs(x));
}
function wave(x: number) {
  return (2 / PI) * Math.asin(sin(x));
}
function spine(k: number, x: number, t: number, d: number): Vec {
  const a = x * T;
  switch (k) {
    case 0:
      return radial(2 * a, 0.6 + 0.24 * cos(3 * a + t) * d, 0.35 * sin(3 * a + t));
    case 1:
      return radial(2 * a, 0.57 + 0.16 * cos(5 * a) * d, 0.34 * sin(5 * a) * d + 0.09 * cos(t));
    case 2:
      return [0.84 * sin(a), 0.45 * sin(2 * a) * d, 0.31 * cos(a) + 0.15 * sin(3 * a + t)];
    case 3:
      return radial(a, 0.68 + 0.08 * sin(a * 4 + t), 0.31 * cos(4 * a + t) * d);
    case 4:
      return radial(a, 0.63 + 0.22 * cos(5 * a + t) * d, 0.28 * sin(5 * a + t));
    case 20:
      return radial(3 * a, 0.44 + 0.08 * sin(t + 2 * a), (x - 0.5) * 1.52 * d);
    case 21:
      return radial(a, 0.57 + 0.215 * cos(7 * a + t) * d, 0.245 * sin(7 * a + t));
    case 22:
      return [0.64 * cos(3 * a + q(t)), 0.62 * sin(2 * a), 0.56 * sin(5 * a + t) * d];
    default:
      return [1.48 * (x - 0.5), 0.44 * sin(a * 1.5 + t) * d, 0.33 * cos(3 * a + t)];
  }
}
function q(t: number) {
  return 0.35 * sin(t);
}
// Build a local frame from the live path tangent, with an alternate axis near the poles.
function sweep(k: number, x: number, t: number, d: number) {
  const p = spine(k, x, t, d),
    axis = unit(diff(spine(k, x + 0.0001, t, d), spine(k, x - 0.0001, t, d)));
  const u = unit(cross(axis, abs(axis[1]) > 0.995 ? [0, 0, 1] : [0, 1, 0])),
    v = cross(axis, u);
  const size = [0.146, 0.123, 0.19, 0.164, 0.142][k % 5] * (1 + 0.17 * cos(T * x * 6 - t)) * d;
  return (y: number): Vec => {
    const a = y * T,
      r = size * (k === 20 ? 0.72 : k === 21 ? 0.59 : k === 22 ? 0.62 : 1);
    const X = cos(a) * r,
      Y = sin(a) * r;
    return [p[0] + u[0] * X + v[0] * Y, p[1] + u[1] * X + v[1] * Y, p[2] + u[2] * X + v[2] * Y];
  };
}
function surface(k: number, x: number, y: number, t: number, d: number): Vec {
  const a = x * T,
    b = y * T,
    v = y * 2 - 1,
    u = x * 2 - 1,
    r = hypot(u, v),
    f = 0.045 * cos(t * 2 + a * 8);
  const p = sin(y * PI);
  switch (k) {
    case 5:
      return radial(
        a,
        0.22 + d * 0.42 * exp(-((v + 0.16) ** 2) * 4) + 0.035 * cos(16 * a + v + t),
        v * 0.83,
      );
    case 6:
      return radial(
        a,
        0.082 + (0.28 * (1 - y) ** 9 + 0.59 * y ** 3) * d + 0.025 * cos(9 * a + t) * y,
        v * 0.88,
      );
    case 7:
      return radial(a, 0.46 + 0.12 * cos(12 * PI * y + t) * d - 0.13 * p, v * 0.81);
    case 8: {
      const w = (0.29 + 0.36 * y) * d;
      return [w * square(cos(a)), v * 0.68 + f * y, w * square(sin(a))];
    }
    case 9:
      return radial(a, 0.41 + 0.16 * p + 0.084 * cos(13 * a + b + t) * d, 0.78 * v);
    case 10:
      return [u * 0.74, 0.49 * u * v * d + 0.12 * sin(5 * u + t), v * 0.77];
    case 11:
      return [u * 0.68, 0.34 * (r * r - 0.8) * d + 0.09 * cos(8 * u + t) * cos(3 * v), v * 0.68];
    case 12:
      return [
        u * 0.78,
        0.28 * sin(u * 6 + t) * cos(2 * v) * d + 0.15 * v * sin(v * 4 + t),
        v * 0.75,
      ];
    case 13:
      return [u * 0.68, 0.1 * sin(13 * r - t * 2) - 0.67 * exp(-r * r * 5) * d + 0.16, v * 0.68];
    case 14:
      return [
        0.77 * u,
        v * 0.78,
        0.21 * sin(u * 13 + t + v) * (0.68 + y) * d + 0.18 * cos(u * 4 - t),
      ];
    case 15:
      return radial(
        a,
        (0.16 + 0.57 * y + 0.12 * y * cos(a * 14 + t)) * d,
        0.38 * sin(y * 4.7) + 0.18 * y * cos(14 * a + t),
      );
    case 16:
      return radial(
        a,
        0.08 + pow(y, 1.8) * (0.6 + 0.076 * cos(9 * a)) * d,
        v * 0.58 + 0.17 * y * sin(9 * a + t),
      );
    case 17:
      return radial(
        a,
        y * (0.72 + 0.14 * cos(4 * a)) * d,
        y * y * (0.23 + 0.28 * sin(4 * a + t)) - 0.145 + 0.035 * sin(16 * a) * y,
      );
    case 18:
      return radial(a, 0.12 + 0.46 * p * d + 0.14 * y, 0.74 * v + 0.18 * cos(18 * a + t) * y ** 6);
    case 19:
      return radial(
        a,
        (0.17 + 0.51 * p + 0.13 * cos(7 * a + t) * y) * d,
        0.5 * v + 0.19 * y * sin(7 * a + t),
      );
    case 23:
      return radial(a, 0.62 + 0.31 * v * cos(a / 2 + t) * d, 0.31 * v * sin(a / 2 + t));
    case 25:
      return radial(a, 0.335 + 0.29 * p + 0.056 * wave(a * 20 + t) * d, 0.76 * v);
    case 26:
      return [u * 0.78, 0.12 * wave(u * 30 + t) * d + 0.16 * cos(v * 4), v * 0.69];
    case 27:
      return [u * 0.74, 0.16 * wave(14 * u + abs(v) * 7 + t) * d + 0.16 * abs(v), v * 0.7];
    case 28:
      return radial(a, 0.09 + 0.72 * y, 0.19 * wave(14 * a - 3 * y + t) * y * d + 0.18 * v);
    case 29:
      return radial(
        a,
        y * (0.78 + 0.06 * cos(8 * a)),
        0.45 - 0.73 * y * y * d + 0.1 * y * cos(a * 8 + t),
      );
    case 30: {
      const w = 0.072 + 0.62 * x * x;
      return radial(
        a * 2.35,
        w * (1 + 0.38 * cos(b) * d),
        0.41 * w * sin(b) + 0.08 * sin(6 * a + t) * x,
      );
    }
    case 31: {
      const w = 0.05 + 0.59 * x;
      return radial(a * 3, w * (1 + 0.36 * cos(b)), u * 0.61 + w * d * 0.42 * sin(b) + f * 0.5);
    }
    case 32:
      return radial(
        a,
        0.58 * (0.84 + 0.14 * cos(a * 3 + t)) * p * d,
        v * 0.84 + 0.07 * sin(a * 6 + t) * p,
      );
    case 33:
      return radial(a, (0.36 + 0.07 * cos(7 * b + 4 * a + t)) * p * d, 0.93 * v);
    case 34: {
      const z = u * 1.21;
      return [y * sin(z) * d, 0.48 * y * y + 0.065 * y * cos(22 * z + t), y * cos(z) - 0.35];
    }
    case 35:
      return [u * 0.71, 0.58 * exp(-(((r - 0.56) * 5) ** 2)) * d - 0.26 + f * r, v * 0.71];
    case 36:
      return [
        u * 0.66,
        0.37 * Math.tanh(9 * (abs(u + 0.085 * sin(5 * v + t)) - 0.3)) * d +
          0.06 * sin(u * 19 + 3 * v),
        v * 0.72,
      ];
    case 37:
      return [
        u * 0.72,
        0.16 * sin(13 * u + 3 * cos(6 * v + t)) * d + 0.12 * cos(8 * u - 5 * v + t),
        v * 0.71,
      ];
    case 38:
      return [
        u * 0.7,
        0.35 * Math.tanh(8 * (0.64 - r + 0.06 * cos(12 * Math.atan2(u, v) + t))) * d,
        v * 0.7,
      ];
    case 39:
      return [
        u * 0.7,
        0.13 * (sin(16 * hypot(u - 0.38, v) - t) + cos(13 * hypot(u + 0.5, v - 0.2) - 2 * t)) * d,
        v * 0.7,
      ];
    case 40:
      return radial(
        a,
        0.22 + y * 0.61 + 0.06 * Math.tanh(cos(24 * a)) * y ** 6,
        0.11 * cos(b + t) * d - 0.14 * (1 - y),
      );
    case 41:
      return radial(a, 0.11 + 0.72 * y, 0.21 * wave(12 * a - 4 * y + t) * y * d + 0.18 * y);
    case 42:
      return radial(2.5 * a, 0.105 + 0.45 * y * d, 0.82 * u + 0.055 * sin(5 * a + t));
    case 43:
      return radial(
        a,
        0.67 + 0.16 * cos(b) * (1 + 0.45 * cos(14 * a + t)),
        0.16 * sin(b) * d * (1 + 0.45 * cos(14 * a + t)),
      );
    default:
      return radial(
        a,
        (0.11 + 0.53 * y + 0.24 * y * cos(a * 3 - 1.2 * y)) * d,
        0.22 * y * sin(3 * a + t) + 0.1 * sin(6 * a - y) * y,
      );
  }
}
export type Mesh = {
  xyz: Float32Array;
  normal: Float32Array;
  uv: Float32Array;
  faces: Uint16Array;
  cols: number;
  rows: number;
};
export function grid(cols = 144, rows = 42): Mesh {
  const n = (cols + 1) * (rows + 1),
    xyz = new Float32Array(3 * n),
    normal = xyz.slice(),
    uv = new Float32Array(n * 2),
    faces = new Uint16Array(cols * rows * 6);
  if (n > 65535) throw RangeError("Too many vertices");
  let t = 0;
  for (let i = 0; i <= cols; i++)
    for (let j = 0; j <= rows; j++) {
      const ix = i * (rows + 1) + j;
      uv[ix * 2] = i / cols;
      uv[ix * 2 + 1] = j / rows;
      if (i < cols && j < rows) {
        const right = ix + rows + 1;
        faces[t++] = ix;
        faces[t++] = right;
        faces[t++] = ix + 1;
        faces[t++] = ix + 1;
        faces[t++] = right;
        faces[t++] = right + 1;
      }
    }
  return { xyz, normal, uv, faces, cols, rows };
}
export function sculpt(mesh: Mesh, s: Form, k: number, time: number, bend = 1) {
  const { xyz: p, normal: n, cols, rows } = mesh;
  const t = time * T + (hash(s.seed + k) / 4294967296) * T,
    d = bend * (0.89 + 0.2 * (hash(s.seed + 827) / 4294967296) + 0.065 * sin(t));
  const path = k < 5 || (k >= 20 && k <= 24 && k !== 23);
  for (let i = 0; i <= cols; i++) {
    const x = i / cols,
      point = path ? sweep(k, x, t, d) : undefined;
    for (let j = 0; j <= rows; j++) {
      const y = j / rows,
        pt = point ? point(y) : surface(k, x, y, t, d);
      const ix = (i * (rows + 1) + j) * 3;
      p[ix] = pt[0];
      p[ix + 1] = pt[1];
      p[ix + 2] = pt[2];
    }
  }
  const stride = (rows + 1) * 3;
  for (let i = 0; i <= cols; i++)
    for (let j = 0; j <= rows; j++) {
      const ix = i * stride + j * 3;
      const a = i ? ix - stride : ix,
        b = i < cols ? ix + stride : ix,
        c = j ? ix - 3 : ix,
        e = j < rows ? ix + 3 : ix;
      const X = p[b] - p[a],
        Y = p[b + 1] - p[a + 1],
        Z = p[b + 2] - p[a + 2],
        u = p[e] - p[c],
        v = p[e + 1] - p[c + 1],
        w = p[e + 2] - p[c + 2];
      const nx = Y * w - Z * v,
        ny = Z * u - X * w,
        nz = X * v - Y * u,
        length = sqrt3(nx, ny, nz);
      n[ix] = nx / length;
      n[ix + 1] = ny / length;
      n[ix + 2] = nz / length;
    }
}
function sqrt3(x: number, y: number, z: number) {
  return Math.sqrt(x * x + y * y + z * z) || 1;
}
export function obj(s: Form, k: number, time: number, bend: number) {
  const mesh = grid();
  sculpt(mesh, s, k, time, bend);
  const { xyz, faces } = mesh;
  const list = ["# Forma " + s.id + " " + works[k].name, "o " + works[k].name];
  const map = new Map<string, number>(),
    indices: number[] = [];
  for (let i = 0; i < xyz.length; i += 3) {
    const key = [xyz[i], xyz[i + 1], xyz[i + 2]].map((x) => Math.round(x * 1e6) / 1e6).join(" ");
    if (!map.has(key)) {
      map.set(key, map.size + 1);
      list.push("v " + key);
    }
    indices.push(map.get(key)!);
  }
  for (let i = 0; i < faces.length; i += 3) {
    const a = indices[faces[i]],
      b = indices[faces[i + 1]],
      c = indices[faces[i + 2]];
    if (a !== b && b !== c && c !== a) list.push("f " + a + " " + b + " " + c);
  }
  return list.join("\n") + "\n";
}
