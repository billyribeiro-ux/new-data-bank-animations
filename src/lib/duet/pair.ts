import type { Renderer, Sample } from "./catalog";
import type { Art } from "../festival/catalog";
const { sin, cos, PI } = Math,
  T = 2 * PI;
// Both sources render live, with independent poses and perspectives.
export function pair(canvas: HTMLCanvasElement, make: (src: HTMLCanvasElement) => Art): Renderer {
  const c = canvas.getContext("2d")!;
  const L = document.createElement("canvas"),
    R = document.createElement("canvas");
  const left = make(L);
  let right: Art;
  try {
    right = make(R);
  } catch (e) {
    left.dispose();
    throw e;
  }
  const draw = ({ s, w, t, p, x, y, level, finish, balance }: Sample) => {
    if (canvas.width !== w || canvas.height !== w) canvas.width = canvas.height = w;
    const [, m, k, r, a] = s.colors;
    const angle = t * 0.47 + p * 0.52,
      turn = sin(angle),
      pulse = cos(angle * 0.72);
    const beat = (p % 64) / 8,
      lead = Math.cos(beat * PI),
      mix = 0.18 * lead + (balance - 0.5) * 0.9;
    const f = {
      w: Math.round(w * 0.78),
      h: Math.round(w * 0.78),
      t,
      x,
      y,
      site: s.lead,
      p: p * 0.52,
      level,
      finish,
    };
    left.draw(f);
    right.draw({ ...f, x: -x, site: s.partner, t: t * 1.13 + 0.5, p: 1.1 - p * 0.34 });
    if (!L.width || !R.width) throw Error("Empty pair");
    c.setTransform(w / 1000, 0, 0, w / 1000, 0, 0);
    c.clearRect(0, 0, 1000, 1000);
    c.translate(500, 500);
    c.save();
    function round(x: number, y: number, rad: number, col: string, h = rad, width = 0) {
      c.beginPath();
      c.ellipse(x, y, rad, h, 0, 0, T);
      if (width) {
        c.strokeStyle = col;
        c.lineWidth = width;
        c.stroke();
      } else {
        c.fillStyle = col;
        c.fill();
      }
    }
    function box(x: number, y: number, W: number, H: number, col: string, radius = 0) {
      c.fillStyle = col;
      c.beginPath();
      c.roundRect(x - W / 2, y - H / 2, W, H, radius);
      c.fill();
    }
    function layer(x: number, y: number, v: number, fn: () => void) {
      c.save();
      c.translate(x, y);
      c.rotate(v);
      fn();
      c.restore();
    }
    function ray(n: number, fn: (i: number) => void, u = 0) {
      for (let i = 0; i < n; i++) layer(0, 0, u + (i * T) / n, () => fn(i));
    }
    function polygon(col: string, ...pts: number[]) {
      c.fillStyle = col;
      c.beginPath();
      for (let n = 0; n < pts.length; n += 2) c.lineTo(pts[n], pts[n + 1]);
      c.fill();
    }
    function field() {
      const shade = c.createLinearGradient(0, -430, 0, 440);
      shade.addColorStop(0, a);
      shade.addColorStop(1, r);
      c.fillStyle = shade;
      c.beginPath();
      c.arc(0, 0, 405, 0, T);
      c.fill();
    }
    function object(isLeft: boolean, X: number, Y: number, D: number, v = 0) {
      const u = angle + (isLeft ? 0 : PI),
        h = sin(u),
        k2 = cos(u);
      // Each path eases in from the midpoint behind the reel transition.
      const reel = Math.floor(Math.round(p) / 64);
      const ramp = Math.min(1, Math.max(0, (p - reel * 64 + 0.5) * 2));
      const pose = (dx: number, dy: number, tilt: number) => {
        X += dx * ramp;
        Y += dy * ramp;
        v += tilt * ramp;
      };
      switch (reel) {
        case 1:
          pose(32 * h, 31 * sin(2 * u), k2 * 0.12);
          break;
        case 2:
          pose(26 * h ** 5, 26 * k2 ** 5, -v);
          break;
        case 3: {
          const jump = (0.5 + 0.5 * h) ** 4;
          pose(9 * k2, 19 - 62 * jump, 0.2 * k2 * jump);
          break;
        }
        case 4:
          pose(-X * 0.34 * turn, -Y * 0.34 * turn, 0.07 * k2);
          break;
        case 5:
          pose(54 * h, 22 * (1 - k2), 0.22 * h);
          break;
        case 6: {
          const gust = sin(angle * 0.85) + 0.25 * sin(4 * u);
          pose(gust * 24, -14 * k2, gust * 0.13);
          break;
        }
        case 7:
          pose(10 * sin(u * 2), 37 * h, -0.18 * h);
          break;
        case 8:
          pose(15 * sin(u * 3), 11 * cos(4 * u), 0.06 * sin(5 * u));
          break;
        case 9:
          pose(k2 * 29, -35 * h, 0.32 * k2);
          break;
      }
      const d = D * (1 + (isLeft ? 1 : -1) * mix * 0.56);
      layer(X + x * (isLeft ? 21 : -13), Y + y * 15 + (isLeft ? turn : pulse) * 16, v, () => {
        c.save();
        c.globalAlpha = 0.23;
        round(0, d * 0.315, d * 0.285, k, d * 0.04);
        c.restore();
        if (s.medium === "2D")
          c.filter = [
            "none",
            "saturate(2.4) contrast(1.1)",
            "invert(1) hue-rotate(155deg)",
            "grayscale(1) contrast(1.4)",
          ][finish];
        c.drawImage(isLeft ? L : R, -d / 2, -d / 2, d, d);
      });
    }
    const sign = lead > 0 ? 1 : -1;
    const side = sin(angle * 0.56);
    c.translate(12 * x, 7 * y);
    switch (s.studio) {
      case 0:
        field();
        round(0, 0, 434, k, 434, 2);
        ray(52, (i) => box(0, -441, i % 4 === 0 ? 5 : 2, i % 4 === 0 ? 27 : 13, k), angle * 0.1);
        layer(0, 0, -0.38 + 0.12 * side, () => round(0, 0, 457, m, 157, 5));
        object(false, 226, -215, 482, 0.15);
        object(true, -112, 91, 750, -0.04);
        break;
      case 1:
        box(0, 8, 842, 783, r, 381);
        for (let i = 0; i < 6; i++) round(0, -31, 391 - i * 26, i % 2 ? k : a, 335 - i * 26, 3);
        for (let i = 0; i < 4; i++) box(0, 208 + i * 53, 536 + i * 89, 57, i % 2 ? m : k, 14);
        object(false, 171, -146, 559, 0.04 * turn);
        object(true, -154, 95, 635, -0.12);
        break;
      case 2:
        layer(0, 0, -0.07, () => {
          box(0, 0, 805, 804, m, 24);
          for (let u = -6; u <= 6; u++) {
            box(u * 61, 0, 1, 758, k);
            box(0, u * 61, 758, 1, k);
          }
          round(-179, -191, 137, a);
          box(168, 109, 342, 540, r, 166);
        });
        object(true, -146, -67, 712);
        object(false, 196, 161, 521, 0.04);
        break;
      case 3:
        for (let n = -4; n <= 4; n++)
          layer(0, 0, -0.45, () => box(67 * sin(angle + n), n * 84, 705, 76, n % 2 ? r : k, 37));
        object(false, 175, 134, 585, 0.34 * side);
        object(true, -149, -77, 689, -0.23 + 0.21 * turn);
        break;
      case 4:
        round(0, -54, 363, a);
        box(0, 126, 726, 383, a);
        for (const d of [-1, 1]) {
          box(d * 324, 120, 100, 556, r, 42);
          box(d * 324, 319, 157, 120, k, 10);
        }
        box(0, 341, 826, 84, m, 31);
        object(false, -97, -234, 461, side * 0.18);
        object(true, 44, 132, 632);
        break;
      case 5:
        layer(0, 0, 0.11, () => {
          box(0, 0, 773, 745, k, 49);
          for (let i = -3; i <= 3; i++) box(0, i * 92, 674, 24, i % 2 ? r : m, 11);
          ray(16, (i) => box(0, -390, 37, 61, i % 2 ? k : r), angle * 0.12);
        });
        object(false, -198, 160, 535, -0.28);
        object(true, 99, -69, 728, 0.17);
        break;
      case 6:
        layer(0, 0, 0.12 * turn, () => {
          box(0, 0, 793, 775, k, 122);
          box(0, -39, 736, 642, r, 112);
          for (let j = -4; j <= 4; j++)
            for (let h = -3; h <= 3; h++)
              round(j * 75, -39 + h * 76, 5 + 4 * sin(j + h + angle), m);
          for (let j = 0; j < 3; j++) round(211 + j * 43, 332, 13, j === 0 ? a : m);
        });
        object(false, -168, -163, 506);
        object(true, 117, 96, 674, 0.1);
        break;
      case 7:
        layer(0, 0, -0.16, () => {
          for (let i = 0; i < 2; i++) {
            box(i ? 174 : -174, i ? 123 : -123, 496, 581, i ? r : k, 32);
            box(i ? 174 : -174, i ? 123 : -123, 451, 537, i ? m : a, 27);
          }
        });
        object(true, -161, -109, 657, -0.14);
        object(false, 190, 115, 530, 0.19);
        break;
      case 8:
        ray(16, (i) => round(0, 245, 101, i % 2 ? m : r, 156 + 32 * sin(i + angle)), angle * 0.15);
        round(0, 0, 304, a);
        object(false, 197, -133, 557, 0.23);
        object(true, -148, 103, 685, -0.1);
        break;
      case 9:
        field();
        ray(33, (i) => box(0, -288, 5, 193 + 61 * sin(i + angle), m), angle * 0.14);
        round(0, 0, 283, k);
        for (let i = 0; i < 3; i++)
          layer(0, 0, 0.7 * i + angle * 0.27, () => round(0, 0, 436, m, 177, 3));
        object(false, -222, 213, 451, sign * 0.15);
        object(true, 81, -96, 723, -0.17);
        break;
    }
    for (let i = 0; i < 6; i++) {
      const v = t * 0.12 + i * 1.047 + s.id * 0.32;
      layer(391 * sin(v), 381 * cos(v), angle * 0.61, () => {
        const l = 18 + 14 * sin(angle * 0.91 + i);
        polygon(i % 2 ? m : a, -l, 0, -4, -4, 0, -l, 4, -4, l, 0, 4, 4, 0, l, -4, 4);
      });
    }
    c.restore();
  };
  return {
    draw,
    dispose() {
      left.dispose();
      right.dispose();
    },
  };
}
