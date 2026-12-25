import { parse, type Font } from "opentype.js";
import { type Frame, hash, seq, tau, sin, PI, cos, bold, tall, book, wrap } from "./kit";
import file from "@fontsource/archivo-black/files/archivo-black-latin-400-normal.woff?url";
let font: Font;
const photos = new Map<string, HTMLImageElement>();
const pairs = [
  "tide0 tide1",
  "snow0 snow2",
  "kiri0 kiri3",
  "breakers2 breakers0",
  "race1 race3",
  "scent2 scent1",
  "coast house2",
  "house3 snow3",
  "tide1 tide3",
  "dune0 dune3",
  "race0 race2",
  "clay0 clay3",
  "loom0 loom3",
  "tide0 tide2",
  "snow0 snow1",
  "grove0 grove3",
];
import { studioStart, decode } from "./studio";
function pairFor(id: number) {
  if (id >= studioStart) {
    const { form, family } = decode(id);
    return pairs[(form + 6 * (family - 5)) % pairs.length].split(" ");
  }
  return pairs[id < 96 ? id - 48 : Math.floor((id - 416) / 8) % pairs.length].split(" ");
}
export function cinemaPair(id: number) {
  return pairFor(id).map((name) => photos.get(name)!);
}
export async function prepare(id: number) {
  if (id >= 32 && id < 40 && !font) font = parse(await (await fetch(file)).arrayBuffer());
  if (
    (id < 48 || id >= 64) &&
    (id < 416 || id >= 576) &&
    (id < studioStart + 2500 || id >= studioStart + 3500)
  )
    return;
  await Promise.all(
    pairFor(id).map(async (name) => {
      if (photos.has(name)) return;
      const image = new Image();
      image.src = "/images/" + name + ".webp";
      await image.decode();
      photos.set(name, image);
    }),
  );
}
let shape: { key: string; path: Path2D; points: number[][]; dots: number[][] } | undefined;
function outline(text: string, h: number) {
  const key = text + h;
  if (shape?.key === key) return shape;
  const clean = Array.from(text)
    .map((ch) => (font.charToGlyph(ch).index ? ch : "?"))
    .join("");
  const raw = font.getPath(clean, 0, 0, 160);
  const { x1, x2, y1, y2 } = raw.getBoundingBox();
  const sx = 1060 / Math.max(1, x2 - x1),
    sy = (h * 0.52) / Math.max(1, y2 - y1);
  const X = (v: number) => (v - (x1 + x2) / 2) * sx,
    Y = (v: number) => (v - (y1 + y2) / 2) * sy;
  const path = new Path2D(),
    points: number[][] = [];
  for (const a of raw.commands) {
    if (a.type === "Z") {
      path.closePath();
      continue;
    }
    const x = X(a.x),
      y = Y(a.y);
    points.push([x, y]);
    if (a.type === "M") path.moveTo(x, y);
    if (a.type === "L") path.lineTo(x, y);
    if (a.type === "C") path.bezierCurveTo(X(a.x1), Y(a.y1), X(a.x2), Y(a.y2), x, y);
    if (a.type === "Q") path.quadraticCurveTo(X(a.x1), Y(a.y1), x, y);
  }
  const bmp = document.createElement("canvas");
  bmp.width = 120;
  bmp.height = Math.ceil(h / 10);
  const ctx = bmp.getContext("2d")!;
  ctx.setTransform(0.1, 0, 0, 0.1, 60, bmp.height / 2);
  ctx.fill(path);
  const data = ctx.getImageData(0, 0, 120, bmp.height).data;
  const dots: number[][] = [];
  for (let i = 0; i < data.length; i += 4)
    if (data[i + 3] > 130)
      dots.push([(((i / 4) % 120) - 60) * 10, (Math.floor(i / 480) - bmp.height / 2) * 10]);
  shape = { key, path, points, dots };
  return shape;
}
export function anatomy(f: Frame) {
  const { c, p, q, h, fg, bg, hot, slot, clip, dot, at, text, box } = f;
  const { path, points, dots } = outline(text, h);
  const stroke = (color: string, width: number) => {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke(path);
  };
  const fill = (color: string) => {
    c.fillStyle = color;
    c.fill(path);
  };
  switch (slot) {
    case 0:
      stroke(hot, 2);
      c.setLineDash([80 + 400 * p, 260 - 90 * p]);
      c.lineDashOffset = -p * 1250;
      stroke(fg, 10);
      break;
    case 1:
      stroke(fg, 4);
      points.forEach(([x, y], i) => {
        const active = wrap(i / points.length - p) < 0.13;
        dot(x, y, active ? 9 : 3, active ? hot : fg);
      });
      break;
    case 2:
      stroke(fg, 4);
      c.save();
      c.clip(path);
      f.line(
        [
          ...seq(121, (i) => [-600 + i * 10, h * (0.25 - 0.5 * p) + 32 * sin(i * 0.18 + q)]),
          [600, h],
          [-600, h],
        ],
        fg,
        1,
        true,
      );
      c.restore();
      break;
    case 3:
      dots.forEach(([x, y]) => dot(x, y, 1.5 + 3.6 * (0.5 + 0.5 * sin(x * 0.017 + y * 0.01 + q))));
      break;
    case 4: {
      const factor = (1 - cos(q)) * 0.5;
      dots.forEach(([x, y], i) =>
        box(
          x + factor * 590 * (hash(i) - 0.5),
          y + factor * h * (hash(i + 812) - 0.5),
          9,
          10,
          i % 6 === 0 ? hot : fg,
        ),
      );
      break;
    }
    case 5:
      fill(fg);
      c.beginPath();
      c.arc(1200 * p - 600, 0, h * 0.29, 0, tau);
      c.fillStyle = hot;
      c.fill();
      c.save();
      c.clip();
      fill(bg);
      c.restore();
      break;
    case 6:
      for (let i = 28; i >= 1; i--)
        at(i * 2.1 * cos(q), i * 2.1 * sin(q), () => {
          fill(i % 5 === 0 ? hot : fg);
          stroke(fg, 2);
        });
      fill(bg);
      stroke(fg, 4);
      break;
    case 7:
      for (let i = -60; i < 60; i++)
        clip(i * 10, -h / 2, 10.4, h, () =>
          at(0, sin(q + i * 0.12) * h * 0.1, () => {
            fill(fg);
            stroke(hot, 1.6);
          }),
        );
  }
}
export function cinema(f: Frame) {
  const { c, id, slot, text, p, q, h, fg, bg, textBox, clip, box, at } = f;
  const [one, two] = cinemaPair(id);
  const draw = (image: HTMLImageElement, zoom = 1, x = 0, y = 0) => {
    const scale = Math.max(1200 / image.width, h / image.height) * zoom;
    const w = scale * image.width,
      b = scale * image.height;
    c.drawImage(image, -w / 2 + x, -b / 2 + y, w, b);
  };
  const title = (color: string, outline = 0) =>
    textBox(text, 0, 0, 1060, h * 0.47, color, bold, outline);
  const shade = () => box(-600, -h / 2, 1200, h, "#0006");
  if (id < 56) {
    if (slot === 0) {
      c.clearRect(-600, -h / 2, 1200, h);
      title(fg);
      c.globalCompositeOperation = "source-in";
      draw(one, 1.3, 125 * cos(q));
      c.globalCompositeOperation = "destination-over";
      box(-600, -h / 2, 1200, h, bg);
      c.globalCompositeOperation = "source-over";
      return;
    }
    draw(one, 1.15 + p * 0.18);
    shade();
    switch (slot) {
      case 1:
        clip(-600, -h / 2, 1200, h * p, () => {
          draw(two, 1.28 - p * 0.21);
          title("#12141a");
        });
        clip(-600, (p - 0.5) * h, 1200, h, () => title("#fff"));
        break;
      case 2:
        title("#ffead1", 1);
        c.beginPath();
        c.arc(1000 * p - 500, 0, h * 0.31, 0, tau);
        c.clip();
        draw(two, 1.7);
        title("#fee3a9");
        break;
      case 3:
        for (let i = 0; i < 6; i++) {
          const z = wrap(i / 6 + p);
          textBox(text, 0, h * (z - 0.5), 300 + z * 755, h * (0.035 + z * 0.13), "#fff6d5", tall);
        }
        break;
      case 4: {
        const b = h * (0.07 + 0.31 * (1 - p));
        box(-600, -h / 2, 1200, b, "#121212");
        box(-600, h / 2 - b, 1200, b, "#121212");
        textBox(text, 0, 0, 440 + 600 * p, h * (0.13 + p * 0.29), "#fff", tall);
        break;
      }
      case 5:
        textBox(text, 0, 0, 1000, h * 0.43, "#fff4db", book);
        at(p * 1900 - 950, 0, () => box(-145, -h, 290, 2 * h, "#190d1bcc"), -0.27);
        break;
      case 6:
        title("#fff", 1.3);
        const w = 90 + 1000 * sin(PI * p);
        clip(-w / 2, -h * 0.45, w, h * 0.9, () => {
          draw(two, 1.35 - p * 0.31);
          shade();
          title("#fff");
        });
        break;
      case 7:
        c.globalAlpha = p;
        draw(two);
        c.globalAlpha = 1;
        c.globalCompositeOperation = "difference";
        at(0, 0, () => title("#fff"), 0, 1 + p * 0.36, 1 + p * 0.36);
    }
    return;
  }
  draw(one, 1 + 0.12 * p);
  switch (slot) {
    case 0:
      for (let i = 0; i < 15; i++)
        clip(-600 + i * 80, -h / 2, 80 * p, h, () => draw(two, 1 + 0.15 * (1 - p)));
      break;
    case 1:
      for (let i = 0; i < 8; i++) {
        const r = (Math.hypot(600, h / 2) + 180) * p - i * 25;
        if (r <= 0) continue;
        c.save();
        c.beginPath();
        c.arc(0, 0, r, 0, tau);
        c.clip();
        draw(two, i < 7 ? 1 + 0.025 * (7 - i) : 1);
        c.restore();
      }
      break;
    case 2:
      for (let j = 0; j < 5; j++)
        for (let i = 0; i < 8; i++) {
          const t = Math.min(1, Math.max(0, 1.65 * p - (0.65 * (i + j)) / 11));
          clip(i * 150 - 600, (j * h) / 5 - h / 2, 150, h / 5, () =>
            draw(two, 1, 0, (1 - t) * (j % 2 ? 1 : -1) * h),
          );
        }
      break;
    case 3: {
      const pts = seq(91, (i) => [-680 + p * 1360 + 90 * hash(i), h * (i / 90 - 0.5)]);
      f.line([[-600, -h / 2], ...pts, [-600, h / 2]], "#fff0d7", 10);
      c.clip();
      draw(two);
      break;
    }
    case 4:
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        c.moveTo(0, 0);
        c.arc(0, 0, Math.hypot(600, h / 2), (i * tau) / 10, ((i + p) * tau) / 10);
        c.closePath();
      }
      c.clip();
      draw(two);
      break;
    case 5:
      for (let i = -2; i <= 2; i++) {
        const x = (i - p) * 675;
        clip(x - 327, -h / 2, 654, h, () => draw(i % 2 ? two : one, 1, x));
        box(x - 345, -h / 2, 18, h, "#111");
        for (let j = 0; j < 16; j++) box(x - 342, (j * h) / 16 - h / 2, 10, 15, "#eee");
      }
      break;
    case 6:
      c.beginPath();
      for (let i = -5; i <= 5; i++)
        for (let j = -8; j <= 8; j++) {
          const x = i * 150,
            y = j * 150,
            a = 150 * p;
          c.moveTo(x - a, y);
          c.lineTo(x, y - a);
          c.lineTo(x + a, y);
          c.lineTo(x, y + a);
          c.closePath();
        }
      c.clip();
      draw(two);
      break;
    case 7:
      for (let i = 0; i < 42; i++) {
        const x = (i * 1200) / 42 - 600,
          w = ((0.5 + 0.5 * sin(q + i * 0.08)) * 1200) / 42;
        clip(x, -h / 2, w, h, () => draw(two, 1.25, 90 * sin(q + i * 0.11)));
      }
  }
}
