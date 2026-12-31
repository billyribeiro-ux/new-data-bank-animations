import type { Exhibition } from "../overture/catalog.ts";
const { PI, sin, cos, sqrt, abs, pow } = Math,
  T = PI * 2;
// Draw in a common 970-unit artboard after applying the camera and aperture.
export function relief(
  c: CanvasRenderingContext2D,
  s: Exhibition,
  t: number,
  d: number[],
  small: boolean,
) {
  const [depth, , layers, tone, , trail, grid, mirror, scatter, , , line] = d.map((n) => n / 100);
  const { look: a, style: k, seed } = s;
  const N = Math.floor((small ? 30 : 52) * (0.56 + 0.63 * layers + 0.35 * grid));
  const pigment = c.createLinearGradient(-310, -248, 300, 300);
  pigment.addColorStop(0, a.second);
  pigment.addColorStop(0.12 + 0.76 * tone, a.accent);
  pigment.addColorStop(1, a.fg);
  c.lineWidth = 0.65 + line * 2.65;
  c.lineCap = "round";
  const tilt = 0.4 * sin(t * 0.3) + 0.21 * mirror;
  function circle(x: number, y: number, r: number) {
    c.beginPath();
    c.arc(x, y, Math.max(0.01, r), 0, T);
  }
  function point(i: number) {
    return sin(i * 46.357 + seed * 347) * scatter ** 2 * 225;
  }
  c.save();
  c.rotate(tilt);
  c.scale(0.88 + 0.22 * depth, 0.87 + 0.25 * trail);
  for (let j = 0; j < N; j++) {
    const u = j / (N - 1),
      v = 2 * u - 1,
      b = T * u,
      phase = t + b * (2 + seed * 3),
      x = point(j),
      y = point(j + N);
    c.save();
    c.translate(x, y);
    c.globalAlpha = 0.55 + 0.42 * sin(PI * u);
    c.strokeStyle = pigment;
    c.fillStyle = pigment;
    if (k === 10) {
      // Lit faces of a twisting bank of vertical blades.
      const width = 760 / N,
        θ = phase * 0.8,
        axis = v * 353;
      const top = 300 * sqrt(1 - v * v * 0.9),
        dx = width * cos(θ),
        dy = width * depth * sin(θ);
      c.translate(axis, 46 * sin(θ));
      c.rotate(0.13 * sin(t + v * 2));
      c.beginPath();
      c.moveTo(-dx, -top);
      c.lineTo(dx, -top + dy);
      c.lineTo(dx, top + dy);
      c.lineTo(-dx, top);
      c.closePath();
      c.fill();
      c.strokeStyle = a.fg;
      c.stroke();
    } else if (k === 11) {
      const h = 78 + 235 * pow(0.5 + 0.5 * sin(phase), 2) + 165 * (1 - v * v),
        base = 135 + 79 * sin(2 * b + t * 0.42);
      c.translate(v * 345, base);
      c.rotate(v * 0.32);
      c.beginPath();
      c.moveTo(-27, 0);
      c.lineTo(16, -h);
      c.lineTo(31, 10);
      c.lineTo(0, 55);
      c.closePath();
      c.fill();
      c.strokeStyle = a.bg;
      c.stroke();
      c.beginPath();
      c.moveTo(16, -h);
      c.lineTo(0, 55);
      c.stroke();
    } else if (k === 12) {
      c.rotate(j * 2.399963 + t * 0.22);
      c.translate(320 * sqrt(u), 0);
      c.rotate(phase * 0.3);
      const w = 34 + 73 * u;
      c.beginPath();
      c.moveTo(-w, 0);
      c.bezierCurveTo(-w, -w, w, -w, w, 0);
      c.bezierCurveTo(0.36 * w, 0.36 * w, -w, 0, -w, 0);
      c.fill();
      c.strokeStyle = a.fg;
      c.stroke();
    } else if (k === 13) {
      const yy = 410 - 820 * ((j * 0.61803 + t * 0.048) % 1),
        xx = sin(j * 13.87 + t * 0.19) * (195 + 100 * u),
        r = 11 + 78 * pow((j * 1.293) % 1, 2);
      const shine = c.createRadialGradient(xx - r * 0.3, yy - r * 0.4, 1, xx, yy, r);
      shine.addColorStop(0, a.fg);
      shine.addColorStop(0.18, a.accent + "99");
      shine.addColorStop(0.72, a.bg + "55");
      shine.addColorStop(1, a.second);
      circle(xx, yy, r);
      c.fillStyle = shine;
      c.fill();
      c.stroke();
    } else if (k === 14) {
      const r = 115 + u * 294;
      c.rotate((1 + 0.1 * cos(b)) * phase * 0.65);
      c.beginPath();
      c.arc(0, 0, r, 0, PI * (1.1 + 0.63 * sin(t + b)));
      c.stroke();
      circle(r, 0, j % 5 === 0 ? 13 : 4);
      c.fill();
      if (j === N - 1) {
        circle(0, 0, 108);
        c.fillStyle = a.fg;
        c.fill();
        circle(53 * cos(t), 0, 94);
        c.fillStyle = a.bg;
        c.fill();
      }
    } else if (k === 15) {
      const col = 345 * v,
        drop = 150 + 148 * sin(phase);
      c.beginPath();
      c.moveTo(col, -315);
      c.quadraticCurveTo(col + 68 * sin(t + b), drop, col + 64 * cos(phase), drop + 75);
      c.stroke();
      circle(col + 64 * cos(phase), drop + 75, 9 + 8 * sin(PI * u));
      c.fill();
    } else if (k === 16) {
      c.translate(0, v * 268);
      c.beginPath();
      for (let i = 0; i <= 90; i++) {
        const w = i / 90;
        const z = 92 * sin(w * 7 + v * 3 + t) + 58 * cos(w * 13 + t * 0.6 - v * 4);
        c.lineTo(w * 800 - 400, z);
      }
      c.lineTo(400, 520);
      c.lineTo(-400, 520);
      c.closePath();
      c.fillStyle = a.bg;
      c.fill();
      c.stroke();
    } else if (k === 17) {
      c.rotate(b);
      c.beginPath();
      c.moveTo(56, 0);
      for (let i = 1; i <= 35; i++) {
        const w = i / 35;
        c.lineTo(
          56 + w * 342,
          Math.sin(w * PI) * (102 * sin(w * 6 + phase) + 30 * sin(i * 3.34 + j + t * 2)),
        );
      }
      c.stroke();
      circle(398, 0, 3);
      c.fill();
    } else if (k === 18) {
      c.rotate(b + 0.23 * sin(t));
      const r = 300 + 86 * sin(phase),
        arc = PI / N;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(r * cos(-arc), r * sin(-arc));
      c.lineTo(r + 45, 0);
      c.lineTo(r * cos(arc), r * sin(arc));
      c.closePath();
      if (j % 2) c.fillStyle = a.bg;
      c.fill();
      c.stroke();
    } else {
      for (let i = 0; i < N; i++) {
        const w = (i / (N - 1)) * 2 - 1,
          dist = sqrt(v * v + w * w);
        if (dist > 1) continue;
        const wave = sin(phase + w * 7) * 0.45 + 0.55 * cos(12 * dist - t);
        const size = (685 / N) * (0.13 + 0.46 * abs(wave)) * (1 - dist * 0.31);
        c.fillRect(v * 384 - size / 2, w * 384 - size / 2, size, size);
      }
    }
    c.restore();
  }
  c.restore();
}
