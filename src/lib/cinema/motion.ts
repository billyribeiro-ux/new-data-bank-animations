// Immutable addresses for published scenes. Each axis changes the animation.
const axis = (name: string, values: string) => ({ name, values: values.split("|") });
export const motionAxes = [
  axis(
    "Sculpture",
    "Event horizon|Nautilus|Lotus|Gyroscope|Wavefront|Mobius|Bloom|Solenoid|Turbine|Conch|Hourglass|Heartwood|Trefoil|Serpent|Astrolabe|Lantern|Cathedral|Helix|Oyster|Reactor",
  ),
  axis(
    "Force",
    "Vortex|Tide|Pinch|Eddy|Shock|Pleat|Gills|Wrinkle|Breath|Crush|Quake|Spring|Lens|Flame|Kink|Bellows|Gravity|Disc|Harmonic|Vapor",
  ),
  axis(
    "Camera",
    "Orbit|Crane|Dolly|Roll|Chase|Elevator|Parallax|Spiral|Vault|Pendulum|Swoop|Satellite|Boom|Arc|Drift",
  ),
  axis(
    "Structure",
    "Skin|Fan|Petals|Venetian|Helical|Lattice|Cascade|Scales|Halo|Carapace|Staves|Tesserae",
  ),
  axis("Rhythm", "Pulse|Surge|Swell|Flutter|Suspension|Triplet"),
  axis("Light travel", "Meridian|Sweep|Flyby|Revolution|Beacon"),
];
export const cutAxes = [
  axis(
    "Aperture",
    "Dawn|Iris|Chevron|Prism|Shutters|Sine|Diamond|Wavelet|Upper gate|Tunnel|Helix|Vanes|Waterfall|Rake|Pinwheel|Shards|Letterbox|Glitch|Cross|Flare",
  ),
  axis("Exit", "Push|Spiral|Dilation|Barrel|Slide|Stretch|Swirl|Vibrato|Fall|Ripple"),
  axis("Entry", "Dolly|Spin|Compression|Refraction|Truck|Unfold|Warp|Drift|Lift|Echo"),
];
export type Axes = typeof cutAxes;
export const count = (axes: Axes) => axes.reduce((a, b) => a * b.values.length, 1);
export const total = count(motionAxes),
  cuts = count(cutAxes);
export const mod = (x: number, n: number) => ((x % n) + n) % n;
export function decode(id: number, axes = motionAxes) {
  const a = [];
  for (let i = axes.length - 1; i >= 0; i--) {
    const n = axes[i].values.length;
    a[i] = id % n;
    id = Math.floor(id / n);
  }
  return a;
}
export const encode = (v: number[], axes = motionAxes) =>
  axes.reduce((id, a, i) => id * a.values.length + v[i], 0);
export const nameOf = (id: number, axes = motionAxes) =>
  decode(id, axes)
    .map((v, i) => axes[i].values[v])
    .join(" / ");
export const labLink = (id: number, cut: number, world = 0, color = 0) =>
  "/cinema/lab/?motion=" +
  (id + 1) +
  "&cut=" +
  (cut + 1) +
  "&world=" +
  (world + 1) +
  "&color=" +
  (color + 1);
const { sin: s, cos: c, abs, pow, sqrt, PI } = Math,
  tau = 2 * PI;
export const clamp = (n: number) => Math.max(0, Math.min(1, n));
export const ease = (n: number) => n * n * (3 - 2 * n);
export const rhythm = (n: number, t: number) =>
  t +
  [
    0.36 * s(t),
    0.29 * s(2 * t + 0.5),
    0.45 * c(t - 0.6),
    0.15 * c(4 * t),
    0.64 * s(t + 1),
    0.2 * s(3 * t) + 0.13 * c(t),
  ][n];
