import { decode } from "./motion";
import { inks, formats } from "./catalog";
const { sin, cos, PI, pow } = Math,
  tau = 2 * PI;
export type Frame = {
  id: number;
  time: number;
  tilt: number;
  seed: number;
  chapter: number;
  scale?: number;
  shift?: number;
  plate?: number;
  paper?: number;
};
function die(i: number) {
  const p = new Path2D();
  function polygon(n: number, a: number, b = a) {
    for (let j = 0; j < n; j++) {
      const r = j % 2 ? b : a;
      p.lineTo(r * sin((tau * j) / n), -r * cos((tau * j) / n));
    }
  }
  switch (i) {
    case 0:
      p.arc(0, 0, 1, 0, tau);
      break;
    case 1:
      p.rect(-1, -1, 2, 2);
      break;
    case 2:
      polygon(4, 1.35);
      break;
    case 3:
      p.arc(0, 0, 1.2, 0, PI);
      break;
    case 4:
      p.moveTo(-1, -1);
      p.bezierCurveTo(1, -1, 1, -1, 1, 1);
      p.bezierCurveTo(-1, 1, -1, 1, -1, -1);
      break;
    case 5:
      polygon(3, 1.4);
      break;
    case 6:
      p.arc(0, 0, 1, 0, tau);
      p.arc(0, 0, 0.65, tau, 0, true);
      break;
    case 7:
      p.arc(0, 0, 1, 0, PI);
      p.quadraticCurveTo(-1, -2, 1, 0);
      break;
    case 8:
      p.rect(-0.3, -1, 0.6, 2);
      p.rect(-1, -0.3, 2, 0.6);
      break;
    case 9:
      p.roundRect(-1, -0.6, 2, 1.2, 0.6);
      break;
    case 10:
      p.moveTo(-1, 1);
      p.lineTo(0, -1);
      p.lineTo(1, 1);
      p.lineTo(0, 0.24);
      break;
    case 11:
      p.moveTo(-1, -1);
      p.lineTo(-1, 1);
      p.lineTo(1, 1);
      break;
    case 12:
      p.arc(0, 0, 1, PI, tau);
      p.lineTo(1, 1);
      p.lineTo(-1, 1);
      break;
    case 13:
      p.arc(0, 0, 1, 0, 1.5 * PI);
      p.lineTo(1, -1);
      break;
    case 14:
      p.moveTo(-1, -1);
      p.lineTo(1, 1);
      p.lineTo(1, -1);
      p.lineTo(-1, 1);
      break;
    case 15:
      polygon(6, 1.2);
      break;
    case 16:
      polygon(16, 1.4, 0.46);
      break;
    case 17:
      p.arc(0, 0, 1, 0, PI);
      p.quadraticCurveTo(0, -0.7, 1, 0);
      break;
    case 18:
      for (let j = 0; j < 4; j++) {
        const x = 0.53 * cos((j * PI) / 2),
          y = 0.53 * sin((j * PI) / 2);
        p.moveTo(x + 0.56, y);
        p.arc(x, y, 0.56, 0, tau);
      }
      break;
    default:
      p.rect(-1, -0.3, 2, 0.6);
      p.moveTo(0, 0);
      p.arc(-0.6, 0, 0.63, 0, tau);
  }
  p.closePath();
  return p;
}
let dies: Path2D[] = [];
const textures = new Map<number, HTMLCanvasElement>();
function texture(stock: number) {
  if (!textures.has(stock)) {
    const c = document.createElement("canvas");
    c.width = c.height = 160;
    const ctx = c.getContext("2d")!,
      data = ctx.createImageData(160, 160);
    let v = 95;
    for (let i = 0; i < data.data.length; i += 4) {
      v = (v * 16807) % 2147483647;
      data.data.fill(v % 2 ? 255 : 0, i, i + 3);
      data.data[i + 3] = (v % 18) * (stock === 1 ? 2 : 1);
    }
    ctx.putImageData(data, 0, 0);
    if (stock === 2) {
      ctx.fillStyle = "#1112";
      for (let i = 0; i < 160; i += 4) ctx.fillRect(i, 0, 1, 160);
    }
    textures.set(stock, c);
  }
  return textures.get(stock)!;
}
export function paint(c: CanvasRenderingContext2D, f: Frame) {
  if (!dies.length) dies = Array.from({ length: 20 }, (_, i) => die(i));
  const [kind, mark, field, ink, form, lens, layer, repeat, rhythm] = decode(f.id);
  const { width: w, height: h } = c.canvas,
    p = inks[ink].p,
    { w: a, h: b } = formats[form];
  const t = f.time * (0.75 + 0.054 * rhythm) + 0.22 * sin(f.time * 2 + rhythm) + f.seed * 0.41;
  const u = t + lens * 0.314,
    ratio = a / b,
    n = 28 + repeat * 4 + f.seed,
    phase = f.chapter * 0.19;
  c.save();
  c.fillStyle = p[0];
  c.fillRect(0, 0, w, h);
  c.translate(w * (0.5 + 0.04 * cos(u) + f.tilt * 0.15), h * (0.5 + 0.039 * sin(u)));
  const unit = Math.min(w, h) * (0.41 + 0.027 * cos(2 * u) + 0.012 * (lens % 5)) * (f.scale ?? 1);
  c.scale(unit * pow(ratio, 0.23), unit * pow(ratio, -0.23));
  c.rotate(0.13 * sin(u) + phase + f.tilt * 0.4);
  const path = dies[mark];
  function stamp(j: number, x: number, y: number, rx: number, ry: number, r: number) {
    const q = t + field * 0.38 + x * (1 + (field % 5)) + y * (1 + Math.floor(field / 5));
    const z = 1 + 0.21 * cos(q + sin(t)),
      k = field % 5,
      dir = (layer * PI) / 8 + t * 0.37;
    c.save();
    c.translate(x + 0.11 * sin(q) * (k === 1 ? 2 : 1), y + 0.09 * cos(q) * (k === 2 ? 2 : 1));
    c.rotate(r + 0.23 * sin(q * (1 + Math.floor(field / 5))) + field * 0.094);
    c.scale(rx * z, ry * (1 + 0.18 * sin(q)));
    const key = 1 + ((j + Math.floor(f.seed / 3)) % 3);
    if (!f.plate || f.plate === key) {
      c.fillStyle = p[key];
      const depth = 0.14 + layer * 0.024 + (f.shift ?? 0);
      c.save();
      c.translate(depth * cos(dir), depth * sin(dir));
      c.fillStyle = p[1 + (key % 3)];
      c.fill(path);
      c.restore();
      c.fill(path);
      c.lineWidth = 0.017;
      c.strokeStyle = p[0];
      c.stroke(path);
    }
    c.restore();
  }
  for (let j = 0; j < n; j++) {
    const d = j / n,
      theta = d * tau + t * 0.16,
      s = sin(theta),
      v = cos(theta),
      l = d * 2 - 1;
    const col = ((j % 8) - 3.5) * 0.28,
      row = (Math.floor(j / 8) - Math.floor(n / 8) * 0.5) * 0.26;
    switch (kind) {
      case 0:
        stamp(j, v * 0.61, s * 0.61, 0.49, 0.073, theta);
        break;
      case 1:
        stamp(j, v * (1 - d), s * (1 - d), 0.08 + d * 0.16, 0.09, theta * 6);
        break;
      case 2:
        stamp(j, l * 0.58, l * 0.68, 0.78, 0.16, theta * 0.42 + t * 0.2);
        break;
      case 3:
        stamp(j, col + 0.21 * sin(row * 4 + t), row, 0.14, 0.2, row + t);
        break;
      case 4:
        stamp(j, l, sin(3 * theta + t) * 0.42, 0.047, 0.52, theta * 0.3);
        break;
      case 5:
        stamp(j, s * 0.5, v * 0.5, 0.5, 0.23, theta * 3);
        break;
      case 6:
        stamp(j, col, row, 0.17, 0.14, (Math.floor(2 + sin(theta + t) * 2) * PI) / 2);
        break;
      case 7:
        stamp(j, l, 0.27 * Math.floor(3 * l + sin(t)), 0.32, 0.09, -0.7);
        break;
      case 8:
        stamp(j, col * Math.sqrt(Math.max(0.02, 1 - row * row)), row, 0.13, 0.15, theta);
        break;
      case 9:
        stamp(j, -v, -Math.abs(s) + 0.44, 0.14, 0.5, theta);
        break;
      case 10:
        stamp(j, cos(theta * 4) * d, sin(theta * 4) * d, 0.23, 0.14, theta * 4);
        break;
      case 11:
        stamp(j, col, row, 0.08 + 0.15 * Math.abs(cos(theta * 4 + t)), 0.18, theta);
        break;
      case 12:
        stamp(j, l, 0.6 * sin(2 * theta), 0.21, 0.24, -theta);
        break;
      case 13:
        stamp(j, v, s * 0.42, 0.04 + (0.3 * (1 + s)) / 2, 0.21, theta);
        break;
      case 14:
        stamp(j, l, 0, 0.042, 0.67 + 0.34 * sin(theta * 5 + t), 0);
        break;
      case 15:
        stamp(j, col, row, 0.23, 0.075, (((j + Math.floor(j / 8)) % 2) * PI) / 2);
        break;
      case 16:
        stamp(j, s * 0.42, v * 0.42, 0.56, 0.23, -theta * 2);
        break;
      case 17:
        stamp(j, Math.sqrt(d) * cos(j * 2.4), Math.sqrt(d) * sin(j * 2.4), 0.165, 0.175, j * 2.4);
        break;
      case 18:
        stamp(j, col + row * 0.27, row, 0.1, 0.3 + sin(theta * 7) * 0.21, 0.1);
        break;
      case 19:
        stamp(j, l, s * 0.28, 0.04, 0.63, 0.62);
        break;
      case 20:
        stamp(j, cos(theta * 3) * 0.77, l, 0.41, 0.09, s * 0.64);
        break;
      case 21:
        stamp(j, sin(l * 2 + t) * d, cos(l * 2 + t) * d, 0.21, 0.38, theta);
        break;
      case 22:
        stamp(
          j,
          j % 2 === 0 ? l : Math.sign(v) * 0.73,
          j % 2 === 0 ? Math.sign(s) * 0.73 : l,
          0.23,
          0.16,
          theta,
        );
        break;
      default:
        stamp(j, s * 0.76, v * 0.55, 0.12, 0.72, -theta);
    }
  }
  c.restore();
  c.fillStyle = c.createPattern(texture(f.paper ?? 0), "repeat")!;
  c.fillRect(0, 0, w, h);
}
