import { PI, cos, sin, seq, bold, tall, book } from "./kit";
import type { Rig } from "./motionRig";
import { cinemaPair } from "./print";
function polygon(f: Rig, n: number, r: number, ink: string, ratio = 1) {
  f.line(
    seq(n * 2, (j) => {
      const a = (PI * j) / n;
      const w = j % 2 ? r * ratio : r;
      return [w * sin(a), -w * cos(a)];
    }),
    ink,
    0,
    true,
  );
}
export function album(f: Rig) {
  const { c, a, k, fg, bg, hot, id, field, seat, troupe, at, h, p, r, box } = f;
  const images = f.photos ?? cinemaPair(id);
  const draw = (img: HTMLImageElement, w: number, b: number) => {
    const z = Math.max(w / img.width, b / img.height);
    c.drawImage(img, (-z * img.width) / 2, (-z * img.height) / 2, z * img.width, z * img.height);
  };
  const lens = f.family === 6;
  if (lens) {
    draw(images[0], 1200, h);
    c.globalAlpha = 0.3;
    box(-600, -h / 2, 1200, h, bg);
    c.globalAlpha = 1;
  }
  troupe((i, n) => {
    const { x, y, size, spin } = seat(i),
      m = field(i, n);
    const s = size * 0.96;
    const dx = x + m.x * 0.28 * s + [0, r * 0.25 * m.g, 270 * (p - 0.5) * m.s, 0, 0][a];
    const dy =
      y + s * 0.31 * m.y + [0, -0.3 * s * Math.abs(sin(m.phase)), 0, 0, 0.32 * s * cos(m.phase)][a];
    const angle =
      spin + m.turn * 0.27 + [0.18 * sin(m.phase), 0.3 * m.g, 0.02, a === 3 ? m.phase : 0, 0][a];
    at(
      dx,
      dy,
      () => {
        if (lens) {
          const n = [36, 6, 12, 4, 40, 3, 8, 13, 4, 36][k],
            aspect = [1, 1, 0.52, 1, 0.74, 1, 1, 0.9, 1.31, 1][k];
          c.beginPath();
          for (let j = 0; j < 2 * n; j++) {
            const theta = (j * PI) / n,
              l = s * (j % 2 && k === 7 ? 0.32 : 0.55);
            c.lineTo(l * sin(theta), l * cos(theta) * aspect);
          }
          c.closePath();
          c.lineWidth = 8;
          c.strokeStyle = hot;
          c.stroke();
          c.clip();
          c.rotate(-angle);
          c.translate(-dx * (a === 4 ? 0.8 : 1) + m.x * 76, -dy + m.y * 99);
          draw(images[1], 1200 * (1.24 + 0.35 * Math.abs(m.g)), h * (1.25 + 0.32 * f.p));
        } else {
          box(-s * 0.5, -s * 0.6, s, 1.2 * s, i % 2 ? fg : hot);
          f.clip(-s * 0.46, -s * 0.56, s * 0.92, s, () =>
            draw(images[i % 2], s, s * (1.2 + 0.2 * m.g)),
          );
          f.label("Nº " + (i + 1), 0, s * 0.515, s * 0.08, bg);
        }
      },
      angle,
      (1 + 0.21 * m.g) * (a === 3 ? 0.35 + 0.6 * Math.abs(cos(m.phase)) : 1),
      1 + m.g * 0.15,
    );
  });
}
export function merchandise(f: Rig) {
  const { c, a, k, fg, bg, hot, field, seat, troupe, at, box, dot, text, textBox, family, q } = f;
  troupe((i, n) => {
    const { x, y, size, spin } = seat(i),
      m = field(i, n),
      u = m.u;
    const X =
      x +
      size *
        (m.x * 0.21 + [0.08 * cos(q), 0, 0.28 * m.g, 0.12 * sin(m.phase), 0.23 * cos(q + u)][a]);
    const Y =
      y + size * (m.y * 0.24 + [0, 0.21 * sin(m.phase), -0.16 * m.g, 0.24 * m.s, 0.11 * cos(q)][a]);
    const tilt =
      spin + 0.24 * m.turn + [0.42 * sin(m.phase), 0, 0.43 * m.g, m.phase, 0.62 * cos(m.phase)][a];
    const zoom = (size / 200) * (1 + 0.11 * m.g);
    const ink = i % 2 ? fg : hot,
      accent = i % 2 ? hot : fg;
    at(
      X,
      Y,
      () => {
        if (family === 7) {
          at(
            65 + 28 * sin(m.phase),
            0,
            () => {
              dot(0, 0, 85, "#161619");
              for (let l = 0; l < 8; l++) {
                c.beginPath();
                c.arc(0, 0, 40 + 5 * l, 0.15, 5.8);
                c.strokeStyle = "#555";
                c.lineWidth = 1;
                c.stroke();
              }
              dot(0, 0, 29, ink);
              dot(0, 0, 6, bg);
              dot(0, 16, 4, bg);
            },
            q + m.turn,
          );
          box(-99, -86, 172, 172, ink);
          at(-13, 8, () => polygon(f, 3 + k, 59, accent, 0.36 + 0.25 * m.g), m.phase);
          textBox(text, -13, -60, 151, 29, bg, tall);
          box(-87, 68, 140, 3, bg);
        } else if (family === 8) {
          const w = 56 + 6 * (k % 3);
          c.beginPath();
          c.roundRect(-w, -108, 2 * w, 216, 18);
          c.fillStyle = ink;
          c.fill();
          box(-w + 6, -112, w * 2 - 12, 9, accent);
          box(-w + 6, 103, w * 2 - 12, 8, accent);
          for (let j = 0; j < 4; j++) box(-w, 36 + 11 * j, 2 * w, 3 + j, bg);
          at(8 * m.x, -47, () => polygon(f, 4 + k, 33, bg, 0.65), m.phase);
          textBox(text, 0, 9, w * 1.8, 31, bg, bold);
          const shine = c.createLinearGradient(-w, 0, w, 0);
          for (const [v, tone] of [
            [0, "#0005"],
            [0.29 + 0.12 * m.x, "#fff6"],
            [0.54, "#fff0"],
            [1, "#0006"],
          ] as const)
            shine.addColorStop(v, tone);
          c.fillStyle = shine;
          c.fillStyle = shine;
          c.fillRect(-w, -95, w * 2, 190);
        } else {
          polygon(f, 10 + k * 2, 99, ink, 0.81 + 0.07 * m.g);
          dot(0, 0, 74, bg);
          dot(0, 0, 69, ink);
          textBox(text, 0, 0, 121, 47, bg, k % 2 ? book : tall);
          for (const j of [-1, 1]) at(0, 44 * j, () => polygon(f, 5, 15, bg, 0.38), m.phase);
        }
      },
      tilt,
      zoom,
    );
  });
}
