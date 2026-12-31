import { relief } from "../meridian/motion.ts";
import { type Exhibition as Edition, defaultDials } from "./catalog.ts";
const { cos, sin, PI, floor, sqrt } = Math,
  tau = 2 * PI;
export function paint(
  canvas: HTMLCanvasElement,
  s: Edition,
  p = 0,
  time = 0,
  d = defaultDials,
  pan = 0,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.width,
    h = canvas.height,
    small = w < 480,
    scale = Math.min(w, h) / 970;
  const { look, style: k, seed } = s;
  const [depth, phase, layers, tone, tempo, trail, grid, mirror, scatter, focus, orbit, line] =
    d.map((n) => n / 100);
  const t = time * (0.18 + tempo * 0.95) + p * 0.87 + seed * 16 + phase * 5 + tempo;
  const twist = (orbit - 0.5) * tau * 0.94 + sin(t * 0.52) * 0.22 + pan * 0.33 + p * 0.24;
  const density = floor((small ? 32 : 62) * (0.52 + layers * 0.69 + grid * 0.21));
  const steps = floor((small ? 64 : 118) * (0.64 + grid * 0.8));
  const bend = 2 + (s.subject % 6),
    bloom = 3 + (s.subject % 9),
    width = 0.52 + line * 1.5;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.translate(w / 2, h / 2);
  ctx.scale(scale, scale);
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, 160 + focus * 539, 0, tau);
  ctx.clip();
  ctx.lineWidth = 2;
  ctx.strokeStyle = look.fg + "44";
  ctx.stroke();
  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 500);
  glow.addColorStop(0, look.accent + "39");
  glow.addColorStop(1, look.second + "00");
  ctx.fillStyle = glow;
  ctx.fillRect(-525, -525, 1050, 1050);
  ctx.rotate(twist);
  const palette = ctx.createLinearGradient(-300, -330, 320, 320);
  palette.addColorStop(0, look.second);
  palette.addColorStop(0.08 + 0.8 * tone, look.accent);
  palette.addColorStop(1, look.fg);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  function render(copy: boolean) {
    if (!ctx) return;
    for (let j = 0; j < density; j++) {
      const f = j / (density - 1),
        v = (f - 0.5) * 2,
        b = f * tau;
      const drift = sin(j * 181.57 + seed) * scatter ** 2 * 250,
        drop = cos(j * 41.2) * scatter ** 2 * 250;
      const q = 0.86 + depth * 0.29;
      ctx.globalAlpha = (copy ? mirror * 0.35 : 1) * (0.45 + 0.54 * cos(v * 1.55));
      ctx.fillStyle = ctx.strokeStyle = j % 17 === 1 ? look.fg : palette;
      ctx.lineWidth = width * (j % 9 === 0 ? 2.5 : 1);
      ctx.beginPath();
      if (k === 4) {
        // A phyllotactic spiral of individually bowed petals.
        const angle = j * 2.399963 + t * 0.19,
          dist = 390 * sqrt(f),
          r = 18 + f * 52;
        ctx.save();
        ctx.translate(dist * cos(angle) * q + drift, dist * sin(angle) + drop);
        ctx.rotate(angle + 0.66 * sin(3 * f + t));
        ctx.scale(0.5 + trail, 1);
        ctx.moveTo(-r, 0);
        ctx.bezierCurveTo(-0.3 * r, -r * q, 1.5 * r, -r * 0.3, r, 0);
        ctx.quadraticCurveTo(-r * 0.5, r, -r, 0);
        ctx.fillStyle = j % 7 === 0 ? look.second : j % 4 === 1 ? look.bg : look.accent;
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-r, 0);
        ctx.lineTo(r, 0);
        ctx.strokeStyle = look.bg;
        ctx.stroke();
        ctx.restore();
        continue;
      }
      if (k === 3) {
        const r = 88 + 340 * f;
        ctx.save();
        ctx.translate(drift + 35 * cos(t + v), drop + v * 44);
        ctx.rotate(f * PI + t * 0.3 + sin(b + t) * 0.36);
        ctx.ellipse(
          0,
          0,
          r,
          r * (0.22 + depth * 0.47),
          0,
          -t * 0.2,
          -t * 0.2 + tau * (0.44 + trail * 0.56),
        );
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(
          r * cos(t * 0.45 + b),
          r * (0.22 + depth * 0.47) * sin(t * 0.45 + b),
          j % 8 === 0 ? 9 : 2.3,
          0,
          tau,
        );
        ctx.fill();
        ctx.restore();
        continue;
      }
      for (let i = 0; i <= steps; i++) {
        const u = i / steps,
          a = tau * u,
          x = (u - 0.5) * 2;
        let X = 0,
          Y = 0,
          Z = 0;
        if (k === 0) {
          X = x * 420;
          Y = v * 284 + 90 * sin(x * 3.7 + t + v * 3) + 44 * cos(x * bend + v * 4 + t * 0.7);
          Z = 0.6 * cos(x * 4 + v * 5 + t);
        } else if (k === 1) {
          const r = 240 + 92 * v + 71 * sin(a * bend + v * 3 + t) + 36 * cos(3 * a - b + t * 0.5);
          X = r * cos(a);
          Y = r * sin(a);
          Z = sin(3 * a + b + t);
        } else if (k === 2) {
          const r = 260 + v * 159;
          const n = 5 + (s.subject % 5),
            a0 = (floor(u * n) / n) * tau + b * 0.18 + t * 0.17;
          const frac = u * n - floor(u * n);
          X = r * (cos(a0) * (1 - frac) + cos(a0 + tau / n) * frac);
          Y = r * (sin(a0) * (1 - frac) + sin(a0 + tau / n) * frac);
          Z = 0.44 * cos(b + t + a * 3);
        } else if (k === 5) {
          X = x * 433;
          Y =
            302 * v +
            Math.tanh(sin(x * 6 + t + v * 2) * 8) * 54 * cos(v * 3 + t * 0.6) +
            18 * sin(v * 12 + t);
          Z = 0.29 * cos(a + t);
        } else if (k === 6) {
          const radius = 260 + sin(a * 3 + t) * 80 + v * 51 * cos(a * 2 + t);
          X = radius * cos(a * 2) + v * 68 * sin(a + t);
          Y = radius * sin(a * 3 + t * 0.34) + v * 60;
          Z = 0.55 * sin(a * 5 + t);
        } else if (k === 7) {
          const r =
            (42 + 370 * f) * (1 + 0.096 * cos(a * bloom + t) + 0.08 * sin(3 * a - t + v * 4));
          X = r * cos(a) + 55 * cos(b + t);
          Y = r * sin(a) * 0.88 + 65 * sin(t + v * 1.5);
          Z = 0.49 * sin(b + a * 2);
        } else if (k === 8) {
          const ang = a + f * 3 + t * 0.29;
          const radial = 355 * sqrt(1 - v * v) + 19 * sin(ang * bend + t + b);
          X = radial * cos(ang);
          Y = radial * sin(ang) * 0.49 + v * 303;
          Z = sin(ang) * sqrt(1 - v * v);
        } else {
          X = x * 326 + 63 * sin(v * 5 + x * 3 + t);
          Y = v * 328 + 62 * cos(x * 5 - v * 2 + t);
          Z = 0.68 * cos(v * 3 + x * 2 + t);
        }
        const lens = q / (1 - 0.27 * depth * Z);
        X = X * lens + drift;
        Y = Y * lens + drop;
        if (k === 8 || k === 9) {
          if ((j + i) % 3 === 0 && k === 8) continue;
          const r = (k === 9 ? 1.35 : 1) * (width + 0.9) * (1 + 0.72 * Z);
          ctx.moveTo(X + r, Y);
          ctx.arc(X, Y, r, 0, tau);
          continue;
        }
        if (i === 0 || ((k === 0 || k === 5) && i % 17 > 12 + trail * 5)) ctx.moveTo(X, Y);
        else ctx.lineTo(X, Y);
      }
      if (k === 8 || k === 9) ctx.fill();
      else ctx.stroke();
    }
  }
  if (k >= 10) relief(ctx, s, t, d, small);
  else {
    ctx.save();
    ctx.scale(-1, 1);
    ctx.rotate(0.8 + mirror);
    render(true);
    ctx.restore();
    render(false);
  }
  ctx.globalAlpha = 0.53;
  ctx.strokeStyle = look.fg;
  ctx.lineWidth = 1;
  for (let i = 0; i < Math.floor(30 + trail * 138); i++) {
    const a = i * 2.399963 + t * 0.24,
      r = 409 + 47 * sin(i * 43.3 + t * 0.24);
    ctx.beginPath();
    ctx.moveTo(cos(a) * r, sin(a) * r);
    ctx.lineTo(cos(a) * (r + 4), sin(a) * (r + 4));
    ctx.stroke();
  }
  ctx.restore();
}
