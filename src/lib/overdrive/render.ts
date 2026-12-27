import { decode } from "./motion";
import { inks } from "./catalog";
import type { Frame } from "../afterlight/render";
export type { Frame };
const { sin, cos, atan, PI, min, floor } = Math;
const rand = (k: number) => {
  const x = sin(k * 64.983 + 13.48) * 9912.92;
  return x - floor(x);
};
const stripes = [
  "#dcff26",
  "#ff5124",
  "#ffedbb",
  "#ff9488",
  "#608bff",
  "#42edfd",
  "#ba96ff",
  "#ff3463",
  "#9aff63",
  "#e8fdff",
];
const base = ["#111324", "#052333", "#161c42", "#122325", "#0c2849", "#140f2d"];
type Fill = string | CanvasGradient;
export function paint(c: CanvasRenderingContext2D, f: Frame) {
  const [
    r,
    k,
    ink,
    width,
    surface,
    grain,
    detail,
    beacon,
    velocity,
    start,
    lens,
    stripe,
    bank,
    shade,
    camera,
    finish,
    gate,
    weather,
    course,
    trail,
    distance,
    roll,
    speed,
    bloom,
  ] = decode(f.id);
  const { width: w, height: h } = c.canvas,
    tall = h > w,
    S = min(w, h),
    small = S < 200;
  const t = f.time * (0.71 + speed * 0.042) + start * 0.292 + f.seed * 0.043 + f.chapter * 0.16;
  const z = t * (0.5 + velocity * 0.009) + velocity * 0.061;
  const angle =
    (r === 5 ? -0.6 : 0.53) +
    0.039 * (bank - 6) +
    0.016 * (roll - 8) +
    0.092 * sin(t * 0.54 + camera * 0.53) +
    0.32 * f.tilt;
  const close = [1, 0.83, 1.24, 0.78, 1.42, 1.08][f.chapter % 6];
  const scale =
    S * (tall ? 0.00112 : 0.001) * (f.zoom ?? 1) * (0.87 + distance * 0.012 + lens * 0.009) * close;
  const x0 =
      w * (tall ? 0.5 : 0.694) + S * (0.045 * sin(t * 0.57 + camera * 0.45) + 0.025 * f.tilt),
    y0 = h * (tall ? 0.362 : 0.483) + S * 0.041 * cos(t * 0.77 + camera * 0.36);
  const paint = inks[ink],
    bright = stripes[stripe],
    light = paint.high,
    body = paint.glow,
    dark = "#060916",
    edge = stripes[(stripe + 5 + r) % 10];
  const box = (x: number, y: number, a: number, b: number, col: Fill) => {
    c.fillStyle = col;
    c.fillRect(x, y, a, b);
  };
  const poly = (col: Fill, ...pts: number[]) => {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(pts[0], pts[1]);
    for (let j = 2; j < pts.length; j += 2) c.lineTo(pts[j], pts[j + 1]);
    c.closePath();
    c.fill();
  };
  const oval = (x: number, y: number, a: number, b: number, col: Fill) => {
    c.fillStyle = col;
    c.beginPath();
    c.ellipse(x, y, a, b, 0, 0, PI * 2);
    c.fill();
  };
  const glow = (x: number, y: number, a: number, col: string) => {
    const g = c.createRadialGradient(x, y, 0, x, y, a);
    g.addColorStop(0, col);
    g.addColorStop(1, col.slice(0, 7) + "00");
    box(x - a, y - a, 2 * a, 2 * a, g);
  };
  c.save();
  box(0, 0, w, h, base[r]);
  box(0, 0, w, h, "hsla(" + (surface * 18 + 189) + ",70%,34%,.32)");
  glow(x0, y0, S * 0.87, body + "77");
  c.translate(x0, y0);
  c.rotate(angle);
  c.scale(scale, scale);
  const d = 100 + width * 3.65,
    phase = z * 0.93 + course * 0.81;
  const bend = (y: number) =>
    (50 + course * 7) * sin(y * (0.0025 + course * 0.00012) - phase) +
    31 * cos(y * 0.0054 - z * 1.64 + k * 0.28);
  const center = bend(0);
  const X = (y: number) => bend(y) - center;
  const heading = (y: number) => -atan((X(y + 2) - X(y - 2)) * 0.25);
  function lane(x: number, a: number, col: Fill, from = -2400, to = 2400) {
    c.strokeStyle = col;
    c.lineWidth = a;
    c.beginPath();
    c.moveTo(X(from) + x, from);
    const count = small ? 32 : 112;
    for (let j = 1; j <= count; j++) {
      const y = from + ((to - from) * j) / count;
      c.lineTo(X(y) + x, y);
    }
    c.stroke();
  }
  const offset = z * 246;
  const far = small ? 24 : 120;
  for (let j = 0; j < far; j++) {
    const side = j % 2 ? 1 : -1;
    const x = side * (d + 20 + rand(j + grain * 223) * 870),
      y = ((rand(j + surface) * 2200 + offset * (1 + (j % 3) * 0.14)) % 2200) - 1100;
    const color = j % 6 === 0 ? bright + "96" : "#ffffff30";
    if (r === 5) {
      oval(x, y, 1 + (j % 3), 1 + (j % 3), color);
      if (j % 9 === 0) box(x - 10, y, 20, 1, color);
    } else if (r === 1 || r === 2 || r === 4) {
      oval(x, y, 1 + rand(j) * 6, 10 + rand(j * 2) * 52, color);
    } else {
      box(x, y, rand(j) * 56 + 6, rand(j + 3) * 171 + 5, j % 3 === 1 ? "#070b1f65" : "#ffffff0c");
      box(x, y, 2, 37 + (j % 45), color);
    }
  }
  if (r === 5) {
    glow(323, -170, 340, edge + "57");
    oval(323, -170, 194, 194, edge);
    oval(329, -176, 193, 193, paint.base);
    glow(255, -64, 143, body + "95");
  }
  if (r === 2)
    for (let j = 0; j < 15; j++)
      glow(
        260 + sin(j * 5) * 180,
        ((j * 849 + offset * 0.49) % 1630) - 820,
        135 + rand(j) * 180,
        "#d3e3ff38",
      );
  const road = ["#151722", "#087487", "#333d78", "#252734", "#b9def7", "#191646"][r];
  lane(0, d * 2 + 86, bright + "26");
  lane(0, d * 2 + 32, dark + "99");
  lane(0, d * 2, road);
  lane(0, d * 2, paint.base + (r === 4 ? "19" : "42"));
  lane(0, d * 1.22, "#000011" + (12 + shade * 5).toString(16).padStart(2, "0"));
  for (const s of [-1, 1]) {
    lane(s * (d - 3), 5, bright);
    lane(s * (d + 28), 1.4, light + "86");
    lane(s * d * 0.73, 3, edge + "60");
    if (r === 3) {
      lane(s * 41, 12, dark);
      lane(s * 41, 5, "#d9fffa");
    }
  }
  const space = 64 + gate * 3;
  for (let j = -18; j <= 18; j++) {
    const y = j * space + (offset % space);
    c.save();
    c.translate(X(y), y);
    c.rotate(heading(y));
    if (r === 3) box(-63, 0, 126, 10, "#ffffff35");
    for (const s of [-1, 1]) {
      const x = s * d;
      if (r === 1) {
        oval(x, 0, 9, 11, dark);
        oval(x - 1, -3, 6, 7, bright);
      } else if (r === 0) box(x - 8, 0, 16, space * 0.5, j % 2 ? light : bright);
      else box(x - 4, 0, 8, 22 + gate * 2, bright);
      box(s * (d + 40), 0, s * (6 + gate * 1.65), 2, light + "ad");
    }
    c.restore();
  }
  const beaconY = sin(z + beacon * 0.116) * 371;
  glow(X(beaconY) + d, beaconY, 93 + bloom * 6, bright + "ad");
  const sparks = small ? 22 : 80 + grain * 5;
  for (let j = 0; j < sparks; j++) {
    const y = (((rand(j + 100) + z * 0.27) * 1400) % 1400) - 700;
    const x = X(y) + (rand(j + grain * 199 + weather * 17) - 0.5) * d * 4.4;
    box(x, y, 1 + (j % 3), 3 + weather * 4 + rand(j) * 21, j % 2 ? bright + "8e" : light + "66");
  }
  const tail = c.createLinearGradient(0, 40, 0, 920);
  tail.addColorStop(0, light);
  tail.addColorStop(0.23, bright + "cc");
  tail.addColorStop(1, body + "00");
  c.save();
  c.globalCompositeOperation = "lighter";
  for (let j = 0; j <= trail + 3; j++) {
    const side = j % 2 ? 1 : -1;
    const x = side * (18 + rand(j + k + trail * 66) * 69);
    c.globalAlpha = j < 2 ? 0.66 : 0.26;
    lane(x, j < 2 ? 14 + trail : 2 + rand(j) * 7, tail, 70 + rand(j) * 65, 990);
  }
  c.restore();
  for (let j = 0; j < (small ? 22 : detail + 65); j++) {
    const v = (rand(j + 88) + z * 0.71) % 1,
      y = v * 760 + 85;
    const x = X(y) + (j % 2 ? 1 : -1) * (32 + rand(j + 5) * 33 + v * (r === 1 ? 173 : trail * 6));
    c.globalAlpha = (1 - v) * 0.75;
    box(x, y, 1 + rand(j) * 4, 3 + v * (5 + detail * 0.76), r === 1 || r === 4 ? "#ffffff" : light);
  }
  c.globalAlpha = 1;
  const metal = c.createLinearGradient(-75, 0, 75, 0);
  metal.addColorStop(0, paint.base);
  metal.addColorStop(0.31, body);
  metal.addColorStop(0.42 + finish * 0.024, light);
  metal.addColorStop(0.65, body);
  metal.addColorStop(1, paint.base);
  const glass = c.createLinearGradient(-22, -90, 20, 52);
  glass.addColorStop(0, bright);
  glass.addColorStop(0.26, "#14264a");
  glass.addColorStop(0.49, dark);
  glass.addColorStop(0.72, "#415675");
  glass.addColorStop(1, dark);
  function vehicle(y: number, coach = false) {
    c.save();
    c.translate(X(y), y);
    c.rotate(heading(y));
    const size = 0.91 + (k % 6) * 0.037;
    c.scale(size, size);
    oval(12, 9, 84, 166, "#03051162");
    for (const s of [-1, 1]) {
      c.save();
      c.scale(s, 1);
      if (r === 0) {
        for (const yy of [-85, 88]) {
          box(30, yy - 6, 44, 12, "#242630");
          box(55, yy - 31, 34, 62, dark);
          box(56, yy - 22, 3, 44, "#716b81");
          box(82, yy - 28, 2, 56, "#505260");
          box(58, yy - 31, 28, 2, light);
        }
        poly(metal, 0, -141, 87, -128, 85, -108, 0, -107);
        poly(metal, 0, -115, 11, -113, 22, -53, 53, -21, 55, 33, 31, 62, 24, 123, 0, 126);
        box(0, 106, 80, 27, body);
        box(0, 107, 79, 4, light);
        box(73, 100, 7, 43, bright);
        poly(dark, 30, -28, 48, -15, 44, 17, 25, 9);
      } else if (r === 1) {
        poly(metal, 0, -86, 39, -72, 55, -172, 77, -47, 76, 131, 43, 147, 31, 105, 0, 96);
        poly(bright, 49, -92, 60, -56, 60, 123, 43, 116);
        box(41, 130, 24, 33, dark);
        box(35, -18, 3, 104, dark);
      } else if (r === 2 || r === 5) {
        const span = r === 2 ? 182 : 126;
        poly(
          metal,
          0,
          -183,
          19,
          -114,
          29,
          -38,
          span,
          61,
          span,
          94,
          38,
          61,
          32,
          113,
          85,
          145,
          84,
          165,
          0,
          137,
        );
        poly(bright, 26, -27, span, 69, span, 83, 25, 4);
        poly(paint.base, 19, 18, 42, 56, 27, 140, 15, 132);
        box(8, 126, 26, 26, dark);
        glow(20, 158, 47, bright + "9f");
        poly(light, 10, 152, 31, 152, 22, 183 + 14 * sin(t * 7));
      } else if (r === 3) {
        poly(metal, 0, coach ? -100 : -148, 28, coach ? -99 : -132, 49, -80, 49, 98, 0, 98);
        box(40, -75, 8, 167, bright);
        box(34, -64, 5, 145, dark);
        for (let j = -3; j < 5; j++) box(32, j * 16, 8, 10, light);
        if (!coach) glow(19, -131, 40, light);
      } else {
        poly(metal, 0, -164, 28, -149, 41, -97, 44, 123, 0, 153);
        box(46, -118, 8, 231, dark);
        box(49, -114, 3, 220, light);
        box(34, -67, 5, 172, bright);
      }
      c.restore();
    }
    if (r === 4) {
      for (let j = 0; j < 4; j++) {
        oval(0, -71 + j * 47, 27, 32, dark);
        oval(0, -71 + j * 47, 20, 22, j % 2 ? body : bright);
        oval(0, -79 + j * 47, 17, 11, glass);
      }
    } else if (r === 3 && coach) {
      box(-23, -80, 46, 160, paint.base);
      for (let i = -5; i < 6; i++) box(-18, i * 13, 36, 5, body);
    } else {
      oval(0, r === 3 ? -83 : -29, 22, r === 3 ? 24 : 45, glass);
      oval(-9, r === 3 ? -91 : -45, 3, 12, light + "b8");
      box(-3, 23, 6, 61, bright);
    }
    if (!coach && r !== 4) {
      c.fillStyle = dark;
      c.font = "italic bold 27px sans-serif";
      c.textAlign = "center";
      c.fillText(String(k + 1).padStart(2, "0"), 0, 78);
    }
    c.restore();
  }
  if (r === 3) for (let j = 4; j >= 1; j--) vehicle(j * 208 * (0.91 + (k % 6) * 0.037), true);
  vehicle(0);
  c.restore();
  const dim = tall
    ? c.createLinearGradient(0, h * 0.45, 0, h * 0.8)
    : c.createLinearGradient(w * 0.25, 0, w * 0.61, 0);
  dim.addColorStop(0, tall ? "#07091200" : "#070912ee");
  dim.addColorStop(1, tall ? "#070912f8" : "#07091200");
  box(0, 0, w, h, dim);
}
