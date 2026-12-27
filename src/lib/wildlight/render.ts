import type { Frame } from "../afterlight/render";
import { inks } from "./catalog";
import { decode } from "./motion";
export type { Frame };
const { PI, sin, cos, floor, min, max, abs, exp: _exp } = Math;
const rand = (n: number) => {
  const v = sin(n * 217.37 + 13.9) * 7917.66;
  return v - floor(v);
};
const mix = (a: string, b: string, p: number) => {
  const v = (s: string, i: number) => parseInt(s.slice(i, i + 2), 16);
  return (
    "#" +
    [1, 3, 5]
      .map((i) =>
        Math.round(v(a, i) * (1 - p) + v(b, i) * p)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
};
const palettes = [
  ["#223667", "#fd8f79", "#ffde90", "#171932"],
  ["#125769", "#40b2a4", "#ffdb90", "#062335"],
  ["#892741", "#fa663b", "#ffce8a", "#391833"],
  ["#124645", "#759783", "#fadb9d", "#031e25"],
  ["#211434", "#ae3136", "#fb7833", "#150d22"],
  ["#040c28", "#1c425b", "#5acacb", "#071535"],
];
export function paint(c: CanvasRenderingContext2D, f: Frame) {
  const [
    r,
    k,
    ink,
    peak,
    sky,
    texture,
    strata,
    azimuth,
    wind,
    hour,
    lens,
    sun,
    slope,
    depth,
    drift,
    haze,
    clouds,
    spray,
    edge,
    glow,
    flight,
    weather,
    beacon,
    orbit,
    distance,
    roll,
    speed,
    bloom,
  ] = decode(f.id);
  const { width: W, height: H } = c.canvas;
  const tiny = W < 320,
    w = (1000 * W) / H,
    S = min(w, 1000),
    tall = W < H;
  const [upper, middle, light, shadow] = palettes[r],
    pig = inks[ink];
  const top = mix(upper, pig.base, 0.22 + sky * 0.015),
    mid = mix(middle, pig.glow, 0.13 + sky * 0.014),
    rim = mix(light, pig.high, 0.12 + haze * 0.035),
    dark = mix(shadow, pig.base, 0.16);
  const seed = 1 + f.seed * 13 + k * 43 + texture * 7;
  const t = f.time * (0.54 + speed * 0.055) + hour * 0.33 + f.chapter * 0.18;
  const tx = sin(t * 0.15 + drift * 0.54) * (0.055 + 0.003 * wind) + f.tilt * 0.18;
  const zoom = (0.94 + lens * 0.012 + distance * 0.006) * (f.zoom ?? 1);
  const x0 =
    w * ((tall ? 0.54 : 0.7) + 0.125 * sin(azimuth * 0.115) + 0.04 * tx + 0.009 * (beacon - 6));
  const y0 =
    (tall ? 249 : 316) +
    59 * cos(azimuth * 0.29 + t * 0.12) +
    32 * sin(f.chapter * 0.6) +
    4 * orbit;
  const R = (0.081 + sun * 0.008) * S;
  const grad = (a: number, b: number, ...stops: string[]) => {
    const g = c.createLinearGradient(0, a, 0, b);
    stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
    return g;
  };
  const disc = (x: number, y: number, n: number, color: string | CanvasGradient) => {
    c.beginPath();
    c.arc(x, y, n, 0, 2 * PI);
    c.fillStyle = color;
    c.fill();
  };
  const path = (pts: number[], colour: string | CanvasGradient, stroke = 0) => {
    c.beginPath();
    c.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    if (stroke) {
      c.lineWidth = stroke;
      c.strokeStyle = colour;
      c.stroke();
    } else {
      c.fillStyle = colour;
      c.fill();
    }
  };
  c.save();
  c.scale(H / 1000, H / 1000);
  c.fillStyle = grad(0, 600, top, mid, rim);
  c.fillRect(0, 0, w, 1000);
  c.translate(w * 0.5, 500);
  c.rotate((roll - 7) * 0.003);
  c.scale(zoom, zoom);
  c.translate(-w * 0.5, -500);
  const a = R * (2.6 + glow * 0.11 + bloom * 0.055);
  const aura = c.createRadialGradient(x0, y0, R * 0.6, x0, y0, a);
  aura.addColorStop(0, rim + "e3");
  aura.addColorStop(0.47, rim + "41");
  aura.addColorStop(1, rim + "00");
  disc(x0, y0, a, aura);
  if (r === 5 || r === 4) {
    for (let i = 0; i < (tiny ? 35 : 195); i++) {
      c.globalAlpha = 0.52 + 0.37 * sin(i + t);
      disc(rand(i + seed) * w, rand(i * 33) * 480, rand(i + 31) * 2.1, rim);
    }
    c.globalAlpha = 1;
  }
  if (r === 5) {
    c.globalCompositeOperation = "lighter";
    const g = grad(-140, 370, "#6595ff00", "#5effcf2a", "#4fffffaf");
    for (let x = -50; x < w + 50; x += tiny ? 12 : 3) {
      const y =
        180 +
        84 * sin(x * 0.009 + 1.5 * sin(x * 0.014 + t * 0.39) + t * 0.2) +
        60 * cos(x * 0.005 + t * 0.3);
      c.globalAlpha = 0.35 + rand(x) * 0.45;
      path([x, y, x + 96, -250, x + 105, -250, x + 5, y], g);
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
  }

  disc(x0, y0, R, grad(y0 - R, y0 + R, "#fffeeb", rim));
  if (r === 5) disc(x0 + R * 0.31, y0 - R * 0.19, R * 0.93, top);
  c.strokeStyle = "#fffae590";
  c.lineWidth = 1.4;
  const bearing = orbit * 0.41 + t * 0.092;
  c.beginPath();
  c.arc(x0, y0, R * (1.2 + orbit * 0.047), bearing, bearing + PI * 1.49);
  c.stroke();
  for (let i = 0; i <= beacon; i++) {
    const v = -2.7 + i * 0.12 + sin(t * 0.08) * 0.3;
    disc(x0 + R * 1.85 * cos(v), y0 + R * 1.85 * sin(v), i === beacon ? 4.8 : 1.9, "#fff8dd");
  }
  for (let j = 0; j < clouds + 7; j++) {
    const x =
      ((rand(j + seed) * w * 1.6 + clouds * 15 + t * (1 + wind * 0.058) * (1 + (j % 4))) %
        (w * 1.6)) -
      w * 0.3;
    const y = 110 + rand(81 + j) * 320 + weather * 2;
    const l = S * (0.04 + rand(513 + j) * 0.19);
    path(
      [x - l, y, x - l * 0.13, y - 3 - (j % 7), x + l, y, x - l * 0.21, y + 3],
      j % 3 ? "#fff2cc42" : top + "47",
    );
  }
  // Opposing wings flex around a moving centre rather than scaling one silhouette.
  for (let j = 0; j <= flight + 2; j++) {
    const x = x0 + S * (0.22 * sin(t * 0.17 + flight * 0.13) + 0.033 * j - 0.19),
      y = y0 - R * 1.35 + S * (0.053 * cos(t * 0.39 + j * 0.41) + 0.05 * rand(k + j));
    const radius = S * (0.006 + 0.006 * rand(seed + j)),
      dy = radius * sin(t * 4.8 + j) * 0.59;
    c.beginPath();
    c.moveTo(x - radius, y - dy);
    c.quadraticCurveTo(x - radius * 0.3, y - dy - 2, x, y + 3);
    c.quadraticCurveTo(x + radius * 0.3, y - dy - 2, x + radius, y - dy);
    c.strokeStyle = r === 5 ? rim : dark;
    c.lineWidth = S * 0.002;
    c.stroke();
  }
  const water = r === 1 || r === 5;
  const layers = water ? 4 : 7;
  const horizon = tall ? 445 : 508;
  const factor = 1 + strata * 0.022;
  const step = max(tiny ? 13 : 4, w / (tiny ? 100 : 420));
  for (let l = 0; l < layers; l++) {
    const z = (l + 1) / layers;
    const off = seed * 0.91 + l * 13 + tx * 2.7 * z;
    const X = (x: number) => x / S + tx * z * 0.84;
    const rock = (x: number) => {
      const u = X(x);
      let y =
        horizon -
        67 +
        peak * 0.81 +
        texture * 0.48 +
        l * (water ? 33 : 71) +
        depth * 5 +
        sin(u * (2 + slope * 0.055) + off) * 58;
      const ridge =
        sin(u * 6.4 + off) +
        0.32 * sin(u * 14 + off) +
        0.15 * cos(u * 31 - off) +
        0.045 * sin(u * 130);
      if (r === 2)
        return (
          y + sin(u * 3.7 + off * 1.6) * 76 * factor + edge * 0.7 + abs(sin(u * 1.52 - off)) * 59
        );
      if (r === 4 && l === 2)
        return 589 - min(252, max(0, 354 - abs(x - x0 - tx * 62) * 0.72)) + ridge * 9;
      y += ridge * (water ? 23 : 34) * factor;
      if (r === 0 || r === 5)
        y -= max(0, 1 - abs(u - ((peak * 0.097 + l * 0.71) % 2)) * (1.8 + edge * 0.13)) * 116;
      if (r === 1) y += 65 * cos(u * 5 + off);
      return y + (rand(floor(x / step) + seed + l) - 0.5) * (texture + edge + 2) * 0.42;
    };
    const pts: number[] = [];
    const col = mix(mix(rim, mid, 0.46), dark, min(1, z * (0.88 + depth * 0.011)));
    const xStart = -w * 0.56,
      xEnd = w * 1.56;
    for (let x = xStart; x <= xEnd + step; x += step)
      pts.push(x, rock(x) + sin(peak * 0.22 + l) * 20);
    if (r === 3 || (l === 6 && r === 0)) {
      const count = tiny ? 52 : 176;
      for (let i = 0; i < count; i++) {
        const x = w * (((i + rand(i) * 0.7) / count) * 1.5 - 0.25 + tx * z * 0.18);
        const y = rock(x) + sin(peak * 0.22 + l) * 20 + 14;
        const size = (31 + rand(seed + i) * 94) * (z + 0.18),
          ww = size * 0.2;
        path(
          [
            x - ww,
            y,
            x - ww * 0.41,
            y - size * 0.38,
            x - ww * 0.8,
            y - size * 0.3,
            x - ww * 0.3,
            y - size * 0.7,
            x - ww * 0.48,
            y - size * 0.61,
            x + 2 * sin(t + i),
            y - size,
            x + ww * 0.73,
            y - size * 0.41,
            x + ww * 0.46,
            y - size * 0.47,
            x + ww,
            y,
          ],
          col,
        );
      }
    }
    path(
      [...pts, xEnd + step, 1600, xStart, 1600],
      grad(380 + l * 65, 650 + l * 68, col, mix(col, rim, 0.2)),
    );
    if (r === 0 || r === 2 || r === 5) {
      const width = r === 2 ? 5 : 2;
      path(pts, rim + "60", width);
      if (r === 0)
        for (let i = 2; i < pts.length - 18; i += 2) {
          if (rand(i + l) < 0.66 || pts[i + 1] > pts[i - 1] || pts[i + 1] > pts[i + 3]) continue;
          const x = pts[i],
            y = pts[i + 1];
          path([x, y, x + 21, y + 42, x + 14, y + 35, x + 17, y + 74, x - 13, y + 21], rim + "2d");
        }
    }
    if (r === 4 && l === 2) {
      for (let s = -1; s <= 1; s++) {
        const lava: number[] = [];
        for (let j = 0; j < 22; j++)
          lava.push(x0 + tx * 62 + s * j * 11 + sin(j * 2.4) * 9, 342 + j * 13);
        path(lava, "#ff5624", 6);
        path(lava, "#ffc47b", 2);
      }
    }
  }
  if (water) {
    c.fillStyle = grad(610, 1130, mix(mid, top, 0.46), dark);
    c.fillRect(-w, 610, 3 * w, 1000);
    for (let i = 0; i < (tiny ? 110 : 760); i++) {
      const y = rand(i * 3.1),
        yy = 610 + y * y * 510;
      const x =
        (i % 3 === 0
          ? x0 + (rand(i) * 2 - 1) * (38 + 205 * y)
          : rand(i + seed) * w * 1.6 - w * 0.3) +
        sin(t * 1.8 + i) * 18;
      const size = 2 + rand(i + 23) * (6 + 52 * y);
      c.fillStyle = i % 3 === 0 ? rim + "b0" : i % 2 ? top + "88" : "#fffeef4a";
      c.fillRect(x, yy, size, 1 + 3 * y);
    }
  }
  for (let i = 0; i < 12 + spray * 6 + weather * 3; i++) {
    const x = rand(i + 300) * w + sin(t * 0.62 + i) * 24;
    const y =
      r === 4
        ? 397 - ((t * 31 + rand(i + seed) * 395) % 426)
        : (rand(i + seed) * 1100 + t * (5 + weather * 2)) % 1100;
    disc(
      r === 4 ? x0 + (x / w - 0.5) * 285 : x,
      y,
      0.8 + rand(i) * 2.6,
      r === 4 ? "#ffbc55" : "#fff6db9a",
    );
  }
  c.restore();
}
