import type { Frame } from "./catalog";
const { PI, sin, cos, abs } = Math,
  T = PI * 2;
export type Shot = Frame & {
  fx: number;
  density: number;
  face: string;
  word: string;
  back: string;
  size: number;
  tracking: number;
  angle: number;
};
export function project(
  c: CanvasRenderingContext2D,
  img: HTMLCanvasElement | HTMLImageElement,
  s: Shot,
) {
  const { w, h, word, face, density, site, fx, level, p, t } = s;
  const [, m, k, r, a] = site.colors;
  const n = Math.round(p),
    act = Math.floor(n / 8),
    mode = (site.skin + act) % 10;
  const u = t * 0.47 + p * 0.89,
    dt = p - n,
    gain = 0.5 + density;
  c.setTransform(w / 900, 0, 0, h / 900, 0, 0);
  c.clearRect(0, 0, 900, 900);
  c.translate(450, 450);
  c.save();
  function circle(x: number, y: number, R: number, col: string, fill = false, width = 1.4) {
    c.beginPath();
    c.arc(x, y, R, 0, T);
    if (fill) {
      c.fillStyle = col;
      c.fill();
    } else {
      c.lineWidth = width;
      c.strokeStyle = col;
      c.stroke();
    }
  }
  function stamp(x = 0, y = 0, z = 1, rot = 0, alpha = 1, rev = false) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.scale(rev ? -z : z, z);
    c.globalAlpha = alpha;
    c.drawImage(img, -450, -450, 900, 900);
    c.restore();
  }
  function repeat(count: number, fn: (index: number, theta: number) => void) {
    for (let i = 0; i < count; i++) fn(i, (i * T) / count);
  }
  function stripe(x: number, y: number, dx: number, dy: number) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(dx, dy);
    c.stroke();
  }
  c.lineWidth = 1.3;
  c.strokeStyle = m;
  c.fillStyle = m;
  c.globalAlpha = 0.57;
  const R = 337 + 22 * sin(u);
  switch (mode) {
    case 0:
      circle(0, 0, R, k, true);
      circle(0, 0, R + 22, m);
      repeat(64, (i, v) => {
        c.save();
        c.rotate(v + u * 0.2);
        c.fillStyle = i % 8 ? m : a;
        c.fillRect(0, R + 25, 2, i % 8 ? 11 : 26);
        c.restore();
      });
      break;
    case 1:
      c.rotate(u * 0.19);
      repeat(14, (_, v) => {
        c.rotate(T / 14);
        c.fillRect(-28, 142, 56, 193 + 45 * sin(v * 4 + u));
      });
      break;
    case 2:
      repeat(12, (_, v) => circle(122 * sin(v + u), 78 * cos(v + u), 235 + 38 * sin(u + v), m));
      break;
    case 3:
      c.globalAlpha = 0.25;
      for (let x = -8; x <= 8; x++) {
        stripe(-351, x * 44, 351, x * 44);
        stripe(x * 44, -351, x * 44, 351);
      }
      circle(0, 0, R, a, true);
      break;
    case 4:
      c.fillStyle = r;
      c.fillRect(-312, -341 + 25 * sin(u), 624, 682);
      c.fillStyle = m;
      repeat(27, (i) => c.fillRect(-304, 275 - i * 21, 608, 3 + 2.4 * sin(i * 0.5 + u)));
      break;
    case 5: {
      const light = c.createRadialGradient(0, -35, 6, 0, 0, 398);
      light.addColorStop(0, m);
      light.addColorStop(1, m + "00");
      c.fillStyle = light;
      c.fillRect(-400, -400, 800, 800);
      circle(0, 0, 346, m, false, 2);
      break;
    }
    case 6:
      c.globalAlpha = 0.36;
      repeat(49, (i) => {
        const rad = 75 + i * 6;
        circle(0, 35 * sin(i * 0.13 + u), rad, m, false, 2);
      });
      break;
    case 7:
      repeat(14, (_, v) =>
        circle(
          240 * cos(v + u * 0.23),
          240 * sin(v + u * 0.23),
          101 + 15 * sin(u + v * 4),
          r,
          true,
        ),
      );
      circle(0, 0, 272, r, true);
      break;
    case 8:
      repeat(7, (_, v) => {
        c.rotate(T / 7);
        c.beginPath();
        c.ellipse(0, 0, 367, 164 + 28 * cos(v + u), u * 0.3, 0, T);
        c.stroke();
      });
      break;
    default:
      c.rotate(-0.39);
      for (let i = -6; i <= 6; i++) {
        c.fillStyle = i % 2 ? k : r;
        c.fillRect(-296 + 53 * cos(u + i), i * 51, 602, 47);
      }
  }
  c.restore();
  c.save();
  if (act === 3 || act === 6 || fx === 13 || n % 8 === 6) {
    c.font = "bold " + Math.min(135, 1040 / word.length) + "px " + face;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.strokeStyle = m;
    c.fillStyle = m;
    c.globalAlpha = 0.78;
    c.lineWidth = 1.5;
    for (let i = -2; i <= 2; i++) {
      const x = 43 * sin(u + i);
      c.letterSpacing = s.tracking + "px";
      if (i % 2) c.strokeText(word.toUpperCase(), x, i * 134, 794);
      else c.fillText(word.toUpperCase(), x, i * 134, 794);
    }
  }
  c.restore();
  c.save();
  c.translate(26 * dt, 80 * dt);
  c.rotate(dt * [0.51, -0.49, 0.17, -0.73][n % 4]);
  const zoom = 1 - 0.16 * abs(dt) + 0.044 * sin(p * 2);
  c.scale(zoom * s.size, zoom * s.size);
  if (site.medium === "2D") {
    c.rotate(s.angle * 2.32);
    c.filter = [
      "none",
      "saturate(190%) contrast(135%)",
      "invert(1) hue-rotate(170deg)",
      "grayscale(1) contrast(160%)",
    ][s.finish ?? 0];
  }
  switch (fx) {
    case 0:
      stamp();
      break;
    case 1:
      for (let i = 5; i >= 0; i--)
        stamp(i * 34 * sin(u), i * 32 * cos(u), 0.81, i * 0.061, i ? 0.21 : 1);
      break;
    case 2: {
      const x = 104 * sin(u),
        y = 53 * cos(u);
      stamp(0, 0, 1, 0, 0.27);
      c.save();
      circle(x, y, 174 + 82 * level, m, true);
      c.clip();
      stamp(-x, -y, 1.63);
      c.restore();
      circle(x, y, 174 + 82 * level, k, false, 6);
      break;
    }
    case 3:
    case 8:
    case 11:
    case 13: {
      const count = fx === 3 ? 62 : fx === 8 ? 11 : fx === 11 ? 24 : 17,
        h = 900 / count;
      for (let i = 0; i < count; i++) {
        const d =
          fx === 8
            ? 38 * cos(i * 0.44 + u)
            : fx === 11
              ? (i % 2 ? -1 : 1) * 21 * sin(u)
              : fx === 13
                ? 9 * sin(u)
                : 39 * sin(i * 0.19 + u * 3);
        if (fx === 13)
          c.drawImage(
            img,
            (i * img.width) / count,
            0,
            img.width / count,
            img.height,
            i * h - 450,
            d,
            Math.max(3, h * (0.74 + sin(u + i * 0.4) * 0.26)),
            900,
          );
        else
          c.drawImage(
            img,
            0,
            (i * img.height) / count,
            img.width,
            img.height / count,
            d * gain,
            i * h - 450,
            900,
            h + (fx === 8 ? -4 : 1),
          );
      }
      break;
    }
    case 4:
      for (const x of [-1, 1])
        for (const y of [-1, 1]) stamp(x * 174, y * 174, 0.51, x * y * sin(u) * 0.31);
      break;
    case 5:
      repeat(28, (i, v) => {
        c.save();
        c.rotate(v + u * 0.12);
        c.fillStyle = i % 2 ? a : m;
        c.fillRect(0, 50, 13, R + sin(i + u) * 41);
        c.restore();
      });
      stamp(0, 0, 0.83);
      break;
    case 6:
      for (const side of [-1, 1]) {
        c.save();
        c.beginPath();
        c.rect(side < 0 ? -430 : 0, -441, 431, 882);
        c.clip();
        if (side > 0) c.filter = "hue-rotate(155deg)";
        stamp(0, 53 * side * sin(u), 1.09);
        c.restore();
      }
      break;
    case 7:
      repeat(8, (_, v) => {
        const angle = v + u * 0.3;
        stamp(226 * cos(angle), 226 * sin(angle), 0.426, angle + PI * 0.5);
      });
      stamp(0, 0, 0.35, -u);
      break;
    case 9:
      stamp(0, 0, 0.87);
      c.fillStyle = k;
      for (let i = -4; i <= 4; i++)
        c.fillRect(-376, i * 83 + 16 * sin(i + u), 752, 16 + 16 * cos(u + i * 0.4));
      break;
    case 10:
      stamp();
      c.globalCompositeOperation = "source-atop";
      c.fillStyle = k;
      c.globalAlpha = 0.47;
      c.beginPath();
      for (let x = -23; x <= 23; x++)
        for (let y = -23; y <= 23; y++) {
          c.moveTo(x * 17 + 4, y * 17);
          c.arc(x * 17, y * 17, 4 + 3 * sin(0.21 * x + 0.21 * y + u), 0, T);
        }
      c.fill();
      break;
    case 12:
      repeat(5, (_, v) => stamp(256 * cos(v + u), 256 * sin(v + u), 0.32, -v));
      stamp(0, 0, 0.61);
      break;
    case 14:
      c.filter = "invert(1)";
      stamp(25, 19, 1.06);
      c.filter = "none";
      stamp(-28, -22, 0.91);
      break;
    case 15:
      stamp(-169, 65 * sin(u), 0.63, 0.13);
      stamp(169, -65 * sin(u), 0.63, -0.13, 1, true);
  }
  c.restore();
  c.fillStyle = m;
  repeat(Math.floor(25 * gain), (i, v) => {
    const r = 357 + 38 * sin(i * 13 + u),
      d = i % 5 ? 2 : 5;
    c.fillRect(r * cos(v + u * 0.1), r * sin(v + u * 0.1), d, d);
  });
}
