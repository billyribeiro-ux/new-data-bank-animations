import { hash } from "./catalog";
export function brush(c: CanvasRenderingContext2D, seed: number) {
  let state = seed;
  const r = () => {
    state = hash(state + 7321);
    return state / 4294967296;
  };
  type Paint = string | CanvasGradient;
  function fill(v: Paint) {
    c.fillStyle = v;
    c.fill();
  }
  function rect(x: number, y: number, w: number, h: number, v: Paint) {
    c.fillStyle = v;
    c.fillRect(x, y, w, h);
  }
  function oval(x: number, y: number, w: number, h: number, v: Paint, a = 0) {
    c.beginPath();
    c.ellipse(x, y, w, h, a, 0, Math.PI * 2);
    fill(v);
  }
  function path(points: number[], closed = false) {
    c.beginPath();
    c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    if (closed) c.closePath();
  }
  function line(v: Paint, w: number, ...points: number[]) {
    path(points);
    c.lineWidth = w;
    c.strokeStyle = v;
    c.stroke();
  }
  function poly(v: Paint, ...points: number[]) {
    path(points, true);
    fill(v);
  }
  function svg(v: Paint, d: string) {
    c.fillStyle = v;
    c.fill(new Path2D(d));
  }
  function gradient(y: number, b: number, ...colors: string[]) {
    const x = c.createLinearGradient(0, y, 0, b);
    colors.forEach((v, i) => x.addColorStop(i / (colors.length - 1), v));
    return x;
  }
  function at(x: number, y: number, a: number, s: number, draw: () => void) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.scale(s, s);
    draw();
    c.restore();
  }
  return { c, r, fill, rect, oval, line, poly, svg, gradient, at };
}
export type Pen = ReturnType<typeof brush>;
