import type { Renderer, Sample } from "./catalog.ts";
const { PI, sin, cos, floor } = Math,
  T = 2 * PI;
export function paper(canvas: HTMLCanvasElement): Renderer {
  const c = canvas.getContext("2d", { alpha: false })!;
  const grain = document.createElement("canvas");
  grain.width = grain.height = 180;
  const g = grain.getContext("2d")!,
    dots = g.createImageData(180, 180);
  for (let i = 0; i < dots.data.length; i += 4) {
    const v = sin(i * 73.23);
    dots.data.set(v > 0 ? [255, 240, 204, v * 20] : [15, 9, 22, -v * 22], i);
  }
  g.putImageData(dots, 0, 0);
  const texture = c.createPattern(grain, "repeat")!;
  type Fill = string | CanvasGradient | CanvasPattern;
  function rect(x: number, y: number, w: number, h: number, f: Fill) {
    c.fillStyle = f;
    c.fillRect(x, y, w, h);
  }
  function oval(x: number, y: number, r: number, h: number, f: Fill) {
    c.fillStyle = f;
    c.beginPath();
    c.ellipse(x, y, r, h, 0, 0, T);
    c.fill();
  }
  function poly(f: Fill, ...p: number[]) {
    c.fillStyle = f;
    c.beginPath();
    for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.closePath();
    c.fill();
  }
  function stroke(f: Fill, w: number, ...p: number[]) {
    c.strokeStyle = f;
    c.lineWidth = w;
    c.beginPath();
    for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.stroke();
  }
  function grad(y: number, Y: number, ...colors: string[]) {
    const f = c.createLinearGradient(0, y, 0, Y);
    colors.forEach((color, i) => f.addColorStop(i / (colors.length - 1), color));
    return f;
  }
  function draw(
    w: number,
    h: number,
    { world: k, entry: e, level: L, time: t, position: p, pan, tilt }: Sample,
  ) {
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const seed = e.seed * 57 + k * 13,
      rand = (i: number) => {
        const n = sin(i * 73.11 + seed) * 47368.732;
        return n - floor(n);
      };
    const [cream, light, hot, mid, dark] = e.palette.colors,
      night = [2, 6, 8, 11].includes(k);
    const blue = "#173352",
      black = "#10182a",
      red = "#ed4932";
    const scale = Math.max(w / 1440, h / 900),
      small = w / h < 1.05;
    const cx = small ? 942 : 720;
    c.setTransform(scale, 0, 0, scale, w / 2 - cx * scale, h / 2 - 450 * scale);
    rect(
      -800,
      -700,
      3200,
      2400,
      night ? grad(-50, 730, black, dark, mid, light) : grad(-100, 730, mid, light, cream),
    );
    c.save();
    c.translate(cx, 420);
    const zoom = 1 + 0.09 * sin(p * 1.5) + 0.09 * e.seed;
    c.scale(zoom, zoom);
    c.translate(-cx + pan * 15, -420 + tilt * 11);
    const sunX = 820 + rand(9) * 245,
      sunY = k === 9 ? 445 - L * 267 : 210 + rand(5) * 126;
    if (k !== 10) {
      if (night)
        for (let i = 0; i < 156; i++) {
          const r = 0.4 + rand(i) * 1.6 * (1 + 0.4 * sin(t + i));
          oval(rand(i + 88) * 1600 - 90, rand(i + 72) * 500 - 50, r, r, cream);
        }
      const r = k === 11 ? 108 : 68 + rand(2) * 52;
      oval(sunX, sunY, r + 15, r + 15, cream + "25");
      oval(sunX, sunY, r, r, cream);
      if (k === 11) oval(sunX + 25, sunY - 19, r * 0.96, r * 0.96, dark);
      if (!night)
        for (let i = 0; i < 14; i++) {
          const x = ((rand(i) * 2100 + t * (4 + (i % 4))) % 2100) - 360,
            y = 82 + rand(i + 22) * 338;
          oval(x, y, 43 + rand(i + 7) * 98, 4 + rand(i) * 8, cream + "77");
          oval(x + 22, y - 7, 56, 10, cream + "66");
        }
    }
    function ridge(y: number, a: number, f: Fill, j: number) {
      const pts: number[] = [-500, 1300];
      const drift = (p * 23 + pan * 15) * (j + 1);
      for (let x = -500; x <= 2000; x += 14) {
        const n = x + drift;
        pts.push(
          x,
          y +
            a *
              (sin(n * 0.005 + j + seed) * 0.65 +
                cos(n * 0.013 + seed + j * 0.3) * 0.22 +
                sin(n * 0.021 + j) * 0.13),
        );
      }
      pts.push(2000, 1300);
      poly(f, ...pts);
    }
    function tree(x: number, y: number, r: number, f: string) {
      rect(x - r * 0.025, y - r * 0.62, r * 0.05, r * 0.62, f);
      for (let j = 0; j < 4; j++) {
        const b = y - r * (0.59 - j * 0.16),
          q = r * (0.105 + 0.032 * j);
        poly(f, x, b - r * 0.41, x - q, b, x + q, b);
      }
    }
    function mountain(x: number, y: number, r: number, f: string) {
      poly(
        f,
        x - r,
        y + r,
        x - r * 0.34,
        y + r * 0.29,
        x - r * 0.2,
        y + r * 0.24,
        x,
        y,
        x + r * 0.16,
        y + r * 0.2,
        x + r * 0.24,
        y + r * 0.22,
        x + r,
        y + r,
      );
      poly(
        dark + "66",
        x,
        y,
        x + r * 0.24,
        y + r * 0.22,
        x + r,
        y + r,
        x + r * 0.12,
        y + r * 0.74,
        x + r * 0.19,
        y + r * 0.5,
      );
      poly(
        cream,
        x - r * 0.34,
        y + r * 0.29,
        x - r * 0.2,
        y + r * 0.24,
        x,
        y,
        x + r * 0.16,
        y + r * 0.2,
        x + r * 0.24,
        y + r * 0.22,
        x + r * 0.21,
        y + r * 0.3,
        x + 0.06 * r,
        y + 0.18 * r,
        x - r * 0.025,
        y + r * 0.36,
        x - r * 0.07,
        y + r * 0.22,
        x - r * 0.14,
        y + r * 0.33,
        x - r * 0.18,
        y + 0.3 * r,
      );
    }
    function cabin(x: number, y: number, r: number) {
      c.save();
      c.translate(x, y);
      c.scale(r, r);
      rect(-64, -72, 128, 72, cream);
      rect(18, -72, 85, 72, hot);
      rect(52, -111, 13, 53, dark);
      poly(mid, -70, -72, -31, -125, 70, -125, 111, -72);
      poly(cream, -67, -68, -31, -116, 13, -68);
      stroke(dark, 6, -73, -70, -31, -125, 18, -70);
      rect(-30, -49, 24, 49, dark);
      rect(42, -53, 34, 29, dark);
      rect(45, -50, 28, 22, "#ffd274");
      stroke(dark, 3, 59, -51, 59, -27);
      stroke(cream, 5, -30, -126, 72, -126, 113, -72);
      for (let i = 0; i < 6; i++) {
        const f = (t * 0.25 + i / 6) % 1;
        oval(58 + f * 47 + sin(9 * f) * 7, -111 - f * 76, 4 + f * 9, 7 + f * 7, cream + "50");
      }
      c.restore();
    }
    function water(y: number) {
      rect(-400, y, 2400, 900, grad(y, 950, night ? mid : light, blue, black));
      for (let i = 0; i < 143; i++) {
        const x = rand(i) * 1730 - 90,
          z = y + rand(i + 24) * (910 - y);
        rect(
          x + sin(t * 0.65 + i) * 18,
          z,
          14 + rand(i + 7) * 123,
          1 + rand(i + 1) * 3,
          cream + "49",
        );
      }
      for (let i = 0; i < 40; i++)
        rect(
          sunX + sin(i * 24.3 + t) * 75 - 52,
          y + 4 + i * 5,
          30 + rand(i) * 85,
          2.4,
          cream + "8a",
        );
    }
    if (k === 8) {
      for (let i = 0; i < 130; i++) {
        const x = i * 13 - 120,
          y = 276 + sin(x * 0.008 + t * 0.34) * 84 + sin(x * 0.013) * 37;
        rect(
          x,
          y - 325,
          18,
          375,
          grad(y - 325, y + 50, "#64ffd000", "#89f9c91a", "#7effca75", "#5edccd00"),
        );
        c.globalAlpha = 0.16 + L * 0.82;
        rect(x, y - 240, 12, 260, grad(y - 240, y + 20, "#48e4f500", "#baef87aa", "#4cf5ce00"));
        c.globalAlpha = 1;
      }
    }
    if ([0, 4, 8].includes(k)) {
      ridge(492, 91, mid, 0);
      ridge(525, 75, dark, 1);
      water(546);
      if (k === 0) {
        poly(
          dark,
          595,
          734,
          799,
          552,
          899,
          529,
          1080,
          511,
          1170,
          569,
          1545,
          586,
          1850,
          1130,
          345,
          1100,
        );
        poly(black, 863, 543, 1005, 536, 905, 638, 1344, 614, 1512, 1100, 536, 1040);
        const bx = 980 + rand(71) * 45;
        c.save();
        c.translate(bx, 266);
        const theta = (L - 0.5) * 1.55 + 0.18 * sin(t * 0.65);
        c.save();
        c.rotate(theta);
        poly(cream + "58", 0, 0, -1090, -132, -1090, 114);
        c.restore();
        poly(cream, -28, 21, 28, 21, 54, 275, -55, 275);
        for (let j = 0; j < 3; j++) {
          const y = 63 + j * 76,
            b = 28 + y * 0.1;
          poly(red, -b, y, b, y, b + 3, y + 32, -b - 3, y + 32);
        }
        poly(dark + "5a", 5, 21, 28, 21, 54, 275, 8, 275);
        rect(-43, 18, 86, 9, dark);
        rect(-25, -27, 50, 46, dark);
        rect(-17, -22, 34, 36, "#ffce57");
        oval(0, 0, 11, 11, cream);
        poly(red, -39, -27, 0, -58, 39, -27);
        stroke(dark, 4, 0, -43, 0, -73);
        for (let i = 0; i < 3; i++) rect(-7, 50 + i * 79, 12, 21, blue);
        c.restore();
        cabin(1131, 553, 0.62);
      } else if (k === 4) {
        const x = 762 + 343 * L,
          y = 621 + sin(t) * 5;
        c.save();
        c.translate(x, y);
        c.rotate(sin(t * 0.9) * 0.046);
        poly(dark, -126, -28, 136, -28, 95, 0, -93, 0);
        rect(-104, -25, 218, 6, cream);
        stroke(black, 5, 5, -21, 5, -324);
        poly(cream, -3, -316, -3, -44, -139, -44);
        poly(hot, 13, -270, 117, -44, 13, -44);
        poly(red, 5, -323, 51, -312, 5, -301);
        c.restore();
      } else {
        mountain(1150, 300, 428, blue);
        ridge(586, 32, black, 2);
        water(639);
      }
    } else if ([1, 2, 5, 9, 11].includes(k)) {
      if (k !== 9) {
        mountain(587, 223, 538, mid);
        mountain(1179, 276, 414, hot);
        mountain(795, 327, 368, blue);
      }
      ridge(520, 85, k === 9 ? light : mid, 1);
      ridge(634, 67, k === 9 ? hot : dark, 2);
      if (k === 1) {
        for (let j = 2; j >= 0; j--) {
          const x = [963, 736, 1214][j] + sin(t * 0.44 + j) * 12,
            y = 507 - L * 260 + j * 48 + sin(t * 0.72 + j) * 13;
          c.save();
          c.translate(x, y);
          const a = j ? 0.38 : 0.94;
          c.scale(a, a);
          c.beginPath();
          c.moveTo(-21, 77);
          c.bezierCurveTo(-47, 28, -148, -33, -94, -135);
          c.bezierCurveTo(-47, -213, 68, -203, 98, -123);
          c.bezierCurveTo(135, -38, 60, 32, 23, 77);
          c.closePath();
          c.fillStyle = red;
          c.fill();
          c.save();
          c.clip();
          for (let i = -3; i <= 3; i++) {
            c.beginPath();
            c.moveTo(i * 12, -192);
            c.bezierCurveTo(i * 70, -122, i * 27, 20, i * 7, 83);
            c.lineWidth = 19;
            c.strokeStyle = i % 2 ? cream : hot;
            c.stroke();
          }
          c.restore();
          stroke(dark, 3, -20, 75, -13, 111, 14, 111, 20, 75);
          rect(-17, 94, 34, 20, dark);
          c.restore();
        }
      } else if (k === 2) {
        ridge(619, 43, cream, 1);
        for (let i = 0; i < 56; i++) {
          const x = rand(i) * 1680 - 80;
          if (Math.abs(x - 941) > 136)
            tree(x, 650 + rand(i + 2) * 61, 97 + rand(i + 1) * 239, blue);
        }
        cabin(938, 650, 1.36);
        for (let i = 0; i < 100 + L * 480; i++) {
          const x = rand(i) * 1570 + sin(t * 0.45 + i) * 32,
            y = (rand(i + 33) * 1120 + t * (27 + rand(i) * 43)) % 1120;
          oval(x, y, 1 + rand(i) * 4, 1 + rand(i) * 4, cream + "ba");
        }
      } else if (k === 5) {
        for (let j = 0; j < 2; j++) {
          const y = (x: number) => 166 + j * 99 + sin((x / 1470) * PI) * 126 + x * 0.068;
          for (let x = -260; x < 1760; x += 16) stroke(dark, 4, x, y(x), x + 16, y(x + 16));
          const x = 540 + (j ? 1 - L : L) * 804;
          c.save();
          c.translate(x, y(x));
          stroke(dark, 6, 0, 0, 0, 58);
          rect(-64, 49, 128, 90, red);
          rect(-69, 49, 138, 9, dark);
          for (let i = 0; i < 3; i++) rect(-56 + i * 39, 65, 34, 42, blue);
          rect(-64, 114, 128, 6, cream);
          c.restore();
        }
      } else if (k === 9) {
        for (let i = 0; i < 21; i++) {
          const y = 586 + i * 15;
          stroke(dark + "77", 4, 423 - i * 43, y, 800 + i * 4, y + 32, 1800, y - 90);
        }
        for (let i = 0; i < 10; i++) {
          const x = 627 + 72 * i;
          if (Math.abs(x - 941) > 102) oval(x, 490 + cos(i) * 27, 17, 86 + rand(i) * 69, dark);
        }
        cabin(934, 570, 1.03);
      } else {
        c.save();
        c.translate(942, 523);
        rect(-133, 0, 266, 111, light);
        oval(0, 0, 136, 136, cream);
        rect(-136, 0, 272, 14, dark);
        c.save();
        c.rotate(-0.21 - 0.95 * L);
        rect(0, -22, 236, 44, mid);
        rect(176, -26, 76, 52, light);
        rect(239, -29, 17, 58, hot);
        c.restore();
        for (let i = 0; i < 5; i++) rect(-109 + i * 48, 39, 23, 46, dark);
        c.restore();
      }
    } else if (k === 3) {
      for (let i = 0; i < 6; i++) {
        const y = 454 + i * 64;
        ridge(y, 96, [light, hot, mid, hot, mid, dark][i], i);
        for (let j = 0; j < 6 + L * 18; j++) {
          const x = 510 + rand(j + i * 9) * 740 + sin(t + j) * 22;
          stroke(
            cream + "75",
            1.8,
            x,
            y + 62 + j * 2,
            x + 32,
            y + 61 + j * 2,
            x + 84,
            y + 49 + j * 2,
          );
        }
      }
      for (let i = 0; i < 3; i++) {
        const x = 885 + i * 83,
          y = 620 + cos(t + i) * 4;
        oval(x, y, 24, 13, dark);
        stroke(dark, 5, x + 14, y, x + 27, y - 28, x + 38, y - 27);
        for (let j = 0; j < 2; j++)
          stroke(dark, 4, x + j * 26 - 13, y, x + j * 29 - 15 + sin(t + i) * 4, y + 27);
      }
    } else if (k === 6) {
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 34; i++) {
          const x = i * 55 - 132 + j * 18,
            y = 178 + rand(j * 11 + i) * 345 + j * 66;
          rect(x, y, 58, 720 - y, [mid, dark, black][j]);
          if (i % 3 === 1) stroke(dark, 4, x + 30, y, x + 30, y - 50);
          for (let k = 0; k < 4; k++)
            for (let n = 0; n < 23; n++)
              if (rand(i * 70 + k * 9 + n) > 0.6)
                rect(x + 7 + 11 * k, y + 13 + n * 16, 6, 8, n % 4 ? light : cream);
        }
      water(703);
      rect(-150, 595, 1850, 25, black);
      for (let i = 0; i < 9; i++) rect(i * 198, 610, 18, 94, black);
      for (let i = 0; i < 6; i++) {
        const x = L * 1200 - 200 + i * 134 + sin(t * 0.47) * 128;
        rect(x, 530, 131, 63, cream);
        rect(x, 572, 131, 13, red);
        for (let n = 0; n < 5; n++) rect(x + 8 + 24 * n, 539, 18, 23, blue);
      }
    } else if (k === 7) {
      ridge(285, 92, mid, 1);
      ridge(377, 51, dark, 2);
      rect(-280, 395, 2100, 540, blue);
      const x = 939,
        b = 63 + L * 114;
      for (let i = 0; i < 35; i++) {
        const w = (i / 34 - 0.5) * b * 2;
        rect(x + w, 364, 13, 370, grad(364, 734, light, cream, blue));
        rect(x + w, 365 + ((rand(i) * 322 + t * 145) % 327), 5, 67, cream + "bd");
      }
      for (let i = 0; i < 48; i++) {
        const x = 575 + rand(i) * 712;
        if (Math.abs(x - 939) > b + 20) tree(x, 438, 95 + rand(i + 5) * 115, dark);
      }
      water(712);
      for (let i = 0; i < 40; i++)
        oval(
          x + sin(i * 13) * b * 1.2,
          695 + cos(i + t) * 34,
          33 + rand(i) * 37,
          23 + rand(i + 1) * 28,
          cream + "69",
        );
    } else {
      rect(-400, -600, 2200, 2100, grad(10, 900, mid, blue, black));
      for (let i = 0; i < 40; i++) {
        const x = rand(i) * 1470,
          y = rand(i + 50) * 920;
        if (Math.abs(x - 932) < 225 && Math.abs(y - 407) < 211) continue;
        c.beginPath();
        c.moveTo(x, y);
        c.arc(x, y, 22 + rand(i + 3) * 65, 0.44, T);
        c.fillStyle = i % 3 ? dark : light;
        c.fill();
      }
      for (let i = 0; i < 2; i++) {
        const angle = t * 0.29 + p * 0.52 + i * PI,
          r = 72 + 135 * L;
        c.save();
        c.translate(937 + r * cos(angle), 399 + r * sin(angle));
        c.rotate(angle);
        const col = i ? cream : "#ff7639";
        oval(0, 0, 34, 83, col);
        poly(col, 0, -53, -45, -124, 9, -99, 41, -130);
        oval(13, 21, 19, 26, i ? red : cream);
        oval(-16, -20, 15, 18, red);
        oval(18, 49, 5, 6, black);
        c.restore();
        for (let j = 0; j < 3; j++) {
          const a = (t * 0.34 + j / 3) % 1;
          c.strokeStyle = cream + "77";
          c.lineWidth = 2;
          c.beginPath();
          c.arc(937 + r * cos(angle - 0.42), 399 + r * sin(angle - 0.42), a * 95, 0, T);
          c.stroke();
        }
      }
    }
    if (k !== 10 && k !== 6) ridge(824, 86, black, 4);
    if ([0, 1, 3, 4, 5, 7, 9].includes(k))
      for (let i = 0; i < 7; i++) {
        const x = 668 + rand(i) * 529 + sin(t * 0.34 + i) * 37,
          y = 126 + rand(i + 5) * 198,
          b = 6 + rand(i) * 8;
        stroke(black, 2.3, x - b, y - 3 * sin(t * 2 + i), x, y + 4, x + b, y - 4 * sin(t * 2 + i));
      }
    c.restore();
    c.setTransform(1, 0, 0, 1, 0, 0);
    rect(0, 0, w, h, texture);
  }
  return { draw, dispose() {} };
}
