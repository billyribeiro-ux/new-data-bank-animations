import { pose } from "./motion";
import { skies } from "./atlas";
export type Frame = { id: number; seed: number; time: number; tilt: number; chapter: number };
const pi = Math.PI,
  tau = 2 * pi,
  { sin, cos, floor } = Math;
const rnd = (x: number) => {
  const a = sin(x * 371.83 + 47.23) * 15304.773;
  return a - floor(a);
};
const mod = (x: number, n: number) => ((x % n) + n) % n;
type C = CanvasRenderingContext2D;
// Geometry lives in a 1600 × 1000 observation window. The two axes crop
// differently on narrow screens so the train stays in the frame.
export function paint(c: C, f: Frame) {
  const { land, line, train, light, cam, weather, traffic, t, x, y, zoom, speed } = pose(
    f.id,
    f.time,
  );
  const { width: w, height: h } = c.canvas,
    seed = f.seed + land * 29;
  const [top, horizon, sun, red] = skies[light].p;
  const night = "#0c1122",
    stone = "#222338",
    paper = "#fff2d5";
  function rect(ink: string, x: number, y: number, w: number, h: number) {
    c.fillStyle = ink;
    c.fillRect(x, y, w, h);
  }
  function disc(ink: string, x: number, y: number, r: number) {
    c.fillStyle = ink;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fill();
  }
  function path(ink: string, points: number[], weight = 0) {
    c.beginPath();
    c.moveTo(points[0], points[1]);
    for (let j = 2; j < points.length; j += 2) c.lineTo(points[j], points[j + 1]);
    if (weight) {
      c.lineWidth = weight;
      c.strokeStyle = ink;
      c.stroke();
    } else {
      c.fillStyle = ink;
      c.fill();
    }
  }
  const scale = Math.max(h / 1000, w / 1600);
  const view = w / scale;
  const mobile = view < 1000;
  const close = f.chapter === 2 || f.chapter === 10;
  c.save();
  c.setTransform(scale, 0, 0, scale, w / 2, h / 2);
  const focus = mobile ? 1010 : 800;
  const mag = zoom * (close ? 1.42 : 1);
  c.scale(mag, mag);
  c.rotate(0.011 * sin(t + cam) + f.tilt * 0.015);
  c.translate(-focus + x * view + f.tilt * 26, -(close ? 628 : 510) + y * 460);
  const sky = c.createLinearGradient(0, 0, 0, 670);
  sky.addColorStop(0, top);
  sky.addColorStop(0.53, horizon + "cf");
  sky.addColorStop(1, sun);
  rect(top, -600, -400, 2900, 2000);
  c.fillStyle = sky;
  c.fillRect(-600, -400, 2900, 1200);
  const sx = (mobile ? 1060 : 1130) + 46 * sin(t * 0.43 + seed),
    sy = 383 + 57 * cos(t + light * 0.4);
  const glow = c.createRadialGradient(sx, sy, 10, sx, sy, 450);
  glow.addColorStop(0, sun + "9c");
  glow.addColorStop(1, horizon + "00");
  c.fillStyle = glow;
  c.fillRect(sx - 451, sy - 451, 902, 902);
  disc(sun, sx, sy, 98 + (land % 4) * 13);
  for (let j = 0; j < 78; j++) {
    const u = rnd(seed + j),
      v = rnd(j * 3.1 + 8);
    disc(paper + "9c", u * 1840 - 80, v * 280, 0.45 + 1.1 * rnd(j) * (0.6 + 0.4 * sin(t * 4 + j)));
  }
  for (let j = 0; j < 34; j++) {
    const x = mod(rnd(j + seed * 19) * 2200 - t * 39, 2200) - 300,
      y = 160 + rnd(j * 5 + seed) * 312;
    path((j % 3 === 0 ? top : sun) + "21", [
      x,
      y,
      x + 38,
      y - 4,
      x + 80,
      y - 4,
      x + 99,
      y - 2,
      x + 119,
      y - 3,
      x + 201,
      y,
    ]);
  }
  // Depth-separated ridges with a distinct profile for each rail district.
  const peaks = [
    0.18, 1, 0.09, 0.14, 0.54, 0.3, 0.2, 0.73, 0.39, 0.64, 0.13, 1, 0.18, 0.64, 0.68, 0.24, 0.56,
    0.42, 0.12, 1, 0.59, 0.12, 1, 0.29,
  ][land];
  for (let d = 0; d < 3; d++) {
    const pts = [-400, 830],
      period = 58 + d * 18;
    for (let j = -7; j <= 39; j++) {
      const k = j + floor(t * (d + 1) * 0.21);
      const a = k * period - t * (d + 1) * 0.21 * period;
      const b =
        520 + d * 49 - peaks * (100 + 87 * cos(k * 0.84 + seed) + 112 * rnd(k + seed * 3 + d));
      pts.push(a, b);
      if ((land === 1 || land === 19) && d === 0 && b < 331)
        path(paper + "99", [a, b, a + 29, b + 65, a + 3, b + 47, a - 14, b + 66, a - 31, b + 41]);
    }
    pts.push(2380, 830);
    path([top + "54", top + "a6", stone][d], pts);
  }
  const water = [0, 3, 7, 9, 12, 16, 18, 19, 20].includes(land);
  const high = [2, 6, 15, 17, 18, 23].includes(land);
  const trees = [1, 7, 8, 13, 16, 19, 21, 22].includes(land);
  function pine(x: number, y: number, h: number, ink: string) {
    rect(ink, x - 1.2, y - h, 2.4, h);
    for (let i = 0; i < 3; i++)
      path(ink, [
        x,
        y - h * (1 - i * 0.18),
        x + h * (0.13 + 0.024 * i),
        y - h * (0.55 - 0.2 * i),
        x - h * (0.13 + 0.024 * i),
        y - h * (0.55 - 0.2 * i),
      ]);
  }
  for (let layer = 0; layer < 2; layer++) {
    const width = layer ? 51 : 35,
      offset = t * (layer ? 71 : 42),
      ink = layer ? stone : top + "c2";
    for (let i = -6; i < 55; i++) {
      const j = i + floor(offset / width),
        r = rnd(j + seed * 100 + layer * 5);
      const xx = j * width - offset,
        base = 546 + layer * 38;
      const ht = 16 + (high ? 186 : 78) * r * r + (land % 4) * 8;
      const roof = base - ht;
      if (trees && r < 0.8) {
        pine(xx, base, ht * 1.31, ink);
        continue;
      }
      if (r < 0.1 || (!high && !trees && r < 0.43)) continue;
      const ww = width * (0.62 + 0.42 * rnd(j + 34));
      rect(ink, xx, roof, ww, ht);
      rect(horizon + "48", xx + ww - 3, roof, 3, ht);
      if ((j + land) % 3 === 0) {
        rect(ink, xx + 6, roof - 10, ww * 0.55, 11);
        rect(ink, xx + ww * 0.44, roof - 36, 2, 30);
        disc(red, xx + ww * 0.44 + 1, roof - 35, 1.8);
      } else if ([5, 8, 12, 15].includes(land))
        path(ink, [xx - 3, roof, xx + ww / 2, roof - ww * 0.5, xx + ww + 3, roof]);
      for (let l = 0; l < Math.min(11, ht / 10 - 1); l++) {
        const a = rnd(j * 17 + l + seed);
        if (a < 0.49) continue;
        rect(a > 0.7 ? sun + "9e" : horizon + "77", xx + 5, roof + l * 10 + 6, ww * 0.32, 2.5);
        if (a > 0.84) rect(sun, xx + ww * 0.59, roof + l * 10 + 6, ww * 0.2, 2.5);
      }
    }
  }
  // Place-specific silhouettes. Their moving details stay attached to the structures.
  for (let j = 0; j < 4; j++) {
    const a = mod(300 + j * 500 - t * 78 + seed * 123, 2000) - 175;
    const b = 477 - 93 * rnd(j + seed),
      ink = stone;
    if ([0, 6, 18].includes(land)) {
      rect(ink, a - 3, b, 7, 590 - b);
      path(ink, [a, b + 30, a + 95, b - 35, a + 81, b - 33, a, b + 13, a - 29, b + 13], 4);
      path(ink, [a + 90, b - 31, a + 90, b + 27 + 7 * sin(t + j)], 1.6);
    } else if ([10, 21].includes(land)) {
      path(ink, [a - 6, 585, a, b, a + 6, 585]);
      for (let k = 0; k < 3; k++) {
        c.save();
        c.translate(a, b);
        c.rotate(t * 1.7 + (k * tau) / 3);
        path(ink, [0, 0, 10, -4, 53, 0, 12, 2]);
        c.restore();
      }
    } else if ([7, 15, 17, 23].includes(land)) {
      rect(ink, a - 9, b, 18, 585 - b);
      disc(ink, a, b, 16);
      rect(ink, a - 1, b - 59, 2, 55);
      disc(sun, a, b - 58, 2);
      path(sun + "30", [a, b - 58, a + 191 * cos(t), b - 76, a + 191 * cos(t), b - 49]);
    }
  }
  rect(stone, -500, 545, 2800, 900);
  if (water) {
    const sea = c.createLinearGradient(0, 550, 0, 860);
    sea.addColorStop(0, horizon);
    sea.addColorStop(1, top);
    c.fillStyle = sea;
    c.fillRect(-500, 550, 2800, 501);
    for (let j = 0; j < 330; j++) {
      const z = rnd(j) * 295,
        xx =
          j % 3 === 0
            ? sx + (rnd(j + 4) - 0.5) * 195
            : mod(j * 223 - t * (100 + z * 0.3), 1900) - 90;
      rect(
        j % 3 === 0 ? sun + "ad" : stone + "59",
        xx + 12 * sin(j + t * 6),
        553 + z,
        10 + rnd(j * 4.3) * 47,
        1.3,
      );
    }
  } else {
    for (let i = 0; i < 25; i++)
      rect(
        i % 3 === 0 ? top : horizon + "25",
        mod(i * 103 - t * 113, 2000) - 150,
        567 + (i % 5) * 11,
        91,
        4,
      );
  }
  // The track is sampled in the same world coordinates as the wheel contact points.
  const run = t * (136 + line * 2.8);
  const rail = (u: number) =>
    685 +
    18 * sin((u + run) / 390 + line * 0.43) +
    ((line % 5) + 1) * 4 * cos((u + run) / (142 + line * 7)) +
    ((line % 4) - 1.5) * (u - 800) * 0.026;
  for (let i = -2; i < 14; i++) {
    const a = i * 168 - mod(run, 168),
      b = rail(a);
    rect(night, a, b + 10, 25, 505);
    path(night, [a, b + 13, a + 162, b + 13, a, b + 135], 6);
    path(night, [a - 56, b + 8, a + 82, b + 8, a + 13, b + 61]);
    if (line % 3 === 0) {
      path(night, [a, b - 116, a, b], 4);
      path(night, [a - 14, b - 114, a + 34, b - 114, a, b - 95], 3);
      const end = rail(a + 168);
      path(night, [a, b - 111, a + 84, (b + end) * 0.5 - 104, a + 168, end - 111], 1.2);
    }
  }
  for (const [dy, weight, ink] of [
    [10, 23, night],
    [0, 3, sun],
    [14, 2, stone],
  ] as const) {
    const a = [];
    for (let u = -310; u < 2020; u += 20) a.push(u, rail(u) + dy);
    path(ink, a, weight);
  }
  const length = 135 + (train % 5) * 17,
    carHeight = 38 + floor(train / 5) * 4 + (train === 2 ? 15 : 0);
  const head = 1150 + 165 * sin(t * speed + traffic * 0.5);
  const body = [paper, red, "#8aa8ad", "#ffc451", stone][train % 5];
  const stripe = body === red ? paper : red;
  for (let i = 0; i < 12; i++) {
    const px = head - i * (length + 5);
    if (px < -300) break;
    const y0 = rail(px - length / 2),
      y1 = rail(px + length / 2);
    c.save();
    c.translate(px, (y0 + y1) / 2 - 6);
    c.rotate(Math.atan2(y1 - y0, length));
    const a = -length / 2,
      b = length / 2,
      H = carHeight;
    rect(night, a - 4, -9, length + 8, 10);
    for (const side of [-1, 1])
      for (let k = 0; k < 2; k++) {
        const u = side * (b - 18 - k * 11);
        disc(night, u, 0, 6);
        disc("#647183", u, 0, 2.5);
      }
    const nose = i === 0 ? [36, 24, 9, 14, 15][train % 5] : 3;
    path(body, [a, -H + 4, a + 5, -H, b - nose, -H, b - 2, -H * 0.38, b, -7, a, -7]);
    rect(stripe, a, -16, length - 3, 5);
    if (!i) {
      path(night, [
        b - nose - 12,
        -H + 4,
        b - nose,
        -H + 4,
        b - 5,
        -H * 0.43,
        b - nose - 12,
        -H * 0.43,
      ]);
      disc(sun, b - 4, -14, 3);
      path(sun + "44", [b - 2, -14, b + 142, -25, b + 153, -4]);
    }
    const pitch = 14 + (train % 4) * 3;
    for (let j = 0; j < 9; j++) {
      const xx = a + 8 + j * pitch;
      if (xx + pitch > b - nose - 12) break;
      if (train === 6 || train === 15) {
        rect(night + "66", xx, -H + 4, 4, H - 23);
        continue;
      }
      const color = rnd(j * 9 + i + seed) > 0.22 ? sun : night;
      rect(night, xx, -H + 5, pitch - 4, H - 24);
      rect(color, xx + 1, -H + 7, pitch - 6, H - 29);
      if (train === 2) rect(night, xx, -H + 21, pitch - 4, 3);
      if (color === sun) {
        disc(stone, xx + pitch * 0.48, -24, 2.5);
        rect(stone, xx + pitch * 0.48 - 3, -22, 6, 3);
      }
    }
    if (train % 3 === 1 && i % 2 === 1)
      path(night, [a + 21, -H, a + 41, -H - 14, a + 18, -H - 24, a + 45, -H - 24], 2.6);
    rect(paper + "8c", a + 6, -H, length - nose - 8, 2);
    c.restore();
  }
  // Foreground wires and signal lamps move faster than the viaduct.
  for (let j = -1; j < 6; j++) {
    const u = j * 507 - mod(t * 302 + 145, 507);
    const rise = 537 + 34 * sin(j + seed);
    rect(night, u - 3, rise, 7, 550);
    rect(night, u - 14, rise + 23, 39, 5);
    path(
      night,
      [u - 15, rise + 24, u + 150, rise + 53, u + 262, rise + 62, u + 498, rise + 19],
      1.6,
    );
    rect(night, u - 10, rise + 56, 21, 47);
    disc(red, u, rise + 67, 6);
    disc(sun, u, rise + 90, 4);
  }
  for (let i = 0; i < 65; i++) {
    const u = mod(i * 45 - t * 386, 2300) - 300;
    pine(u, 1000, 85 + rnd(i + land) * 145, night);
  }
  if (weather !== 0) {
    for (let i = 0; i < [0, 156, 126, 78, 56, 11, 228, 16, 121, 35, 251, 82][weather]; i++) {
      const u = mod(rnd(i + seed) * 2040 - t * (43 + weather * 8), 2040) - 180;
      const v =
        mod(
          rnd(i + 9) * 1130 + t * [0, 610, 82, 21, 37, 169, 387, 9, -79, 12, 845, 109][weather],
          1130,
        ) - 40;
      if (weather === 7) {
        const y = 232 + v * 0.18;
        path(night, [u - 7, y, u, y + 3 * sin(i + t * 10), u + 7, y], 2);
      } else if ([1, 4, 5, 6, 10].includes(weather)) {
        const d = weather === 4 ? 75 : weather === 5 ? 135 : 12;
        path(
          paper + "70",
          [u, v, u + d, v - (weather === 4 ? 2 : weather === 5 ? 55 : 13)],
          weather === 10 ? 2.3 : 0.9,
        );
      } else if (weather === 9) rect("#fff4d413", u, 380 + v * 0.27, 362, 12);
      else
        disc(
          [sun, paper, paper, sun, red, sun, sun, sun, night, sun, paper, "#ffa8c7"][weather],
          u + sin(t + i) * 23,
          v,
          1 + rnd(i) * 2.6,
        );
    }
  }
  c.restore();
}
