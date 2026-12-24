import { stagger } from "animejs";
import { cubicBezier } from "motion";
import { easeElasticOut, easeBounceOut, easeCubicInOut } from "d3-ease";
import { interpolateNumber } from "d3-interpolate";
import { svgPathProperties } from "svg-path-properties";
import {
  type Frame,
  bold,
  book,
  tall,
  mono,
  sin,
  cos,
  PI,
  tau,
  abs,
  clamp,
  wrap,
  hash,
} from "./kit";

export function headlines(f: Frame) {
  const { slot, c, h, p, q, text, fg, bg, hot, textBox, at, clip, box } = f;
  const stripe = (y: number, pitch: number, x: number, colour: string, outline = false) => {
    for (let k = -1; k <= 1; k++)
      textBox(
        text,
        (k + wrap(x + 0.5) - 0.5) * 945,
        y,
        906,
        pitch * 0.87,
        colour,
        tall,
        outline ? 1.2 : 0,
      );
  };
  switch (slot) {
    case 0: {
      const pitch = h / (h > 950 ? 5 : 3);
      for (let i = 0; i < Math.round(h / pitch); i++) {
        const even = i % 2 === 0;
        const x = (p - 0.5) * (even ? -1.4 : 1.4);
        const y = pitch * (i + 0.5) - h / 2;
        for (let k = -1; k <= 1; k++) {
          const dx = (k + x) * 1180;
          textBox(text, dx, y, 1028, pitch * 0.86, even ? fg : hot, bold);
          at(
            dx + 589,
            y,
            () => {
              for (let j = 0; j < 8; j++) {
                c.rotate(PI / 8);
                box(-52, -6, 104, 12, even ? hot : fg);
              }
            },
            q,
          );
        }
      }
      break;
    }
    case 1:
      for (let j = -2; j <= 2; j++)
        stripe(j * h * 0.225, h * 0.22, p * (j * 0.48 - 1.25), j === 0 ? hot : fg, j !== 0);
      break;
    case 2:
      for (let j = -2; j <= 2; j++) {
        const col = j % 2 === 0 ? fg : hot;
        at(
          j * 237,
          0,
          () => {
            for (let k = -1; k <= 1; k++)
              textBox(
                text,
                (k + wrap(p * (j % 2 === 0 ? 1 : -1) + j * 0.2) - 0.5) * h,
                0,
                h * 0.95,
                202,
                col,
                tall,
              );
          },
          -PI / 2,
        );
      }
      break;
    case 3:
      for (let i = 0; i < 12; i++) {
        clip(-600 + i * 100, -h / 2, 100, h, () => {
          for (let j = -1; j <= 1; j++)
            textBox(
              text,
              0,
              h * (j + 0.25 * sin(i * 0.95 + q)),
              1110,
              h * 0.66,
              i % 3 === 0 ? hot : fg,
              tall,
            );
        });
      }
      break;
    case 4:
      for (let i = 10; i >= 0; i--) {
        const depth = (i + 1 - p) / 11,
          scale = 0.035 + 2.45 * (1 - depth) ** 3;
        textBox(text, 0, 35 * scale, 1000 * scale, h * 0.44 * scale, i % 2 ? fg : hot, bold, 1.4);
      }
      break;
    case 5:
      for (let j = -1; j <= 1; j++)
        at(0, j * h * 0.295, () => {
          const tilt = 0.23 * sin(q + j);
          c.transform(1, tilt, 0, 1, 0, 0);
          box(-810, -h * 0.145, 1620, h * 0.29, j ? fg : hot);
          stripe(0, h * 0.27, (j === 0 ? 1 : -1) * p, bg);
        });
      break;
    case 6:
      for (let i = -4; i <= 4; i++) {
        const a = (i + wrap(p * 3) - 0.5) * 0.48;
        if (abs(a) > 1.56) continue;
        c.globalAlpha = Math.max(0.12, cos(a));
        textBox(
          text,
          0,
          h * 0.465 * sin(a),
          920 + 160 * cos(a),
          h * 0.19 * cos(a),
          abs(a) < 0.32 ? hot : fg,
          tall,
        );
      }
      c.globalAlpha = 1;
      break;
    case 7:
      at(
        0,
        0,
        () => {
          for (let i = -5; i <= 5; i++) {
            const y = i * 193;
            box(-1500, y - 96, 3000, 189, i % 2 === 0 ? fg : hot);
            stripe(y, 168, p * (i % 2 ? 1 : -1) + 0.17 * i, bg);
          }
        },
        -0.32,
      );
  }
}
const delays = new Map<string, number[]>();
function staggerTimes(n: number, center: boolean) {
  const key = n + "-" + center;
  if (!delays.has(key)) {
    const staggerFn = stagger([0, 0.49], { from: center ? "center" : "first" });
    const list = Array.from({ length: n }, () => ({}));
    delays.set(
      key,
      list.map((x, i) => staggerFn(x, i, list)),
    );
  }
  return delays.get(key)!;
}
export function characters(f: Frame) {
  const { chars, c, h, v, fg, bg, hot, p, q, slot, at, textBox, box, line } = f;
  const n = chars.length,
    step = 1080 / n,
    high = Math.min(h * 0.56, step * 2);
  const offsets = staggerTimes(n, slot === 0 || slot === 3);
  const pulse = 1 - abs(2 * p - 1);
  for (let i = 0; i < n; i++) {
    const glyph = chars[i],
      x = (i - (n - 1) / 2) * step;
    const t = clamp((p - offsets[i]) / 0.51);
    const draw = (colour = fg, outline = 0) =>
      textBox(glyph, 0, 0, step * 0.85, high, colour, tall, outline);
    at(x, 0, () => draw(fg, 1));
    switch (slot) {
      case 0: {
        const rise = easeElasticOut(t);
        at(
          x,
          (1 - rise) * h * 0.41,
          () => draw(i % 2 ? fg : hot),
          (1 - rise) * 0.55,
          0.4 + 0.6 * rise,
        );
        break;
      }
      case 1:
        at(
          x,
          (t * t - 1) * h * 0.65,
          () => {
            box(-step * 0.49, -high * 0.62, step * 0.98, high * 1.24, i % 2 ? hot : fg);
            draw(bg);
          },
          (1 - t) * 0.24,
        );
        break;
      case 2:
        at(
          x,
          high / 2,
          () => at(0, -high / 2, () => draw(hot)),
          0,
          1,
          cos((1 - easeCubicInOut(t)) * PI),
        );
        break;
      case 3:
        at(
          x * (0.28 + 1.45 * (1 - pulse)),
          (1 - pulse) * sin(q + i) * h * 0.24,
          () => draw(hot),
          0,
          0.48 + 0.46 * sin(PI * p),
          1,
        );
        break;
      case 4:
        at(x, 0, () => {
          box(-step * 0.48, -high * 0.65, step * 0.96, high * 1.3, fg);
          at(
            0,
            0,
            () =>
              textBox(t < 0.5 ? String((i + 7) % 10) : glyph, 0, 0, step * 0.75, high, bg, tall),
            0,
            1,
            abs(cos(t * PI)),
          );
          box(-step / 2, -2, step, 4, bg);
        });
        break;
      case 5:
        at(x, h * 0.37 * (easeBounceOut(t) - 1), () => draw(hot));
        line(
          [
            [x - step * 0.42, high * 0.56],
            [x + step * 0.42, high * 0.56],
          ],
          fg,
          3 * v,
        );
        break;
      case 6: {
        const a = (1 - t) * tau + i * 0.6;
        at(
          x * t + 415 * cos(a) * (1 - t),
          h * 0.36 * sin(a) * (1 - t),
          () => draw(i % 2 ? fg : hot),
          -tau * (1 - t),
          0.4 + 0.6 * t,
        );
        break;
      }
      case 7: {
        const caret = Math.floor(p * n);
        if (i < caret) at(x, 0, () => draw());
        if (i === caret) box(x - step * 0.5, -high * 0.57, step * 0.09, high * 1.14, hot);
        if (i > caret) {
          c.globalAlpha = 0.32;
          at(x, 0, () =>
            textBox(
              String.fromCharCode(65 + Math.floor(hash(i + Math.floor(36 * p)) * 26)),
              0,
              0,
              step * 0.68,
              high * 0.6,
              hot,
              mono,
            ),
          );
          c.globalAlpha = 1;
        }
      }
    }
  }
}
const readerEase = cubicBezier(0.18, 0.8, 0.34, 1);
export function reading(f: Frame) {
  const { text, c, p, q, h, fg, bg, hot, slot, clip, textBox, box, at, label } = f;
  const words = text.split(/\s+/);
  const rows: string[][] = [];
  c.font = book;
  const target = h > 960 ? 500 : 800;
  for (const word of words) {
    if (!rows.length || c.measureText([...rows.at(-1)!, word].join(" ")).width > target)
      rows.push([]);
    rows.at(-1)!.push(word);
  }
  const n = rows.length,
    rh = Math.min((h * 0.8) / n, 220),
    size = Math.min(
      180,
      rh * 0.8,
      ...rows.map((row) => 100000 / c.measureText(row.join(" ")).width),
    );
  const selected = Math.min(words.length - 1, Math.floor(p * words.length));
  let idx = 0;
  rows.forEach((row, j) => {
    c.font = book.replace("100px", size + "px");
    const y = (j - (n - 1) / 2) * rh,
      offset = -c.measureText(row.join(" ")).width / 2;
    const t = readerEase(clamp(p * 1.65 - (j / n) * 0.65));
    let x = offset;
    row.forEach((word, k) => {
      const width = c.measureText(word).width,
        advance = c.measureText(word + " ").width;
      const mid = x + width / 2;
      const fill = (col = fg) => label(word, mid, y, size, col, book);
      const a = clamp(p * words.length - idx);
      c.save();
      switch (slot) {
        case 0:
          c.globalAlpha = 0.19 + 0.81 * a;
          fill();
          break;
        case 1:
          clip(-600, y - rh * 0.52, 1200, rh * 1.04, () =>
            at(0, (1 - t) * rh * 0.88, () => fill()),
          );
          break;
        case 2:
          fill();
          if (idx % 3 === 1) {
            const length = width * clamp((p - idx / words.length) * 4);
            box(x, y + rh * 0.38, length, 5, hot);
            if (length > 0) label("✳", x + length, y + rh * 0.38, 28, hot, bold);
          }
          break;
        case 3: {
          const d = abs((n - 1) * p - j);
          c.globalAlpha = Math.max(0.14, 1 - d * 0.86);
          if (d < 0.6) box(x - 3, y - rh * 0.43, width + 7, rh * 0.89, hot);
          fill(d < 0.6 ? bg : fg);
          break;
        }
        case 4:
          at(sin(q + j) * 90, 0, () => {
            for (let l = -1; l <= 1; l++)
              at(0, (l + p - 0.5) * h, () => fill(j % 2 === 0 ? fg : hot));
          });
          break;
        case 5:
          box(x - 5, y - rh * 0.38, (width + 10) * a, rh * 0.82, hot);
          fill();
          break;
        case 6:
          c.globalAlpha = 0.15;
          fill();
          c.globalAlpha = 1;
          if (idx === selected) {
            const frac = wrap(p * words.length);
            textBox(
              word,
              0,
              0,
              Math.min(1050, word.length * 195),
              h * (0.22 + 0.24 * frac),
              hot,
              bold,
            );
          }
          break;
        case 7:
          at(
            mid,
            y,
            () => {
              box(-width / 2 - 3, -rh * 0.38, width + 6, rh * 0.8, idx % 2 === 0 ? fg : hot);
              label(word, 0, 0, size * 0.8, bg, book);
            },
            (hash(idx) - 0.5) * 0.4 * (1 - a) + 0.035 * sin(q + k),
            0.84 + t * 0.14,
          );
      }
      c.restore();
      idx++;
      x += advance;
    });
  });
}
const pathCache = new Map<string, InstanceType<typeof svgPathProperties>>();
export function paths(f: Frame) {
  const { c, slot, text, p, fg, hot, r, label, dot, at } = f;
  const a = Math.round(r * 0.89);
  const shapes = [
    "M" + a + " 0 A" + a + " " + a + " 0 1 1 " + -a + " 0 A" + a + " " + a + " 0 1 1 " + a + " 0",
    "M-690 0Q-510 " + -a * 1.9 + " -345 0T0 0T345 0T690 0",
    "M0 0 C-710 " + -2 * a + " -710 " + 2 * a + " 0 0 C710 " + -2 * a + " 710 " + 2 * a + " 0 0",
    "M-590 0 Q-295 " + -1.55 * a + " 0 0 T590 0",
    "M-740 " + a + " C-280 " + -a * 3 + " 280 " + a * 3 + " 740 " + -a,
    "M-440 " + a + " V0 C-440 " + -a * 1.32 + " 440 " + -a * 1.32 + " 440 0V" + a,
    Array.from({ length: 241 }, (_, i) => {
      const t = i / 240;
      return (
        (i ? "L" : "M") +
        Math.round(cos(t * tau * 2.2) * a * t) +
        " " +
        Math.round(sin(t * tau * 2.2) * a * t)
      );
    }).join(" "),
    "M-475 " + -a + " H475 V" + a + "H-475Z",
  ];
  const d = shapes[slot];
  if (!pathCache.has(d)) {
    if (pathCache.size > 22) pathCache.clear();
    pathCache.set(d, new svgPathProperties(d));
  }
  const path = pathCache.get(d)!,
    len = path.getTotalLength();
  const phrase = Array.from(text + "  ✳  ");
  const count = phrase.length * Math.max(1, Math.round(len / (phrase.length * 54)));
  function run(reverse: boolean) {
    c.save();
    if (reverse) c.scale(1, -1);
    c.lineWidth = 1.4;
    c.strokeStyle = reverse ? hot : fg;
    c.globalAlpha = 0.25;
    c.stroke(new Path2D(d));
    c.globalAlpha = 1;
    for (let i = 0; i < count; i++) {
      const s = wrap(i / count + (reverse ? -p : p)) * len;
      const { x, y } = path.getPointAtLength(s),
        t = path.getTangentAtLength(s);
      const char = phrase[i % phrase.length];
      at(
        x,
        y,
        () => label(char, 0, 0, (len / count) * 1.13, char === "✳" || reverse ? hot : fg, bold),
        Math.atan2(t.y, t.x),
        1,
        reverse ? -1 : 1,
      );
    }
    c.restore();
  }
  run(false);
  if (slot === 3) run(true);
  if (slot === 0) {
    dot(0, 0, r * 0.45, hot);
    label("✳", 0, 0, r * 0.54, fg, bold);
  }
}
export function variable(f: Frame) {
  const { c, p, q, slot, chars, h, fg, bg, hot, text, at, textBox, box } = f;
  const count = chars.length,
    step = 1080 / count;
  const weight = interpolateNumber(100, 1000);
  const type = (t: number) => Math.round(weight(clamp(t))) + ' 100px "Roboto Flex Variable"';
  if (slot === 3 || slot === 6) {
    const n = slot === 6 ? 6 : 5;
    for (let i = 0; i < n; i++) {
      const t = (sin(q + i * 0.9) + 1) / 2,
        y = (i - (n - 1) / 2) * h * 0.17;
      if (slot === 3) textBox(text, 0, y, 650 + t * 390, h * 0.13, i === 2 ? hot : fg, type(t));
      else
        for (let j = 0; j < 3; j++)
          textBox(
            text,
            (j - 1) * 380,
            y,
            345,
            h * 0.129,
            i === j + 1 ? hot : fg,
            type((sin(q + i + j * 2) + 1) / 2),
          );
    }
  } else if (slot === 4) {
    const k = (1 - cos(q)) * 0.5;
    textBox(text, 0, 0, 640 + k * 446, h * (0.36 + 0.33 * k), fg, type(k));
  } else if (slot === 5) {
    const left = 250 + 610 * p;
    box(-555, -h * 0.34, left, h * 0.68, fg);
    textBox(text, -555 + left / 2, 0, left - 50, h * 0.52, bg, type(p));
    textBox(text, left / 2, 0, 1060 - left, h * 0.52, fg, type(1 - p));
  } else if (slot === 7) {
    textBox(text, 0, -h * 0.16, 1010, h * 0.26, fg, type(p));
    for (let i = 0; i < 32; i++) {
      c.save();
      c.globalAlpha = (1 - i / 32) * 0.8;
      f.clip(-600, (h * 0.29 * i) / 32, 1200, (h * 0.29) / 32 + 1, () =>
        at(
          30 * sin(i * 0.37 + q),
          0,
          () => textBox(text, 0, -h * 0.16, 1010, h * 0.26, hot, type(p)),
          0,
          1,
          -1,
        ),
      );
      c.restore();
    }
  } else {
    chars.forEach((ch, i) => {
      const t = (sin(q - i * 0.68) + 1) / 2;
      const size = slot === 1 ? t * 0.66 + 0.18 : 0.58;
      at((i - (count - 1) / 2) * step, 0, () => {
        if (slot === 2) c.transform(1, 0, (t - 0.5) * 0.65, 1, 0, 0);
        textBox(
          ch,
          0,
          0,
          step * 0.85,
          h * size,
          i === Math.round(p * (count - 1)) ? hot : fg,
          type(t),
        );
      });
    });
  }
}
