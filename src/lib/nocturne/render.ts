import { decode } from "./motion";
import { inks } from "./catalog";
import type { Frame } from "../afterlight/render";
export type { Frame };
const { sin, cos, PI, floor, min, max, pow } = Math,
  tau = 2 * PI;
const frac = (x: number) => x - floor(x),
  rand = (x: number) => frac(7134.17 * sin(x * 31.139 + 4));
const light = ["#55eadc", "#fb7e45", "#ae87ff", "#59f1b1", "#ff79ae", "#74baff"];
export function paint(c: CanvasRenderingContext2D, f: Frame) {
  const [
    r,
    k,
    ink,
    pitch,
    back,
    dust,
    rows,
    lamp,
    wave,
    start,
    lens,
    surface,
    warp,
    shutter,
    path,
    swarm,
    distance,
    roll,
    speed,
    bloom,
  ] = decode(f.id);
  const { width: w, height: h } = c.canvas,
    tall = h > w,
    tiny = w < 240,
    side = min(w, h),
    t = f.time * (0.55 + speed * 0.065) + start * 0.349 + f.chapter * 0.48 + f.seed * 0.113,
    u = t * (0.63 + wave * 0.007) + wave * 0.53,
    g = inks[ink],
    cool = light[r],
    q = sin(t * 0.47),
    b = cos(t * 0.56);
  let yaw = t * 0.17 + k * 0.29,
    tilt = (pitch - 10) * 0.024,
    turn = (roll - 8) * 0.022,
    dx = 0,
    dy = 0,
    zoom = f.zoom ?? 1;
  switch (path) {
    case 1:
      zoom *= 1 + 0.09 * q;
      break;
    case 2:
      turn += 0.26 * q;
      break;
    case 3:
      dy = 0.06 * b;
      tilt += 0.42 * q;
      break;
    case 4:
      yaw += t * 0.8;
      break;
    case 5:
      zoom *= 1.13 + 0.15 * b;
      dy = 0.03 * q;
      break;
    case 6:
      turn += t * 0.28;
      zoom *= 1 + 0.12 * b;
      break;
    case 7:
      dx = 0.06 * q;
      yaw += 0.55 * b;
      break;
    case 8:
      dx = 0.038 * b;
      dy = 0.05 * q;
      break;
    case 9:
      turn -= 0.44 * b;
      dx = 0.047 * q;
      break;
    case 10:
      dx = 0.055 * q;
      dy = 0.055 * sin(t * 0.94);
      break;
    case 11:
      tilt += t * 0.4;
      turn += 0.13 * q;
      break;
  }
  yaw += f.tilt * 0.9;
  const cx = w * (tall ? 0.5 : 0.688) + side * (dx + 0.035 * f.tilt),
    cy = h * (tall ? 0.348 : 0.491) + side * dy,
    scale = side * (tall ? 0.35 : 0.342) * zoom * (0.91 + distance * 0.01),
    focal = 3.6 + 0.36 * lens;
  const sy = sin(yaw),
    ay = cos(yaw),
    sx = sin(tilt),
    ax = cos(tilt),
    focus = 0.1 * lamp + 0.54 * t;
  c.save();
  c.fillStyle = "#050910";
  c.fillRect(0, 0, w, h);
  function glow(x: number, y: number, radius: number, color: string, opacity: number) {
    const gradient = c.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, color);
    gradient.addColorStop(0.42, color + "50");
    gradient.addColorStop(1, color + "00");
    c.fillStyle = gradient;
    c.globalAlpha = opacity;
    c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  glow(
    cx + cos(focus) * scale * 0.58,
    cy + sin(focus) * scale * 0.76,
    side * (0.63 + 0.018 * back),
    g.base,
    0.19 + 0.016 * back,
  );
  glow(cx, cy, scale * 1.64, cool, 0.085 + 0.011 * bloom);
  c.fillStyle = g.high;
  for (let i = 0; i < (tiny ? 24 : 150) + dust * 5; i++) {
    const j = i + f.seed * 89 + 31 * k;
    c.globalAlpha = 0.1 + 0.39 * rand(j * 0.71);
    const size = side * (0.0006 + 0.0019 * rand(j + 0.51));
    c.fillRect(w * frac(rand(j) + 0.003 * t), h * frac(rand(j + 7.96) - 0.006 * t), size, size);
  }
  c.translate(cx, cy);
  c.rotate(turn);
  c.scale(scale, scale);
  c.lineJoin = "round";
  c.globalCompositeOperation = "lighter";
  const hue = c.createLinearGradient(-cos(focus), -sin(focus), cos(focus), sin(focus));
  hue.addColorStop(0, g.glow);
  hue.addColorStop(0.41, cool);
  hue.addColorStop(0.56, g.high);
  hue.addColorStop(1, g.glow);
  const count = tiny ? 14 + floor(rows / 5) : 45 + rows,
    steps = tiny ? 35 : 90,
    twist = 1 + floor(k / 4),
    amp = 0.028 + warp * 0.006;
  let x = 0,
    y = 0,
    z = 0;
  function project(X: number, Y: number, Z: number) {
    const l = Z * ay - X * sy;
    z = l * ax + Y * sx;
    const a = focal / (focal - z);
    x = (X * ay + Z * sy) * a;
    y = (Y * ax - l * sx) * a;
  }
  function stroke(opacity: number, width = 1) {
    c.lineWidth = max(0.62 / scale, 0.0024) * width * (0.86 + surface * 0.044);
    c.globalAlpha = min(1, opacity * (0.74 + shutter * 0.055));
    c.strokeStyle = hue;
    c.stroke();
  }
  function bead(size: number, col: string) {
    c.beginPath();
    c.arc(x, y, size, 0, tau);
    c.fillStyle = col;
    c.fill();
  }
  function trace(n: number, fn: (s: number) => void) {
    c.beginPath();
    for (let i = 0; i <= n; i++) {
      fn(i / n);
      c.lineTo(x, y);
    }
  }
  const breath = sin(u * 1.45),
    petals = 5 + (k % 6);
  for (let j = 0; j < count; j++) {
    const a = j / (count - 1),
      v = a * tau,
      beat = 0.5 + 0.5 * cos(v * twist + u);
    if (r === 0) {
      const top = j % 2 === 0;
      trace(steps, (s) => {
        const angle = top ? s * tau : v,
          lat = (top ? a : s) * 1.65;
        const rad =
          sin(lat) * (0.71 + 0.08 * breath + amp * cos(angle * petals + u) * pow(sin(lat), 6));
        project(rad * cos(angle), -0.26 - 0.65 * cos(lat) + 0.07 * breath, rad * sin(angle));
      });
      stroke(0.15 + beat * 0.23);
      if (j % 2 === 1) {
        trace(steps, (s) => {
          const A = v + s * 0.72,
            rad = 0.55 * (1 - 0.65 * s) + 0.087 * sin(s * 9 - u + v);
          project(
            rad * cos(A) + s * 0.21 * sin(7 * s - u),
            -0.21 + s * (1.08 + 0.46 * rand(j + k)),
            rad * sin(A) + 0.06 * cos(17 * s + v - u),
          );
        });
        stroke(0.27 + 0.48 * beat, 1.22);
      }
    } else if (r === 1) {
      trace(steps, (s) => {
        const X = 2 * s - 1,
          V = 2 * a - 1;
        const waveY =
          (0.45 * sin(X * (4 + twist) + u + V * 2) +
            0.25 * cos(X * 6 - V * 5 - u * 1.1) +
            amp * sin(X * 19 + V * 5 + u)) *
          sin(s * PI);
        project(X * 1.14, waveY + V * 0.44, V * 0.73);
      });
      stroke(0.22 + 0.56 * beat, 1.2);
    } else if (r === 2) {
      const point = (s: number, d: number) => {
        const A = s * PI * (3 + twist * 0.5) + t + 0.38 * sin(s * 6 - u),
          R = 0.58 + amp * sin(11 * s + u);
        project(R * d * cos(A), 2.02 * s - 1.01, R * d * sin(A));
      };
      trace(16, (s) => point(a, 2 * s - 1));
      stroke(0.33 + 0.55 * beat, 1.53);
      if (j < 18) {
        trace(steps * 2, (s) => point(s, (j % 2 ? 1 : -1) * (0.89 + j * 0.013)));
        stroke(0.43, 1.4);
      }
    } else if (r === 3) {
      trace(steps, (s) => {
        const V = 2 * s - 1,
          A = v + 0.54 * sin(v * 3 + t),
          R = 0.78 + 0.23 * sin(v * twist + u);
        project(
          R * cos(A) + amp * V * sin(v * 4 + t),
          V * (0.78 + 0.23 * cos(v * 5 + t)) + 0.28 * cos(v * 3 + t),
          R * sin(A) + V * 0.17,
        );
      });
      stroke(0.17 + 0.6 * beat, 1.85);
    } else if (r === 4) {
      const l = j % petals,
        m = floor(j / petals),
        angle = (l * tau) / petals;
      trace(steps, (s) => {
        const rad = sin(s * PI) * (0.84 + 0.22 * sin(u + angle) + 0.013 * m),
          A = angle + 0.68 * s + 0.23 * sin(t) + 0.022 * m;
        project(
          rad * cos(A),
          rad * sin(A),
          0.5 * cos(s * PI) + 0.27 * sin(PI * s * 2 + u) + amp * m,
        );
      });
      stroke(0.28 + 0.39 * beat, 1.29);
    } else if (j < 10 + floor(rows / 3)) {
      const A = j * 0.529 + u * 0.15,
        rad = 0.34 + (j * 0.73) / (9 + rows / 3);
      const orbit = (s: number) => {
        const B = s * tau + u / (0.68 + j * 0.17),
          radius = rad * (1 + amp * cos(2 * B + A));
        project(radius * cos(B), radius * sin(B) * sin(A), radius * sin(B) * cos(A));
      };
      trace(steps, orbit);
      stroke(0.54 + 0.35 * beat, 1.11);
      orbit(rand(j + k));
      c.globalAlpha = 0.95;
      bead(0.012 + 0.024 * rand(j + 0.9), g.high);
      glow(x, y, 0.11, cool, 0.4);
    }
  }
  for (let i = 0; i < (tiny ? 35 : 175) + dust; i++) {
    const a = rand(i + 0.46),
      b = rand(i + 4.62),
      v = a * tau + t * (0.21 + b * 0.16),
      R = 0.9 + 0.42 * b;
    let X = R * cos(v),
      Y = R * sin(v),
      Z = 0.32 * sin(v * 4 + u);
    switch (swarm) {
      case 1:
        X *= b;
        Y *= b;
        Z = 1 - 2 * a;
        break;
      case 2:
        Y *= 0.22;
        Z = sin(v);
        break;
      case 3:
        Y = frac(a + t * 0.19) * 2.4 - 1.2;
        X = 2 * b - 1;
        break;
      case 4:
        Y = cos(v * 6) * 0.28 - 0.7;
        Z = sin(v);
        break;
      case 5:
        X = 2.6 * frac(a + t * 0.1) - 1.3;
        Y = 0.36 * sin(X * 5 + t) + b * 0.27;
        break;
      case 6:
        X *= sin(b * PI);
        Z = cos(b * PI);
        Y *= sin(b * PI);
        break;
      case 7:
        X *= 1.1;
        Y *= 0.7;
        Z = b * 2 - 1;
        break;
      case 8:
        Y = 2 * frac(a - t * 0.13) - 1;
        X *= 0.5 - Y * 0.5;
        Z = sin(v);
        break;
      case 9:
        Y = cos(v) * 0.28;
        Z = sin(v) * R;
        break;
    }
    project(X, Y, Z);
    c.globalAlpha = 0.27 + 0.59 * b;
    bead((0.002 + 0.004 * a) * (1 + z * 0.36), i % 3 ? cool : g.high);
  }
  c.restore();
}
