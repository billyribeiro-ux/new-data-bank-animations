import { decode } from "./motion";
import { inks } from "./catalog";
export type Frame = {
  id: string;
  time: number;
  tilt: number;
  seed: number;
  chapter: number;
  height?: number;
  zoom?: number;
  rate?: number;
};
const { sin, cos, PI, max, min, floor, abs } = Math,
  tau = 2 * PI;
const frac = (x: number) => x - floor(x),
  rand = (i: number) => frac(sin(23.795 * i + 4.21) * 74651);
const hsl = (h: number, s: number, l: number) => "hsl(" + h + " " + s + "% " + l + "%)";
export function paint(c: CanvasRenderingContext2D, f: Frame) {
  const [
    r,
    k,
    ink,
    pitch,
    sky,
    haze,
    grain,
    sun,
    flight,
    phase,
    rig,
    effect,
    lens,
    roll,
    speed,
    bloom,
  ] = decode(f.id);
  const { width: w, height: h } = c.canvas,
    m = min(w, h),
    tone = inks[ink],
    variant = f.seed;
  const model = k * 71 + variant * 631 + f.chapter * 31 + 1,
    seed = (i: number) => rand(model + i);
  const t =
    f.time * (0.6 + speed * 0.077) * (f.rate ?? 1) +
    phase * 0.349 +
    f.chapter * 0.163 +
    variant * 0.47;
  const u = t * (0.47 + 0.018 * (flight % 12)) + flight * 0.062;
  const height = (f.height ?? 1) * (0.86 + 0.052 * (k % 6)),
    hue = 195 + sky * 6.7;
  const path = rig + 1,
    dx =
      0.048 * sin(t * 0.34 + rig) + 0.055 * sin(u * (1 + floor(flight / 12) * 0.11)) + f.tilt * 0.1;
  const dy = 0.034 * cos(0.52 * t + rig * 0.69) + 0.034 * sin(u + rig * 0.8);
  const x = w * (0.61 + 0.16 * cos((sun * tau) / 54) + 0.025 * sin(t * 0.5) + dx),
    y = h * (0.37 - 0.139 * sin((sun * tau) / 54) + 0.005 * (pitch - 10) + dy);
  const horizon = h * (0.59 + 0.006 * (pitch - 10) + dy);
  function line(x: number, y: number, a: number, b: number, col: string, size: number) {
    c.strokeStyle = col;
    c.lineWidth = size;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(a, b);
    c.stroke();
  }
  function orb(x: number, y: number, r: number, col: string | CanvasGradient) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fill();
  }
  function glow(x: number, y: number, r: number, col: string) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, col.slice(0, 7) + "00");
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function fade(y0: number, y1: number, ...colors: string[]) {
    const g = c.createLinearGradient(0, y0, 0, y1);
    colors.forEach((a, i) => g.addColorStop(i / (colors.length - 1), a));
    return g;
  }
  const dark = "#070c18",
    pale = tone.high,
    hot = tone.glow;
  c.save();
  c.fillStyle = dark;
  c.fillRect(0, 0, w, h);
  c.translate(w * 0.5, h * 0.5);
  const zoom =
    (f.zoom ?? 1) * (1.047 + 0.008 * lens + 0.012 * sin(u + path) + 0.011 * cos(t * path * 0.21));
  c.scale(zoom, zoom);
  c.rotate(((roll - 7.5) * 0.003 + 0.009 * sin(t * 0.35 + rig)) * min(1, (m / max(w, h)) * 1.7));
  c.translate(-w * 0.5, -h * 0.5);
  c.fillStyle = fade(-h * 0.06, horizon, dark, hsl(hue, 44, 13 + sky * 0.6), tone.base, hot);
  c.fillRect(-0.15 * w, -0.2 * h, 1.3 * w, 1.4 * h);
  for (let i = 0; i < 110 + grain * 4; i++) {
    c.globalAlpha = 0.2 + 0.49 * seed(i + 3) + 0.19 * sin(i + t);
    orb(
      w * frac(seed(i) + dx * 0.1),
      horizon * seed(i * 3 + 2),
      m * (0.0005 + 0.001 * seed(i + 5)),
      pale,
    );
  }
  c.globalAlpha = 1;
  glow(x, y, m * (0.41 + bloom * 0.018), hot + "98");
  glow(x, y, m * (0.23 + bloom * 0.008), pale + "ab");
  const solar = m * (0.055 + 0.0042 * (k % 7) + 0.0018 * bloom);
  orb(x, y, solar, fade(y - solar, y + solar * 1.4, "#fffef1", pale, hot));
  for (let i = 0; i < 10; i++) {
    const v = (i + 1) / 11;
    c.fillStyle = tone.base + "75";
    c.fillRect(x - solar * 1.05, y + solar * v, solar * 2.1, solar * 0.045 * v);
  }
  for (let i = 0; i < 7; i++) {
    const cloudX = w * (frac(seed(i + 1) + 0.018 * t + 0.22 * dx) * 1.5 - 0.25),
      cloudY = horizon * (0.49 + 0.49 * seed(i + 55));
    c.save();
    c.translate(cloudX, cloudY);
    c.scale(1, 0.04 + seed(i + 21) * 0.09);
    glow(0, 0, w * 0.45, pale + "32");
    c.restore();
  }
  const ridge = (j: number, rough: number) => {
    const base = horizon + h * (j - 1) * 0.066,
      offset = t * (0.065 + j * 0.034) + dx * (2 + j);
    const top = (a: number) => {
      const q = a * 7 + offset;
      return (
        base -
        h *
          height *
          rough *
          (0.73 +
            0.29 * sin(q + k) +
            0.18 * sin(q * 2.7 + model) +
            0.087 * cos(q * 7.2 + variant) +
            0.042 * sin(q * 16 + model) +
            0.023 * cos(q * 53.1))
      );
    };
    c.beginPath();
    c.moveTo(-0.1 * w, h * 1.1);
    for (let i = -20; i <= 220; i++) c.lineTo((i * w) / 200, top(i / 200));
    c.lineTo(w * 1.1, h * 1.1);
    c.closePath();
    c.fillStyle = fade(
      base - h * 0.36,
      base + h * 0.13,
      j === 0 ? tone.base : hsl(hue, 40, 18 - j * 2.9),
      hsl(hue, 35, 6 + j),
      dark,
    );
    c.fill();
    if (r === 2) {
      for (let i = -8; i < 112; i++) {
        const a = i / 100,
          b = top(a),
          d = top(a + 0.011);
        c.fillStyle = d > b ? pale + "35" : hot + "29";
        c.beginPath();
        c.moveTo(a * w, b);
        c.lineTo((a + 0.011) * w, d);
        c.lineTo((a - 0.02 - 0.05 * seed(i)) * w, b + h * (0.025 + 0.11 * seed(i + 4)));
        c.fill();
      }
    }
    return top;
  };
  if (r !== 5) ridge(0, r === 2 ? 0.23 : 0.089);
  if (r === 0) {
    ridge(1, 0.12);
    const road = (v: number) => w * (0.53 + dx + 0.125 * sin(v * 5 + 0.12 * t + k) * (1 - v));
    const spread = (v: number) => w * (0.006 + 0.39 * v * height);
    c.fillStyle = dark;
    c.fillRect(-w * 0.1, horizon, w * 1.2, h);
    for (let j = 1; j <= 100; j++) {
      const v = j / 100,
        cy = horizon + (h - horizon) * v,
        a = road(v),
        b = spread(v);
      c.fillStyle = hsl(hue, 22, 8 + 6 * v);
      c.fillRect(a - b, cy - h * 0.005, b * 2, h * 0.006);
      for (const sign of [-1, 1])
        line(
          a + sign * b,
          cy,
          road(v - 0.01) + sign * spread(v - 0.01),
          cy - (h - horizon) * 0.01,
          sign < 0 ? hot : pale,
          1 + m * v * 0.003,
        );
    }
    for (let i = 0; i < 19; i++) {
      const q = frac(i / 19 + t * 0.16),
        v = q * q,
        a = road(v),
        b = spread(v),
        cy = horizon + (h - horizon) * v;
      line(a, cy, road(v + 0.08 * v), cy + 0.08 * v * (h - horizon), pale, 0.5 + m * v * 0.006);
      for (const side of [-1, 1]) {
        const px = a + b * side * 1.28,
          py = cy - h * q * 0.24;
        line(px, cy, px, py, "#151622", 1 + q * 3);
        line(px, py, px - side * b * 0.23, py, pale, 0.5 + q * 2);
        glow(px, py, m * 0.054 * q + 0.1, hot + "c0");
      }
    }
  } else if (r === 1) {
    c.fillStyle = fade(horizon, h, tone.base, hsl(hue, 54, 13), dark);
    c.fillRect(-w * 0.12, horizon, 1.3 * w, h);
    for (let i = 0; i < 97; i++) {
      const q = frac(i / 97 + t * 0.031),
        v = q * q,
        cy = horizon + (h - horizon) * v;
      const a = (0.002 + 0.015 * v) * h * height;
      for (let j = 0; j < 6; j++) {
        const px = frac(seed(7 * i + j) + 0.018 * t) * w,
          py = cy + a * sin((19 * px) / w + i + t);
        line(
          px,
          py,
          px + w * (0.012 + 0.06 * v),
          py - a * 0.12,
          pale + (j === 0 ? "4c" : "20"),
          0.55 + v * m * 0.002,
        );
      }
      const px = x + sin(i * 59 + t) * (0.01 + 0.138 * v) * w;
      line(
        px,
        cy,
        px + seed(i) * (0.01 + 0.083 * v) * w,
        cy,
        i % 4 ? pale + "9f" : hot,
        0.65 + v * 1.6,
      );
    }
    const bx = w * (0.35 + 0.08 * sin(t * 0.45 + model)),
      by = horizon + 0.068 * h + 0.008 * h * sin(t * 3);
    c.fillStyle = dark;
    c.beginPath();
    c.moveTo(bx - m * 0.07, by);
    c.lineTo(bx + m * 0.07, by);
    c.lineTo(bx + m * 0.04, by + m * 0.021);
    c.lineTo(bx - m * 0.05, by + m * 0.021);
    c.fill();
    for (const s of [-1, 1]) {
      c.fillStyle = s === 1 ? pale : hot;
      c.beginPath();
      c.moveTo(bx, by - m * 0.15 * height);
      c.lineTo(bx + s * m * 0.056, by - m * 0.007);
      c.lineTo(bx + s * m * 0.005, by - m * 0.007);
      c.fill();
    }
  } else if (r === 2) {
    for (let j = 1; j < 5; j++) ridge(j, 0.205 + 0.026 * sin(k + j));
    for (let j = 0; j < 7; j++) {
      const a = frac(t * 0.029 + j * 0.021 + k * 0.21) * w,
        b = h * (0.3 + abs(j - 3) * 0.011),
        d = m * 0.01;
      for (const s of [-1, 1])
        line(a, b, a + s * d, b - d * (0.4 + 0.4 * sin(5 * t + j)), dark, 1.5);
    }
  } else if (r === 3) {
    for (let layer = 0; layer < 4; layer++) {
      const base = horizon + layer * 0.14 * h;
      for (let i = 0; i < 38; i++) {
        const a = (frac(i / 38 + t * (0.006 + 0.008 * layer) + dx * 0.2 * layer) * 1.35 - 0.17) * w;
        const size = h * (0.14 + layer * 0.043) * (0.6 + seed(i + layer * 31)) * height;
        const col = hsl(hue, 34, 16 - layer * 4);
        line(a, base, a, base - size, col, size * 0.021);
        c.fillStyle = col;
        for (let n = 1; n <= 7; n++) {
          let v = n / 8,
            b = base - size * (1 - v),
            d = v * size * 0.23;
          c.beginPath();
          c.moveTo(a, b - size * 0.17);
          c.lineTo(a + d, b);
          c.lineTo(a - d, b + size * 0.04);
          c.fill();
        }
      }
      c.fillStyle = fade(base - h * 0.09, base, dark + "00", layer === 3 ? dark : tone.base);
      c.fillRect(-0.2 * w, base - h * 0.09, 1.4 * w, h * 0.19);
    }
  } else if (r === 4) {
    for (let l = 0; l < 4; l++) {
      const count = 14 + l * 3,
        bw = (w * 1.25) / count;
      for (let i = 0; i < count; i++) {
        const a = w * (1.25 * frac(i / count + t * (0.006 + 0.007 * l) + dx * 0.18 * l) - 0.125),
          b = horizon + h * (0.121 * l - 0.37 * seed(i + 31 * l) * height);
        c.fillStyle = hsl(hue, 46, 14 - l * 3);
        c.fillRect(a, b, bw + 1, h);
        c.fillStyle = hot + "2e";
        c.fillRect(a, b, bw * 0.17, h);
        line(a + bw * 0.45, b, a + bw * 0.45, b - h * 0.05, dark, 1);
        orb(a + bw * 0.45, b - h * 0.05, 1.6, hot);
        for (let j = 0; j < 21; j++) {
          const v = seed(i * 19 + j + l * 31);
          if (v > 0.59) continue;
          c.fillStyle = v < 0.2 ? hot + "98" : pale + "78";
          c.fillRect(a + bw * (0.23 + v), b + (j + 1) * h * 0.021, bw * 0.12, h * 0.005);
        }
      }
    }
  } else {
    c.fillStyle = fade(horizon - 0.18 * h, horizon + 0.1 * h, tone.base + "00", dark);
    c.fillRect(-w * 0.1, horizon - 0.18 * h, 1.2 * w, h);
    const radius = m * (0.18 + 0.022 * (k % 5)),
      cx = w * (0.59 + dx),
      cy = h * (0.5 + dy);
    c.save();
    c.translate(cx, cy);
    c.rotate(((k % 9) - 4) * 0.14 + sin(0.3 * t) * 0.2);
    for (const front of [false, true]) {
      if (front) orb(0, 0, radius, gForPlanet());
      for (let i = 0; i < 19; i++) {
        const a = radius * (1.32 + i * 0.041),
          b = a * 0.18 * height;
        c.beginPath();
        c.ellipse(0, 0, a, b, 0, front ? 0 : PI, front ? PI : tau);
        c.strokeStyle = i % 5 === 0 ? pale + "98" : hot + "66";
        c.lineWidth = radius * 0.011;
        c.stroke();
        const q = t * (0.43 + 0.02 * i) + i * 23.7;
        if (sin(q) > 0 === front)
          orb(a * cos(q), b * sin(q), radius * (0.012 + 0.021 * seed(i)), pale);
      }
    }
    function gForPlanet() {
      const a = c.createRadialGradient(-radius * 0.5, -radius * 0.7, 0.04 * radius, 0, 0, radius);
      a.addColorStop(0, pale);
      a.addColorStop(0.27, hot);
      a.addColorStop(0.72, tone.base);
      a.addColorStop(1, dark);
      return a;
    }
    c.restore();
  }
  c.fillStyle = fade(0, h, tone.base + "00", pale + "12", dark + "03");
  c.globalAlpha = 0.15 + haze * 0.04;
  c.fillRect(-w * 0.1, -h * 0.1, 1.2 * w, 1.2 * h);
  c.globalAlpha = 1;
  for (let i = 0; i < 32 + grain * 2; i++) {
    const a = w * frac(seed(i + 100) + t * (0.01 + 0.024 * seed(i)) + 0.1 * dx),
      b = h * frac(seed(i + 221) + t * (effect === 1 ? 0.44 : 0.047) * (0.47 + seed(i + 90))),
      z = m * (0.001 + 0.003 * seed(i + 199));
    if (effect === 0) glow(a, b, z * 4, pale + "9d");
    if (effect === 1) line(a, b, a - 6, b + 22, pale + "69", 1);
    if (effect === 2) orb(a + sin(t + i) * 8, b, z, pale + "da");
    if (effect === 3) line(a, h - b, a + z, h - b - z, hot, 1.8);
    if (effect === 4) line(a, b * 0.5, a + m * 0.037, b * 0.5 - m * 0.025, pale + "63", 0.8);
    if (effect === 5 && i < 13) line(x, y, a, h * 1.14, pale + "0a", z * 21);
    if (effect === 6) orb(a, b, z * 7, pale + "16");
    if (effect === 7) line(a, b, a + z * 19, b + z * sin(i + t), pale + "40", 0.9);
    if (effect === 8) {
      const q = i / (32 + grain * 2);
      line(q * w, 0, q * w, h * (0.23 + 0.14 * sin(q * 8 + t)), hot + "37", w / (31 + grain * 2));
    }
    if (effect === 9) orb(a, b, z * 0.54, hot + "b8");
  }
  c.restore();
  c.fillStyle = fade(0, h, "#02040a6a", "#04091604", "#05070efa");
  c.fillRect(0, 0, w, h);
}
