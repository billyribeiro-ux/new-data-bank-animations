import type { Frame } from "../afterlight/render";
import { inks } from "./catalog";
import { decode } from "./motion";
export type { Frame };
const { sin, cos, PI, abs, min, max: _max, hypot, floor } = Math,
  T = 2 * PI;
type P = [number, number, number];
const metals = [
  "#ba8e45",
  "#b9c7d0",
  "#eabf5d",
  "#cf7748",
  "#7291b0",
  "#81918f",
  "#d5958f",
  "#8996b2",
  "#a96234",
  "#c5ccbe",
];
const rnd = (i: number) => {
  const v = sin(56.461 * i) * 2125.59;
  return v - floor(v);
};
export function paint(c: CanvasRenderingContext2D, f: Frame) {
  const [
    r,
    k,
    ink,
    profile,
    studio,
    grain,
    detail,
    key,
    spin,
    start,
    lens,
    metal,
    incline,
    shade,
    camera,
    gloss,
    backdrop,
    dust,
    cut,
    polish,
    mount,
    beam,
    distance,
    roll,
    speed,
    bloom,
  ] = decode(f.id);
  const { width: w, height: h } = c.canvas,
    tall = h > w,
    S = min(w, h),
    tiny = S <= 130;
  const phase = f.time * (0.62 + 0.04 * speed) + start * 0.35 + f.seed * 0.073 + 0.14 * f.chapter;
  const t = phase * (0.49 + spin * 0.008) + spin * 0.13 + k * 0.173 + cut * 0.098;
  const m = metals[metal],
    color = inks[ink];
  const light = color.high,
    dark = color.base,
    pigment = color.glow;
  const paper = "hsl(" + ((studio * 21 + 30) % 360) + " 39% 92%)";
  const x =
      w * (tall ? 0.5 : 0.697) + S * (0.025 * cos(phase * 0.6 + camera * 0.57) + 0.023 * f.tilt),
    y = h * (tall ? 0.36 : 0.48) + 0.014 * S * sin(t * 1.2);
  const scale =
    S *
    (tall ? 0.355 : 0.322) *
    (0.83 + 0.012 * distance + 0.009 * lens) *
    (f.zoom ?? 1) *
    [1, 0.83, 1.22, 1.05, 1.33, 0.96][f.chapter % 6];
  const a = 0.21 + 0.22 * sin(t * 0.71 + camera * 0.43) + (incline - 6) * 0.055 + f.tilt * 0.42,
    b = t + 0.04 * roll,
    ca = cos(a),
    sa = sin(a),
    cb = cos(b),
    sb = sin(b);
  const glow = (x: number, y: number, s: number, tone: string) => {
    const g = c.createRadialGradient(x, y, 0, x, y, s);
    g.addColorStop(0, tone);
    g.addColorStop(1, tone.slice(0, 7) + "00");
    c.fillStyle = g;
    c.fillRect(x - s, y - s, s * 2, s * 2);
  };
  function oval(
    x: number,
    y: number,
    rx: number,
    ry: number,
    fill: string | CanvasGradient,
    angle = 0,
  ) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, angle, 0, T);
    c.fillStyle = fill;
    c.fill();
  }
  c.save();
  c.fillStyle = paper;
  c.fillRect(0, 0, w, h);
  glow(x + 0.15 * S, y - 0.25 * S, S * 0.89, pigment + "65");
  glow(x - 0.2 * S, y + 0.25 * S, S * 0.7, light + "97");
  c.translate(x, y);
  c.scale(scale, scale);
  c.lineWidth = 0.0035;
  for (let i = 0; i < 2 + (mount % 4); i++) {
    c.beginPath();
    c.ellipse(
      0,
      0,
      1.11 + mount * 0.011 + i * 0.039,
      0.7 + backdrop * 0.031,
      1.28 + mount * 0.26 + sin(t * 0.31) * 0.18 + i * 0.06,
      0.12,
      T - 0.31,
    );
    c.strokeStyle = i === 0 ? m + "b2" : dark + "28";
    c.stroke();
  }
  c.save();
  c.scale(1, 0.14);
  glow(0.11, 8.28, 0.94, dark + (45 + shade * 9).toString(16));
  c.restore();
  const beamX = cos(beam * 0.61 + phase * 0.4),
    beamY = sin(beam * 0.61 + phase * 0.4);
  glow(beamX * 0.93, beamY * 0.94, 0.55 + bloom * 0.034, "#ffffffdc");
  for (let n = 0; n < (tiny ? 16 : 64 + grain * 5); n++) {
    const u = T * rnd(n + grain * 3) + 0.034 * t,
      v = 1.03 + rnd(n + 835) * 0.82;
    oval(
      v * cos(u),
      v * sin(u),
      0.001 + (0.001 * rnd(n) + 0.00042 * dust),
      0.002 + detail * 0.00015,
      n % 4 ? dark + "56" : "#ffffff",
    );
  }
  const tilt = 0.28 + incline * 0.04 + sin(t * 0.62) * 0.26;
  const point = (x: number, y: number, z: number): P => {
    const X = x * cb + z * sb,
      Z = z * cb - x * sb;
    const Y = y * cos(tilt) - Z * sin(tilt),
      D = y * sin(tilt) + Z * cos(tilt),
      s = 1 + D * 0.094;
    return [(X * ca - Y * sa) * s, (X * sa + Y * ca) * s, D];
  };
  const faces: { p: P[]; z: number; col: string; hilite: number }[] = [];
  const az = key * 0.116 + phase * 0.24 + beam * 0.044;
  function facet(p: P[], index: number, material: boolean) {
    const [u, v, w] = p,
      dx = v[0] - u[0],
      dy = v[1] - u[1],
      dz = v[2] - u[2],
      ex = w[0] - u[0],
      ey = w[1] - u[1],
      ez = w[2] - u[2];
    const nx = dy * ez - dz * ey,
      ny = dz * ex - dx * ez,
      nz = dx * ey - dy * ex,
      len = hypot(nx, ny, nz) || 1;
    const n = abs((cos(az) * nx + sin(az) * ny + 0.41 * nz) / (1.081 * len));
    const ref = (nx * 0.66 + ny * 0.21 + nz * 0.48) / len;
    const shine = Math.pow(
      abs(cos(ref * (6 + polish * 0.37) + t * 0.35 + index * 0.025)),
      4 + gloss,
    );
    const lum = 0.42 * n + 0.52 * shine + 0.06 * rnd(index + grain);
    faces.push({
      p,
      z: p.reduce((sum, v) => sum + v[2], 0) / p.length,
      col: material ? m : pigment,
      hilite: lum,
    });
  }
  const n = tiny ? 12 : 24 + 2 * (k % 5);
  const torus = (u: number, v: number): P => {
    const radius = 0.76 + 0.088 * sin((2 + (k % 4)) * u + t * 0.5);
    const tube = 0.102 + profile * 0.006;
    return point(
      (radius + tube * cos(v)) * cos(u),
      tube * sin(v) + 0.125 * sin(u * (2 + (cut % 4)) + t),
      (radius + tube * cos(v)) * sin(u),
    );
  };
  const bead = (p: P, size: number, top = false) => {
    const [x, y, z] = p,
      rad = size * (1 + z * 0.094);
    const g = c.createRadialGradient(x - rad * 0.43, y - rad * 0.41, 0.002, x, y, rad);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.19, light);
    g.addColorStop(0.53, top ? m : pigment);
    g.addColorStop(0.82, dark);
    g.addColorStop(1, light);
    oval(x, y, rad, rad, g);
    oval(x - rad * 0.31, y - rad * 0.41, rad * 0.19, rad * 0.093, "#ffffffeb", -0.5);
  };
  const spheres: { p: P; s: number; cap: boolean }[] = [];
  if (r === 0) {
    const count = 7 + (k % 8),
      depth = 0.61 + profile * 0.025;
    const gem = (i: number, j: number) => {
      const q = ((i + (j % 2 ? 0.47 : 0)) * T) / count,
        rr = [0.41, 0.86, 1, 0.98, 0.65, 0][j];
      return point(rr * cos(q), [-0.73, -0.39, -0.12, 0.05, 0.49, 1.19][j] * depth, rr * sin(q));
    };
    facet(
      Array.from({ length: count }, (_, i) => gem(i, 0)),
      1,
      false,
    );
    for (let i = 0; i < count; i++)
      for (let j = 0; j < 5; j++) {
        const A = gem(i, j),
          B = gem(i + 1, j),
          C = gem(i + 1, j + 1),
          D = gem(i, j + 1);
        facet([A, B, C], i * 10 + j, j === 2);
        if (j !== 4) facet([C, D, A], i * 10 + j + cut + 4, false);
      }
  } else if (r === 1 || r === 5) {
    const count = tiny ? 18 : n * 2,
      steps = r === 1 ? (tiny ? 6 : 12) : 4;
    const sample = (i: number, j: number) => {
      const u = (T * i) / count,
        v = (T * j) / steps;
      if (r === 1) return torus(u, v);
      const q = (j / steps - 0.5) * (0.41 + profile * 0.015),
        torsion = u * (0.5 + (k % 3)) + 0.31 * t;
      const R = 0.77 + q * cos(torsion);
      return point(R * cos(u), 0.24 * sin((2 + (cut % 3)) * u) + q * sin(torsion), R * sin(u));
    };
    for (let i = 0; i < count; i++)
      for (let j = 0; j < steps; j++)
        facet(
          [sample(i, j), sample(i + 1, j), sample(i + 1, j + 1), sample(i, j + 1)],
          i + j * cut,
          j % 4 === 0 || j === steps - 1,
        );
  } else if (r === 2) {
    const count = 21 + (k % 5) * 3;
    for (let j = 0; j < count; j++) {
      const u = (T * j) / count;
      spheres.push({
        p: point(
          0.81 * cos(u),
          (0.3 + 0.015 * profile) * sin(2 * u + t * 0.43) + 0.36 * sin(u),
          0.73 * sin(u),
        ),
        s: 0.087 + 0.022 * cos(3 * u + cut) + 0.019 * (j === 0 ? 2 : 0),
        cap: j % 5 === 0,
      });
    }
  } else if (r === 3) {
    const count = 14 + (k % 11);
    for (let j = 0; j < count; j++) {
      const u = (j * T) / count,
        q = T / count,
        rad = 0.85 + 0.1 * cos(j * 3 + t);
      const blade = (angle: number, R: number, z: number) =>
        point(R * cos(angle), R * sin(angle), z);
      facet(
        [
          blade(u, 0.17, 0),
          blade(u + 0.16, rad, 0),
          blade(u + 0.16 + q * 0.62, rad, 0.1),
          blade(u + q, 0.15, 0.08),
        ],
        j + cut,
        j % 3 === 0,
      );
      facet([blade(u, 0.24, -0.15), blade(u, 1, -0.2), blade(u + q * 0.6, 1, -0.17)], j * 2, true);
    }
    spheres.push({ p: point(0, 0, 0.14), s: 0.18 + profile * 0.003, cap: true });
  } else {
    const count = 26 + 2 * (k % 8),
      spread = 0.99 + 0.45 * sin(t * 0.74) + 0.009 * profile;
    const rib = (i: number, R: number) => {
      const u = ((2 * i) / count - 1) * spread;
      return point(R * sin(u), 0.53 - R * cos(u), (i % 2 ? -0.105 : 0.105) * R + 0.16 * sin(u * 3));
    };
    for (let i = 0; i < count; i++)
      facet(
        [rib(i, 0.06), rib(i, 1.21), rib(i + 1, 1.21), rib(i + 1, 0.06)],
        i * 3 + cut,
        i % 5 === 0,
      );
    spheres.push({ p: point(0, 0.53, 0), s: 0.113, cap: true });
  }
  faces.sort((a, b) => a.z - b.z);
  c.lineJoin = "round";
  c.lineWidth = 0.002 + detail * 0.000061;
  for (const { p, col, hilite: v } of faces) {
    c.beginPath();
    c.moveTo(p[0][0], p[0][1]);
    for (const a of p.slice(1)) c.lineTo(a[0], a[1]);
    c.closePath();
    c.fillStyle = col;
    c.strokeStyle = col;
    c.stroke();
    c.fill();
    c.fillStyle = v < 0.44 ? dark : "#fffef6";
    c.globalAlpha = min(0.95, abs(v - 0.44) * 2.12);
    c.fill();
    c.globalAlpha = 1;
    c.strokeStyle = v > 0.46 ? "#ffffff5f" : dark + "31";
    c.stroke();
  }
  for (const ball of spheres.sort((a, b) => a.p[2] - b.p[2])) bead(ball.p, ball.s, ball.cap);
  const q = az + cut * 0.11;
  c.translate(0.61 * cos(q), 0.56 * sin(q));
  c.rotate(phase * 0.39 + polish * 0.057);
  glow(0, 0, 0.14 + gloss * 0.006, "#fffbe6e0");
  const length = 0.09 + 0.013 * bloom + 0.05 * (0.5 + 0.5 * sin(t * 2 + cut));
  for (let i = 0; i < 4; i++) {
    c.rotate(PI / 2);
    c.fillStyle = "#ffffff";
    c.beginPath();
    c.moveTo(-0.009, 0);
    c.lineTo(0, length);
    c.lineTo(0.009, 0);
    c.fill();
  }
  c.restore();
}
