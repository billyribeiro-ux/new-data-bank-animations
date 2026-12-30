import { brush } from "./brush";
import { cast } from "./cast";
import { colors, works, hash, type Site } from "./catalog";
import type { Settings } from "./view";
const { sin, cos, PI } = Math;
export function paint(
  c: CanvasRenderingContext2D,
  s: Site,
  k: number,
  o: Settings,
  t: number,
  look: number,
  px: number,
  py: number,
) {
  const { world: w, motif: j } = works[k];
  const { width, height } = c.canvas;
  const z = height / 900,
    x0 = width / 2 + look * Math.min(330 * z, width * 0.19);
  const mobile = width / height < 1;
  const seed = hash(k * 551 + s.topic + 14),
    b = brush(c, seed);
  const { r, rect, oval, line, poly, gradient, at } = b;
  const p = colors[o.color],
    { sky: a, haze: h, sun: l, ink: d } = p;
  const dark = [5, 9, 11, 13, 14].includes(w);
  c.setTransform(z, 0, 0, z, x0, 0);
  const half = Math.max(x0, width - x0) / z + 180;
  const u = t * 0.27 + (seed % 10);
  const [x, y, q] = [
    [0, 0, sin(u)],
    [sin(u), 0, 0],
    [0, cos(u), sin(u)],
    [cos(u) * 0.2, sin(u), 0],
    [sin(u), sin(u) * 0.3, 0.5],
    [sin(u * 0.6), cos(u * 0.3), 0.4],
    [sin(u), cos(u), cos(u)],
    [sin(3 * u) * 0.27, sin(4 * u) * 0.3, sin(u * 0.8)],
    [0.2, sin(u * 0.42), -cos(u * 0.42)],
    [sin(u * 0.5) * 0.25, 0, sin(u * 0.5) * 1.3],
  ][o.camera];
  const dx = x * 74 + px * 72,
    dy = y * 39 + py * 44;
  rect(-half, 0, half * 2, 901, gradient(0, 870, ...(dark ? [d, d, a, h] : [a, a, h, l])));
  const sx = sin(k * 3.2) * 92 + dx * 0.14,
    sy = (mobile ? 302 : 394) + dy * 0.2;
  if (dark) {
    for (let i = 0; i < 290; i++) {
      const x = (r() - 0.5) * 2 * half,
        y = r() * 740;
      oval(x, y, 1.6 + r(), 1.2, l + (sin(t + i) > 0.6 ? "fa" : "77"));
    }
  }
  const radius = (mobile ? 172 : 265) + 18 * cos(k);
  const glow = c.createRadialGradient(sx, sy, 1, sx, sy, radius * 1.72);
  glow.addColorStop(0, l + "da");
  glow.addColorStop(0.62, h + "77");
  glow.addColorStop(1, h + "00");
  rect(-half, 0, half * 2, 901, glow);
  if (w !== 9) {
    oval(sx, sy, radius, radius, gradient(sy - radius, sy + radius, l, l, h));
    if (w === 5 || w === 13) oval(sx + 61 + 18 * sin(u), sy - 38, radius * 0.95, radius * 0.95, d);
    for (let i = 0; i < 34; i++)
      rect(sx - r() * 333, sy + r() * radius, 200 + r() * 370, 0.6 + r() * 4, a + "55");
  }
  function ridge(y: number, m: number, ink: string, freq: number, drift: number, sharp = 1) {
    const pts = [-half, 1000];
    for (let i = -half - 140; i < half + 164; i += 8) {
      const x = i * freq;
      pts.push(
        i + drift,
        y +
          m *
            (0.6 * sin(x + 0.2 * w) +
              0.29 * sin(x * 2.18 + 5) +
              0.14 * cos(x * 4.1) +
              0.056 * sin(x * 11) +
              sharp * r() * 0.11),
      );
    }
    poly(ink, ...pts, half, 1000);
  }
  function water(y: number) {
    rect(-half, y, half * 2, 1000, gradient(y, 890, h, a, d));
    for (let i = 0; i < 530; i++) {
      const z = r(),
        x = (r() * 2 - 1) * half + sin(t + 40 * z) * 12;
      rect(
        x,
        y + z * (925 - y) + 4 * sin(t * 0.9 + x * 0.01 + z * 50),
        r() * 110 + 4,
        z * 4 + 1,
        Math.abs(x) < (60 + z * 210) * r() ? l : r() > 0.4 ? d + "65" : l + "4c",
      );
    }
  }
  function skyline(neon = false) {
    for (let m = 0; m < 3; m++) {
      const color = [d + "55", d + "90", d][m];
      for (let x = -half - 130; x < half + 100;) {
        const width = 21 + r() * 98,
          y = 190 + m * 136 + r() * 317 + 146 * cos(0.006 * x),
          a = x + dx * (m + 1) * 0.25;
        rect(a, y, width, 900, color);
        rect(a + width * 0.15, y - 17, width * 0.65, 18, color);
        line(color, 2, a + width * 0.41, y, a + width * 0.41, y - r() * 102);
        if (neon) rect(a, y, 3, 900, p.sky);
        for (let j = 0; j < 15; j++) {
          const yy = y + r() * 300;
          rect(
            a + 4,
            yy,
            r() * width * 0.56 + 3,
            neon ? 5 : 2.3,
            cos(j + x + t * 0.54) > 0.2 ? l + "a9" : h + "45",
          );
        }
        x += width + 6;
      }
    }
  }
  function trees(base: number) {
    for (let i = 0; i < 123; i++) {
      const x = (r() * 2 - 1) * half + dx,
        hh = (0.45 + r()) * (150 + 250 * Math.min(1, Math.abs(x) * 0.002)),
        y = base - hh;
      const color = i % 3 ? d : d + "85";
      line(color, 4, x, y, x, 970);
      for (let j = 0; j < 8; j++) {
        const v = y + j * 0.104 * hh,
          tip = x + sin(t + j * 0.3 + x) * 3;
        poly(
          color,
          tip,
          v,
          x + hh * (0.054 + j * 0.013),
          v + hh * 0.28,
          x,
          v + hh * 0.21,
          x - hh * (0.056 + j * 0.013),
          v + hh * 0.28,
        );
      }
    }
  }
  function clouds(count: number, fluffy = false) {
    for (let i = 0; i < count; i++) {
      const f = r(),
        v = ((r() * 2 * half + t * (3 + f * 8)) % (2 * half)) - half,
        y = 96 + f * 620;
      if (fluffy) {
        for (let j = 0; j < 8; j++)
          oval(v + r() * 126, y + r() * 53, 68 + r() * 126, 20 + r() * 57, l + "44");
      } else {
        oval(v, y, 96 + r() * 246, 1 + r() * 9, l + "57");
        rect(v - 230, y + 13, 340, 2, l + "52");
      }
    }
  }
  switch (w) {
    case 0:
    case 10:
      clouds(20);
      for (let j = 0; j < 5; j++)
        ridge(
          458 + j * 81,
          129 - j * 12,
          [d + "36", d + "58", d + "77", d + "ac", d][j],
          0.0064 + j * 0.00082,
          (dx * (j + 1)) / 5 + 100 * sin(j),
          1,
        );
      if (w === 10) {
        water(665);
        trees(1090);
      }
      break;
    case 1:
      clouds(19);
      ridge(588, 84, d + "86", 0.007, dx * 0.4);
      water(581);
      break;
    case 2:
    case 13:
      skyline(w === 13);
      if (w === 13) {
        water(720);
        for (let i = 0; i < 12; i++) line(l + "55", 2, -half, 810, half, 901 + i * 6);
      }
      break;
    case 3:
      ridge(431, 90, d + "59", 0.005, dx * 0.4);
      trees(804);
      clouds(10);
      trees(1060);
      break;
    case 4:
    case 11:
      for (let i = 0; i < 6; i++) {
        ridge(
          469 + i * 70,
          109 - i * 6,
          [a + "cc", d + "47", h, d + "cb", a, d][i],
          0.0043 + i * 0.00038,
          dx * (i + 1) * 0.16,
          w === 4 ? 0 : 3,
        );
      }
      if (w === 11)
        for (let i = 0; i < 12; i++)
          line(
            h + "99",
            1 + r() * 3,
            -half,
            811 + r() * 80,
            -r() * 240,
            769 + r() * 98,
            half,
            760 + r() * 120,
          );
      break;
    case 5:
      for (let i = 0; i < 16; i++) {
        const x = sin(t * 0.13 + i * 74) * half,
          y = r() * 900;
        oval(x, y, 8 + i * 2, 8 + i * 2, d);
        oval(x - 5, y - 5, 5 + i * 1.8, 6 + i * 1.8, gradient(y - 40, y + 26, h, d, d));
      }
      ridge(794, 86, d, 0.004, dx, 2);
      break;
    case 6:
      water(593);
      for (let n = 0; n < 28; n++) {
        const x = (r() * 2 - 1) * half,
          y = 620 + r() * 306,
          q = 1 + ((t * 26 + n * 178) % 86);
        c.beginPath();
        c.ellipse(x, y, q, q * 0.22, 0, 0, PI * 2);
        c.lineWidth = 1.8;
        c.strokeStyle = l + "9b";
        c.stroke();
      }
      for (let i = 0; i < 54; i++) {
        const x = (r() * 2 - 1) * half;
        line(d + "a8", 4, x, -50, x - 74, cos(x) * 89 + 158);
        oval(x - 64, 130, 38, 11, d, 0.9);
      }
      break;
    case 7:
      for (let i = 0; i < 29; i++) {
        const x = (r() * 2 - 1) * half + dx * 0.63,
          y = 175 + r() * 415;
        poly(l, x - 115, 710, x, y, x + 192, 710);
        poly(d + "9b", x + 20, 710, x, y, x + 192, 710);
      }
      water(627);
      break;
    case 8:
      for (let i = -7; i < 8; i++) {
        const x = i * 580 + dx;
        line(d, 38, x - 286, 900, x - 286, 370);
        c.beginPath();
        c.arc(x, 370, 286, PI, PI * 2);
        c.lineWidth = 42;
        c.strokeStyle = d;
        c.stroke();
        rect(x - 323, 370, 76, 31, d);
        rect(x - 320, 408, 70, 6, d);
      }
      for (let i = 0; i < 24; i++) rect(-half, 713 + i * 10, half * 2, i * 0.2 + 1, d + "8a");
      break;
    case 9:
      for (let i = 0; i < 10; i++) {
        const x = sin(i + t * 0.12) * half;
        poly(l + "17", x, -1, x + 68, -1, x - 104, 900, x - 423, 900);
      }
      for (let i = 0; i < 140; i++) {
        const x = (r() * 2 - 1) * half;
        oval(x, 900 - ((r() * 900 + t * 16) % 900), 4, 5, l + "6e");
      }
      ridge(800, 142, d, 0.006, dx);
      break;
    case 12:
      clouds(39, true);
      break;
    case 14:
      for (let i = 0; i < 4; i++) {
        for (let j = -half; j < half; j += 6) {
          const y = 188 + 77 * i + 99 * sin(j * 0.006 + i * 0.6 + t * 0.25);
          rect(j, y - 239, 6, 240, gradient(y - 240, y, l + "00", h + "55", l + "73"));
        }
      }
      ridge(614, 90, d, 0.006, dx);
      water(653);
      break;
  }
  for (let i = 0; i < 12; i++) {
    const x = half - ((t * 26 + i * 76 + half * 0.65) % (2 * half)),
      y = 196 + 54 * sin(i * 8) + i * 4 + 8 * sin(t + i),
      v = 9 * sin(t * 2 + i * 0.31);
    line(d + "b7", 2, x - 13, y - v, x, y, x + 12, y - v);
  }
  const bob = [3, 5, 6].includes(j) ? 0 : sin(t * 0.83 + j) * 13;
  const scale = Math.min(1.15, (width / height) * (look ? 0.79 : 1.12)) * (1 + q * 0.067) * o.zoom;
  at(
    dx * 0.48,
    (mobile ? 310 : 416) + dy * 0.4 + bob,
    j === 0 ? -0.125 + sin(t * 0.41) * 0.026 : j === 1 ? 0.043 * sin(t) : 0,
    scale,
    () => cast(b, j, w, t, p),
  );
  if ([0, 3, 10, 11, 12].includes(w)) ridge(882, 62, d, 0.009, dx * 1.15);
  for (let i = 0; i < 100; i++) {
    const f = 0.4 + r(),
      q = i * 352.14,
      x = ((r() * 2 * half + t * f * 31) % (2 * half)) - half + sin(q + t) * 14,
      y = 900 - ((r() * 900 + t * f * 44) % 900);
    switch (o.air) {
      case 0:
        oval(x, y, 1.6 * f, 3 * f, l + "c3", 0.76);
        break;
      case 1: {
        const v = ((900 - y) * 7) % 900;
        line(l + "77", 1.5, x, v, x - 15, v + 40);
        break;
      }
      case 2:
        oval(x + 22 * sin(t + q), 900 - y, f * 4, f * 4, "#fff9e5ca");
        break;
      case 3:
        rect(x, y, 60 * f, 1.4, l + "97");
        break;
      case 4:
        oval(x, 900 - y, f * 9, f * 3.8, d + "9a", sin(t + q));
        break;
      case 5:
        if (i < 8) line(l + "88", 1.6, (x * 3) % half, 900 - y, ((x * 3) % half) - 92, 943 - y);
        break;
      case 6:
        oval(x, y, (1 + sin(t * 2 + i)) * 3, 3, l);
        break;
      case 7:
        if (i < 25) oval(x, y, 480, 43, l + "15");
        break;
      case 8:
        rect(x, y, 3 * f, 3 * f, d + "90");
        break;
      case 9:
        oval(x + 42 * sin(t + q), 900 - y, 8 * f, f * 4, "#ffdfd4db", t + q);
        break;
    }
  }
}
