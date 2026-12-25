import { inks, type Study } from "./catalog";
export const tau = Math.PI * 2;
export const { cos, sin, PI, abs } = Math;
export const clamp = (p: number) => Math.min(1, Math.max(0, p));
export const wrap = (p: number, n = 1) => ((p % n) + n) % n;
export function hash(n: number) {
  return wrap(sin(n * 127.1 + 31.27) * 43758.5453);
}
export const bold = '400 100px "Archivo Black"';
export const tall = '700 100px "Barlow Condensed"';
export const book = '400 100px "Instrument Serif"';
export const mono = '400 100px "Space Mono"';
export function frame(
  c: CanvasRenderingContext2D,
  study: Study,
  p: number,
  phrase: string,
  palette: number,
  photos?: HTMLImageElement[],
) {
  const { width, height } = c.canvas;
  const w = 1200,
    h = (w * height) / width;
  c.setTransform(width / w, 0, 0, width / w, width / 2, height / 2);
  const [bg, fg, hot] = inks(study, palette);
  c.fillStyle = bg;
  c.fillRect(-w / 2, -h / 2, w, h);
  c.textAlign = "center";
  c.textBaseline = "alphabetic";
  c.lineJoin = "round";
  c.lineCap = "round";
  const text = phrase.trim() || study.copy;
  const chars = Array.from(text);
  function at(x: number, y: number, fn: () => void, angle = 0, sx = 1, sy = sx) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(sx, sy);
    fn();
    c.restore();
  }
  function box(x: number, y: number, b: number, l: number, tone = fg) {
    c.fillStyle = tone;
    c.fillRect(x, y, b, l);
  }
  function clip(x: number, y: number, b: number, l: number, fn: () => void) {
    c.save();
    c.beginPath();
    c.rect(x, y, b, l);
    c.clip();
    fn();
    c.restore();
  }
  function textBox(
    s: string,
    x: number,
    y: number,
    b: number,
    l: number,
    col = fg,
    font = bold,
    outline = 0,
  ) {
    if (!s.trim() || b <= 0 || l <= 0) return;
    c.save();
    c.font = font;
    const m = c.measureText(s);
    const left = m.actualBoundingBoxLeft,
      right = m.actualBoundingBoxRight;
    const top = m.actualBoundingBoxAscent,
      bot = m.actualBoundingBoxDescent;
    c.translate(x, y);
    c.scale(b / Math.max(1, left + right), l / Math.max(1, top + bot));
    if (outline) {
      c.lineWidth = outline;
      c.strokeStyle = col;
      c.strokeText(s, (left - right) / 2, (top - bot) / 2);
    } else {
      c.fillStyle = col;
      c.fillText(s, (left - right) / 2, (top - bot) / 2);
    }
    c.restore();
  }
  function label(s: string, x: number, y: number, size: number, tone = fg, font = mono) {
    c.save();
    c.font = font.replace("100px", size + "px");
    c.fillStyle = tone;
    c.textBaseline = "middle";
    c.fillText(s, x, y);
    c.restore();
  }
  function dot(x: number, y: number, r: number, tone = fg) {
    c.beginPath();
    c.arc(x, y, Math.max(0.01, r), 0, tau);
    c.fillStyle = tone;
    c.fill();
  }
  function line(points: number[][], tone = fg, size = 3, fill = false) {
    c.beginPath();
    for (const [x, y] of points) c.lineTo(x, y);
    if (fill) {
      c.fillStyle = tone;
      c.fill();
    } else {
      c.strokeStyle = tone;
      c.lineWidth = size;
      c.stroke();
    }
  }
  const v = Math.min(1, h / 740);
  return {
    c,
    p,
    q: p * tau,
    slot: study.slot,
    id: study.id,
    bg,
    fg,
    hot,
    w,
    h,
    v,
    r: Math.min(500, h * 0.41),
    text,
    chars,
    photos,
    at,
    box,
    clip,
    textBox,
    label,
    dot,
    line,
  };
}
export type Frame = ReturnType<typeof frame>;
export const seq = (n: number, fn: (i: number) => number[]) =>
  Array.from({ length: n }, (_, i) => fn(i));
