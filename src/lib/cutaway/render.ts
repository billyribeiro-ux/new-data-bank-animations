import type { Frame } from "../afterlight/render";
import { decode } from "./motion";
import { inks } from "./catalog";
export type { Frame };
const { sin, cos, PI, floor, min, max } = Math;
const rand = (i: number) => {
  const v = sin(i * 78.13 + 34.8) * 43528.9;
  return v - floor(v);
};
type P = [number, number, number];
const clay = [
  "#fff1c9",
  "#ac4532",
  "#df913b",
  "#80b4bc",
  "#ffd046",
  "#ff7656",
  "#405674",
  "#90cead",
  "#e7cca0",
  "#3978bf",
];
const landscapes = ["#ffd39c", "#a9c88a", "#c5bba3", "#d4c8ae", "#a5b7b6", "#b5cb78"];
export function paint(c: CanvasRenderingContext2D, f: Frame) {
  const [
    r,
    k,
    ink,
    rise,
    paper,
    grain,
    detail,
    sun,
    flow,
    phase,
    lens,
    wall,
    grid,
    shade,
    camera,
    fabric,
    street,
    weather,
    distance,
    roll,
    speed,
    bloom,
  ] = decode(f.id);
  const { width: w, height: h } = c.canvas,
    tall = h > w,
    tiny = w < 260,
    S = min(w, h);
  const t = f.time * (0.54 + speed * 0.078) + 0.22 * f.chapter + 0.071 * f.seed + phase * 0.35,
    u = t * (0.67 + flow * 0.008) + flow * 0.218;
  const pan = sin(t * 0.39 + camera * 0.62),
    spin = cos(t * 0.42 + camera * 0.44),
    tilt = f.tilt;
  const cx = w * (tall ? 0.5 : 0.69) + S * (0.019 * pan + 0.021 * tilt),
    cy = h * (tall ? 0.411 : 0.575) + S * 0.016 * spin;
  const scale =
    S *
    (tall ? 0.041 : 0.044) *
    (0.925 + 0.008 * distance + 0.022 * cos(t + camera)) *
    (f.zoom ?? 1);
  const A = 0.55 + grid * 0.034 + 0.093 * pan + tilt * 0.145 + roll * 0.007,
    ca = cos(A),
    sa = sin(A);
  const slope = 0.44 + 0.012 * lens + 0.018 * spin;
  const pale = "#fff5d6",
    dark = "#1e3139",
    red = "#ed532f",
    accent = inks[ink].glow,
    wallColor = clay[wall],
    land = landscapes[r],
    glass = "#285368";
  const bg = c.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#fff9e9");
  bg.addColorStop(1, "hsl(" + (25 + paper * 2) + " 52% " + (86 + paper * 0.44) + "%)");
  c.save();
  c.fillStyle = bg;
  c.fillRect(0, 0, w, h);
  c.translate(cx, cy);
  c.scale(scale, scale);
  const pixel = 0.78 / scale;
  function point([x, y, z]: P) {
    return [x * ca - y * sa, (x * sa + y * ca) * slope - z * 0.935];
  }
  function polygon(points: P[], fill: string, edge = 0) {
    c.beginPath();
    for (const v of points) {
      const [X, Y] = point(v);
      c.lineTo(X, Y);
    }
    c.closePath();
    c.fillStyle = fill;
    c.fill();
    if (edge) {
      c.strokeStyle = "#2d1e173b";
      c.lineWidth = edge;
      c.stroke();
    }
  }
  function line(a: P, b: P, col: string, size = 0.035) {
    const [x, y] = point(a),
      [X, Y] = point(b);
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(X, Y);
    c.strokeStyle = col;
    c.lineWidth = max(size, pixel * 0.62);
    c.stroke();
  }
  function plane(x: number, y: number, z: number, X: number, Y: number, col: string) {
    polygon(
      [
        [x, y, z],
        [X, y, z],
        [X, Y, z],
        [x, Y, z],
      ],
      col,
    );
  }
  const lamp = 0.3 + 0.013 * sun,
    DX = 0.23 + 0.28 * cos(lamp * 2.71),
    DY = 0.23 + 0.36 * sin(lamp * 2.71);
  const shadow = "rgba(28,35,49," + (0.13 + 0.019 * shade) + ")";
  const low = "#162b4d" + (40 + sun).toString(16),
    high = "#fffcea" + (23 + bloom * 5).toString(16);
  function box(
    x: number,
    y: number,
    z: number,
    dx: number,
    dy: number,
    dz: number,
    col: string,
    top = col,
  ) {
    const X = x + dx,
      Y = y + dy,
      Z = z + dz;
    const west: P[] = [
        [x, Y, z],
        [X, Y, z],
        [X, Y, Z],
        [x, Y, Z],
      ],
      east: P[] = [
        [X, y, z],
        [X, Y, z],
        [X, Y, Z],
        [X, y, Z],
      ];
    polygon(west, col);
    polygon(west, high);
    polygon(east, col);
    polygon(east, low);
    plane(x, y, Z, X, Y, top);
  }
  function roof(x: number, y: number, z: number, dx: number, dy: number) {
    const L = x - 0.11,
      R = x + dx + 0.11,
      B = y - 0.14,
      F = y + dy + 0.14,
      M = (B + F) / 2,
      H = z + 0.61;
    polygon(
      [
        [L, B, z],
        [R, B, z],
        [R, M, H],
        [L, M, H],
      ],
      red,
    );
    polygon(
      [
        [R, B, z],
        [R, F, z],
        [R, M, H],
      ],
      pale,
    );
    polygon(
      [
        [L, M, H],
        [R, M, H],
        [R, F, z],
        [L, F, z],
      ],
      accent,
    );
    for (let j = 0; j < 6; j++)
      line([L + ((R - L) * j) / 6, M, H], [L + ((R - L) * j) / 6, F, z], "#1e313938", 0.022);
  }
  function pine(x: number, y: number, H: number) {
    const s = 0.06 * sin(t + x + y);
    line([x, y, 0], [x + H * DX, y + H * DY, 0], shadow, 0.31);
    line([x, y, 0], [x, y, H * 0.65], "#684733", 0.13);
    for (let j = 0; j < 3; j++) {
      const a = H * (0.18 + 0.21 * j),
        R = H * (0.25 - 0.034 * j),
        peak: P = [x + s, y, a + 0.4 * H];
      polygon([[x - R, y, a], [x, y + R, a], peak], j === 1 ? "#407d54" : "#28664a");
      polygon([[x, y + R, a], [x + R, y, a], peak], "#184a40");
    }
  }
  c.lineJoin = "round";
  c.globalAlpha = 0.13;
  for (let j = -13; j <= 13; j++) {
    line([j, -11, 0], [j, 10, 0], dark, 0.014);
    line([-11, j, 0], [11, j, 0], dark, 0.014);
  }
  c.globalAlpha = 1;
  plane(-5.9 + DX, -5.9 + DY, -1.14, 6.5 + DX, 6.5 + DY, "#27261e20");
  box(-6, -6, -1.04, 12, 12, 0.73, "#846950");
  box(-6, -6, -0.31, 12, 12, 0.31, land);
  const water = r === 0 || r === 4;
  if (water) {
    box(-6, 1.25, -0.45, 12, 4.75, 0.5, "#278799", "#58c5c3");
    for (let j = 0; j < 39; j++) {
      const x = -5.9 + ((rand(j) * 11 + t * 0.35) % 11),
        y = 1.45 + 4.4 * rand(j + 31);
      line([x, y, 0.06], [x + 0.15 + 0.38 * rand(j + 11), y, 0.06], "#efffed9c", 0.045);
    }
  }
  if (!tiny)
    for (let j = 0; j < 60 + grain * 8; j++) {
      const x = rand(j + 41) * 11.7 - 5.9,
        y = rand(j + 101) * (water ? 7 : 11.75) - 5.88;
      plane(x, y, 0.02, x + 0.07, y + 0.07, "#392b194d");
    }
  const road = r === 2 ? 2.91 : 0.4;
  plane(-6, road - 0.8, 0.04, 6, road + 0.8, r === 2 ? "#665f53" : "#666d6a");
  for (let j = 0; j < 10 + street; j++) {
    const x = -5.92 + (j * 11.9) / (10 + street);
    plane(x, road - 0.04, 0.06, x + 3.9 / (10 + street), road + 0.04, pale);
    if (street % 3) plane(x, road + 0.65, 0.06, x + 0.18, road + 0.78, street % 2 ? pale : accent);
  }
  if (r === 2) {
    for (let i = 0; i < 31; i++)
      plane(-6 + i * 0.39, road - 0.62, 0.08, -5.87 + i * 0.39, road + 0.62, "#392e29");
    for (const y of [road - 0.44, road + 0.44]) line([-6, y, 0.1], [6, y, 0.1], pale, 0.089);
  }
  const items: { d: number; draw: () => void }[] = [];
  function add(x: number, y: number, draw: () => void) {
    items.push({ d: x * sa + y * ca, draw });
  }
  const height = 0.74 + 0.022 * rise;
  const lift = (0.5 + 0.5 * sin(u)) * (0.17 + fabric * 0.037) + (f.chapter % 9 === 4 ? 0.68 : 0);
  function house(x: number, y: number, dx: number, dy: number, h: number, kind: number) {
    const z = height * h;
    add(x + dx, y + dy, () => {
      plane(x + z * DX, y + z * DY, 0.04, x + dx + z * DX, y + dy + z * DY, shadow);
      box(x, y, 0, dx, dy, z, wallColor, pale);
      const floors = max(1, floor(z / 0.83));
      for (let j = 0; j < floors; j++) {
        const a = ((j + 0.32) * z) / floors;
        for (let m = 0; m < 3; m++) {
          const X = x + dx * (0.07 + m * 0.305);
          polygon(
            [
              [X, y + dy, a],
              [X + dx * 0.24, y + dy, a],
              [X + dx * 0.24, y + dy, a + 0.27],
              [X, y + dy, a + 0.27],
            ],
            (m + j + k) % 6 === 0 ? "#ffda7d" : glass,
          );
        }
        line([x + dx, y + 0.18, a], [x + dx, y + dy - 0.18, a], dark, 0.18);
      }
      box(x - 0.09, y - 0.09, z, dx + 0.18, dy + 0.18, 0.12, dark, accent);
      if (kind === 0) roof(x, y, z + 0.14 + lift, dx, dy);
      else {
        box(x + 0.2, y + 0.15, z + 0.15 + lift, dx * 0.61, dy * 0.63, 0.44, accent, pale);
        line(
          [x + 0.33, y + 0.33, z + 0.4 + lift],
          [x + 0.33, y + 0.33, z + 1.26 + lift],
          dark,
          0.055,
        );
      }
    });
  }
  function turbine(x: number, y: number, j: number) {
    const H = (4.2 + 0.09 * (k % 5) + j * 0.11) * height;
    add(x, y, () => {
      line([x, y, 0], [x + DX * H, y + DY * H, 0], shadow, 0.23);
      box(x - 0.12, y - 0.12, 0, 0.24, 0.24, H, pale);
      box(x - 0.18, y - 0.46, H - 0.1, 0.38, 0.74, 0.38, accent);
      for (let l = 0; l < 3; l++) {
        const a = t * (0.9 + j * 0.029) + j + (l * 2 * PI) / 3,
          X = cos(a) * 2.02,
          Z = sin(a) * 2.02;
        polygon(
          [
            [x, y + 0.34, H],
            [x + 0.35 * X - 0.068 * Z, y + 0.34, H + 0.35 * Z + 0.068 * X],
            [x + X, y + 0.34, H + Z],
            [x + 0.36 * X + 0.063 * Z, y + 0.34, H + 0.36 * Z - 0.063 * X],
          ],
          pale,
          0.018,
        );
        line([x + X * 0.84, y + 0.34, H + Z * 0.84], [x + X, y + 0.34, H + Z], red, 0.105);
      }
    });
  }
  const offset = (k % 6) * 0.093;
  for (let j = 0; j < (r === 1 ? 19 : 6); j++) {
    const x = -5.43 + 10.83 * rand(j + k * 31),
      y = -5.47 + 4.07 * rand(j + f.seed * 14);
    if (r === 1 || j < 4) add(x, y, () => pine(x, y, 1.45 + rand(41 + j) * 1.94));
  }
  switch (r) {
    case 0:
      for (let j = 0; j < 3; j++)
        house(-5.3 + j * 3.7, -4.1 + offset * (j % 2), 2.83, 2.98, 1.23 + ((j + k) % 3) * 0.47, 0);
      break;
    case 1:
      house(-3.5, -3, 2.34, 2.15, 1.83, 0);
      house(1, -3.6, 2.75, 2.82, 2.27, 0);
      house(-2.1, 2.08, 2.38, 2.54, 1.56, 0);
      break;
    case 2:
      house(-5.2, -3.73, 5.3, 3.25, 2.66, 0);
      house(0.55, -4.28, 2.38, 3.39, 3.33, 1);
      box(-5.89, 1.34, 0.01, 11.78, 0.72, 0.27, pale);
      break;
    case 3:
      for (let j = 0; j < 6; j++)
        house(
          -5.22 + (j % 3) * 3.55,
          j < 3 ? -4.15 : 1.83,
          2.44,
          2.53,
          1.65 + (j < 3 ? 4.22 : 1.72) * rand(j + 31 * k),
          1,
        );
      break;
    case 4: {
      house(-5.38, -4.42, 3.65, 3.64, 1.92, 1);
      for (let j = 0; j < 6; j++)
        box(
          0.05 + 2.58 * (j % 2),
          -4.9 + floor(j / 2) * 1.37,
          0.02,
          2.33,
          1.15,
          0.87,
          clay[(j + k) % 10],
        );
      add(2.7, 0.3, () => {
        const H = 5.22 * height;
        box(1.17, -1.33, 0, 0.47, 0.47, H, red);
        const a = 0.87 + sin(u * 0.59) * 0.72,
          X = 1.4 + cos(a) * 3.84,
          Y = -1.1 + sin(a) * 3.84;
        line([1.4, -1.1, H], [X, Y, H], red, 0.31);
        line([X, Y, H], [X, Y, 2 + sin(t) * 0.6], dark, 0.067);
        box(X - 0.62, Y - 0.4, 1.3 + sin(t) * 0.6, 1.24, 0.8, 0.72, accent);
      });
      break;
    }
    case 5:
      house(-4.65, 1.99, 2.71, 2.28, 1.45, 0);
      turbine(-3.6, -3.1, 1);
      turbine(1.65, -3.62, 3);
      turbine(3.54, 2.72, 0);
  }
  const car = -5.38 + 3.44 * sin(0.49 * u);
  if (r === 2) {
    for (let j = 0; j < 3; j++) {
      const x = car * 0.65 + j * 2.36;
      add(x + 2.1, road + 0.63, () => {
        box(x, road - 0.55, 0.16, 2.26, 1.1, 1.19, accent, pale);
        line([x + 0.12, road + 0.55, 0.91], [x + 2.11, road + 0.55, 0.91], dark, 0.27);
      });
    }
  } else {
    const x = 4.93 * sin(u * 0.54);
    add(x + 0.8, road + 0.28, () => {
      box(x - 0.65, road - 0.31, 0.12, 1.31, 0.62, 0.36, accent);
      box(x - 0.31, road - 0.26, 0.48, 0.67, 0.52, 0.26, glass, pale);
    });
  }
  if (water) {
    const x = 4.4 * cos(u * 0.36);
    add(x, 4.31, () => {
      box(x - 1.02, 3.4, 0.09, 2.04, 0.84, 0.31, dark, pale);
      box(x - 0.43, 3.57, 0.42, 0.77, 0.57, 0.47, accent, pale);
    });
  }
  for (const item of items.sort((a, b) => a.d - b.d)) item.draw();
  for (let i = 0; i < detail + 12; i++) {
    const x = -5.9 + (i * 11.66) / (detail + 12);
    line([x, 6, -0.75], [x, 6, -0.48], pale, 0.046);
  }
  c.fillStyle = accent;
  c.fillRect(-6.3, 7.36, 1.15 + grain * 0.084, 0.096);
  c.fillStyle = dark;
  c.fillRect(-6.3, 7.62, 1.4 + fabric * 0.13, 0.07);
  for (let i = 0; i < 23 + weather * 4; i++) {
    const v = rand(i + 34) * 16 - 8,
      y = ((rand(i + 0.48) * 18 + t * (0.45 + weather * 0.22)) % 18) - 10;
    c.fillStyle = weather % 2 ? "#1942736c" : "#fffefaeb";
    c.fillRect(
      v + 0.26 * sin(y + t + weather),
      y,
      0.035 + 0.015 * (weather % 4),
      0.069 + 0.021 * weather,
    );
  }
  c.restore();
}