export function lens(mode: number, t: number) {
  const a = s(t),
    b = c(t),
    d = s(2 * t),
    e = c(2 * t);
  switch (mode) {
    case 0:
      return [0.22 + a * 0.3, t, 0.05 * b, 1];
    case 1:
      return [0.95 * a, 0.3 * b, 0.3 * a, 1 + 0.1 * b];
    case 2:
      return [0.6 + 0.25 * b, 0.45 * a, 0, 1 + 0.26 * a];
    case 3:
      return [0.6, 0.3 * a, t, 1 + 0.1 * d];
    case 4:
      return [0.3 * d, t + 0.35 * a, 0.45 * c(t), 1 + 0.15 * a];
    case 5:
      return [t, 0.24, 0.12 * d, 0.95 + 0.1 * b];
    case 6:
      return [0.56 + 0.14 * a, 0.85 * a, -0.22 * b, 1 + 0.18 * d];
    case 7:
      return [0.46 * a, -t, 0.45 * d, 1 + 0.25 * b];
    case 8:
      return [1.1 + 0.45 * d, 0.32 * b, 0.75 * a, 1 + 0.12 * e];
    case 9:
      return [0.2 * c(t), 0.3 * d, 0.7 * a, 0.94 + 0.13 * a];
    case 10:
      return [0.5 + a * 0.48, 0.7 * b, 0.2 * d, 1.08 - 0.18 * e];
    case 11:
      return [0.32 + e * 0.24, t, -t, 1 + 0.1 * b];
    case 12:
      return [-0.76 + 0.46 * a, 0.9 * b, -0.45, 1 + 0.12 * d];
    case 13:
      return [0.53, 0.6 + a * 0.48, 0.48 * b, 0.93 + 0.16 * a];
    default:
      return [0.45 + 0.2 * a, 0.3 + 0.38 * b, 0.35 + 0.28 * d, 1 + 0.11 * c(3 * t)];
  }
}
export function light(mode: number, t: number) {
  switch (mode) {
    case 0:
      return [s(t), 0.82, c(t)];
    case 1:
      return [1.3 * c(t), 0.6 * s(2 * t), 0.4];
    case 2:
      return [0.45, c(t), s(t)];
    case 3:
      return [c(t), s(t), 0.28 * c(2 * t)];
    default:
      return [s(2 * t), 0.7 + c(t), 0.3 + s(t)];
  }
}
// Domain u and v are normalized patch coordinates. Time is in radians.
export function form(
  shape: number,
  force: number,
  u: number,
  v: number,
  t: number,
  out: Float32Array,
  i: number,
) {
  const a = tau * u,
    b = tau * v,
    A = c(a),
    B = s(a),
    C = c(b),
    D = s(b),
    q = v * 2 - 1;
  let x = 0,
    y = 0,
    z = 0,
    r = 0;
  switch (shape) {
    case 0:
      r = 0.77 + 0.25 * C;
      x = r * A;
      y = r * B;
      z = 0.32 * D + 0.16 * s(3 * a);
      break;
    case 1:
      r = 0.21 + 0.13 * u;
      x = (0.15 + 0.75 * u + r * C) * c(3 * a);
      y = (0.15 + 0.75 * u + r * C) * s(3 * a);
      z = r * D + 0.6 * (u - 0.5);
      break;
    case 2:
      r = (0.56 + 0.42 * c(5 * a)) * (0.65 + 0.32 * C);
      x = r * A;
      y = r * B;
      z = 0.23 * D + 0.28 * c(5 * a);
      break;
    case 3:
      r = 0.68 + 0.26 * c(3 * b + a);
      x = r * A;
      y = r * B;
      z = 0.29 * s(3 * b + a) + 0.21 * C;
      break;
    case 4:
      x = (u - 0.5) * 1.9;
      y = q * 0.86;
      z = 0.24 * s(2 * a + b) + 0.26 * c(b);
      break;
    case 5:
      r = 0.7 + 0.34 * q * c(a / 2);
      x = r * A;
      y = r * B;
      z = 0.43 * q * s(a / 2) + 0.16 * B;
      break;
    case 6:
      r = (0.89 + 0.16 * c(8 * a)) * s(PI * v);
      x = A * r;
      y = B * r;
      z = 0.65 * c(PI * v) + 0.23 * c(8 * a) * v;
      break;
    case 7:
      r = 0.57 + 0.145 * C;
      x = r * c(4 * a);
      y = r * s(4 * a);
      z = (u - 0.5) * 1.83 + 0.16 * D;
      break;
    case 8:
      r = 0.2 + 0.76 * v;
      x = r * A;
      y = r * B;
      z = 0.28 * s(12 * a + 3 * v) * v + 0.38 * q;
      break;
    case 9:
      r = (0.6 + 0.34 * c(a)) * (1 - 0.8 * v);
      x = r * c(2 * b + a);
      y = r * s(2 * b + a);
      z = 0.8 * q + 0.32 * B;
      break;
    case 10:
      r = 0.36 + 0.49 * q * q + 0.06 * c(9 * a);
      x = r * A;
      y = r * B;
      z = 0.84 * q;
      break;
    case 11:
      r = 0.62 + 0.15 * c(a * 7 + q * 2) + 0.06 * s(19 * a);
      x = r * A;
      y = r * B;
      z = q * 0.88;
      break;
    case 12:
      r = 0.53 + 0.28 * c(3 * a) + 0.17 * C;
      x = r * c(2 * a);
      y = r * s(2 * a);
      z = 0.39 * s(3 * a) + 0.18 * D;
      break;
    case 13:
      r = 0.16 + 0.08 * c(4 * a);
      x = 0.75 * B + r * C;
      y = 0.51 * s(2 * a) + r * D;
      z = 0.64 * A + r * C;
      break;
    case 14:
      r = 0.64 + 0.19 * C;
      x = r * A;
      y = r * B;
      z = 0.21 * D + 0.49 * s(4 * a);
      break;
    case 15:
      r = 0.74 * pow(Math.max(0, s(PI * v)), 0.42) * (0.94 + 0.12 * c(16 * a));
      x = r * A;
      y = r * B;
      z = 0.88 * q;
      break;
    case 16:
      r = (0.72 + 0.22 * c(6 * a)) * (1 - v * 0.6);
      x = r * A;
      y = r * B;
      z = q * 0.71 + 0.27 * v * c(6 * a);
      break;
    case 17:
      r = 0.66 + 0.25 * q;
      x = r * c(a * 2);
      y = r * s(a * 2);
      z = (u - 0.5) * 1.8 + 0.29 * q;
      break;
    case 18:
      r = 0.52 + 0.34 * C + 0.095 * c(7 * a);
      x = r * A;
      y = r * B;
      z = 0.14 * D + 0.38 * c(2 * a);
      break;
    default:
      r = 0.72 + 0.19 * C;
      x = r * A;
      y = r * B;
      z = 0.35 * D + 0.18 * s(a * 16 + b);
  }
  let f = 0,
    g = 0;
  switch (force) {
    case 0:
      f = 0.7 * z * s(t);
      g = x;
      x = x * c(f) - y * s(f);
      y = g * s(f) + y * c(f);
      break;
    case 1:
      z += 0.21 * s(x * 5 + t);
      break;
    case 2:
      f = 1 - 0.3 * c(z * 4 + t);
      x *= f;
      y *= f;
      break;
    case 3:
      x += 0.19 * s(y * 4 + t);
      z += 0.11 * c(x * 5 + t);
      break;
    case 4:
      z += 0.17 * c(9 * sqrt(x * x + y * y) - t * 2);
      break;
    case 5:
      z += 0.16 * abs(s(10 * a + t));
      y += 0.09 * c(b + t);
      break;
    case 6:
      x += 0.12 * c(7 * b + t) * B;
      y -= 0.1 * c(7 * b + t) * A;
      break;
    case 7:
      z += 0.084 * c(13 * a + 2 * t) * s(6 * b - t);
      break;
    case 8:
      f = 1 + 0.14 * s(t + 3 * a);
      x *= f;
      y *= f;
      z *= f;
      break;
    case 9:
      y *= 0.79 + 0.26 * c(t);
      x += 0.24 * y * s(t);
      break;
    case 10:
      x += 0.14 * s(z * 9 + t);
      y += 0.08 * s(x * 6 - t);
      break;
    case 11:
      z *= 1 + 0.31 * c(a + t);
      x += 0.13 * s(2 * t);
      break;
    case 12:
      y += 0.25 * x * x * c(t);
      z -= 0.2 * s(t) * y * y;
      break;
    case 13:
      y += 0.16 * s(4 * a - t) * v;
      x += 0.12 * c(3 * b + t);
      break;
    case 14:
      z += 0.31 * abs(x + 0.4 * s(t));
      break;
    case 15:
      x *= 0.86 + 0.18 * c(3 * b + t);
      y *= 0.89 + 0.16 * s(3 * b + t);
      break;
    case 16:
      y -= 0.32 * x * x * (0.5 + 0.5 * s(t));
      z += 0.1 * s(3 * a + t);
      break;
    case 17:
      z *= 0.65 + 0.35 * s(t);
      y += 0.14 * c(a - t);
      break;
    case 18:
      x += 0.15 * c(3 * a + t) * D;
      y += 0.14 * s(3 * a + t) * C;
      break;
    default:
      z += 0.09 * s(11 * b + a * 3 + t);
      x += 0.12 * c(3 * a - t);
  }
  out[i] = x;
  out[i + 1] = y;
  out[i + 2] = z;
}
export function patch(style: number, u: number, v: number, t: number) {
  const step = (x: number, n: number) => Math.floor(x * n) / n;
  let dx = 0,
    dy = 0,
    dz = 0;
  switch (style) {
    case 1:
      dz = 0.32 * s(step(u, 16) * tau + t);
      break;
    case 2:
      dx = 0.17 * c(t + tau * step(u, 8));
      dy = 0.17 * s(t + tau * step(u, 8));
      break;
    case 3:
      dx = 0.17 * s(t + step(v, 12) * 9);
      break;
    case 4:
      dz = 0.17 * c(step(v + u, 9) * 12 + t);
      break;
    case 5:
      dy = 0.085 * c(step(u, 20) * 20 + t);
      dz = 0.13 * s(step(v, 10) * 10 - t);
      break;
    case 6:
      dy = 0.2 * s(t + step(v, 6) * 5);
      break;
    case 7:
      dz = 0.17 * c(t + step(u, 12) * 24 + step(v, 8) * 9);
      break;
    case 8:
      dx = 0.18 * s(t + step(v, 8) * tau);
      dy = 0.18 * c(t + step(v, 8) * tau);
      break;
    case 9:
      dz = 0.15 * s(step(u, 10) * tau - t);
      dx = 0.14 * c(step(u, 10) * tau - t);
      break;
    case 10:
      dy = 0.18 * s(t + 12 * step(u, 16));
      break;
    case 11:
      dx = 0.12 * s(step(u, 8) * 9 + t);
      dy = 0.15 * c(step(v, 6) * 12 + t);
  }
  return [dx, dy, dz];
}
