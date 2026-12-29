import { type Edition, hash, tones } from "./catalog";
type Point = [number, number];
const { cos, sin, PI, abs, sqrt, pow, floor } = Math,
  T = 2 * PI;
const mod = (x: number) => x - floor(x);
const radial = (a: number, r: number): Point => [cos(a) * r, sin(a) * r];
// One revolution of the master clock. Geometry is drawn in a 760-unit square.
export function paint(
  c: CanvasRenderingContext2D,
  s: Edition,
  k: number,
  clock: number,
  tone: number,
  px = 0,
  py = 0,
  strength = 1,
) {
  const w = c.canvas.width,
    h = c.canvas.height;
  const [bg, fg, accent] = tones(s, tone),
    seed = hash(s.seed + k),
    rand = (i: number) => hash(seed + i) / 4294967296;
  const a = accent,
    b = fg,
    l = tone === 0 ? ["#ad91ff", "#6fead5", "#ffa5e9", "#ccff68", "#89c7ff"][s.id % 5] : fg;
  const t = T * mod(clock + rand(993)),
    u = t / T,
    q = rand(992) * T;
  const word = s.base.topic.name.toUpperCase();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = bg;
  c.fillRect(0, 0, w, h);
  c.save();
  c.translate(w / 2, h / 2);
  const scale = (Math.min(w, h) / 760) * (0.68 + 0.32 * strength);
  c.scale(scale, scale);
  c.translate(px * 20, py * 20);
  c.rotate(0.055 * px + sin(q) * 0.034);
  c.lineCap = "round";
  c.lineJoin = "round";
  function dot(x: number, y: number, r: number, color = b) {
    c.beginPath();
    c.arc(x, y, Math.max(0.1, r), 0, T);
    c.fillStyle = color;
    c.fill();
  }
  function ring(x: number, y: number, r: number, color = b, width = 1, ry = r, angle = 0) {
    c.beginPath();
    c.ellipse(x, y, r, ry, angle, 0, T);
    stroke(color, width);
  }
  function stroke(color: string, width: number) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
  function line(x: number, y: number, X: number, Y: number, color = b, width = 1) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(X, Y);
    stroke(color, width);
  }
  function run(n: number, fn: (i: number, j: number) => void) {
    for (let i = 0; i < n; i++) fn(i, i / n);
  }
  function trace(n: number, fn: (x: number) => Point, color = b, width = 1, fill = false) {
    c.beginPath();
    for (let i = 0; i <= n; i++) {
      const [x, y] = fn(i / n);
      if (i) c.lineTo(x, y);
      else c.moveTo(x, y);
    }
    if (fill) {
      c.fillStyle = color;
      c.fill();
    } else stroke(color, width);
  }
  function poly(list: Point[], fill: string) {
    c.fillStyle = fill;
    c.beginPath();
    for (const p of list) c.lineTo(...p);
    c.closePath();
    c.fill();
  }
  function local(x: number, y: number, angle: number, fn: () => void) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    fn();
    c.restore();
  }
  function mix(i: number) {
    return [a, b, l][i % 3];
  }
  const D = strength,
    phase = 1 + rand(11) * 0.3;
  switch (k) {
    case 0: {
      // Project a tubular torus knot and sort its sections from back to front.
      const angle = 0.37 * sin(t) + px * 0.64 + q * 0.12;
      const steps = 210;
      const path = (z: number) => {
        const r = 168 + 62 * cos(3 * z + t) * D,
          theta = 2 * z + 0.18 * sin(t);
        const x = r * cos(theta),
          y = r * sin(theta),
          depth = 93 * sin(3 * z + t);
        const Y = y * cos(angle) - depth * sin(angle),
          Z = y * sin(angle) + depth * cos(angle);
        return { x, y: Y, z: Z };
      };
      const parts = Array.from({ length: steps }, (_, i) => {
        const z = (T * i) / steps,
          p = path(z),
          next = path(z + 0.002);
        return { ...p, theta: Math.atan2(next.y - p.y, next.x - p.x), j: i / steps };
      });
      parts.sort((m, n) => m.z - n.z);
      for (const p of parts) {
        const r = 64 + 14 * cos(p.j * T * 6 - t + q) * D;
        local(p.x, p.y, p.theta, () => {
          c.globalAlpha = 1;
          c.fillStyle = bg;
          c.beginPath();
          c.ellipse(0, 0, 0.38 * r, r, 0, 0, T);
          c.fill();
          const g = c.createLinearGradient(0, -r, 0, r);
          g.addColorStop(0, l);
          g.addColorStop(0.35, a);
          g.addColorStop(0.72, b);
          g.addColorStop(1, l);
          c.globalAlpha = 0.68 + 0.28 * (p.z / 180);
          c.strokeStyle = g;
          c.lineWidth = 2.2;
          c.stroke();
        });
      }
      break;
    }
    case 1:
      run(48, (i, j) => {
        const z = t + j * T;
        ring(
          0,
          0,
          286,
          i % 4 ? b : a,
          i % 4 ? 1.3 : 4,
          15 + 192 * abs(cos(z)),
          j * PI + 0.5 * sin(z * 2) * D,
        );
      });
      break;
    case 2:
      run(30, (i, j) =>
        local(0, 245 - j * 500, 0, () => {
          c.scale(1, 0.32);
          c.rotate(j * 2.9 + sin(t + 5 * j) * D);
          c.fillStyle = bg;
          c.fillRect(-149, -149, 298, 298);
          c.strokeStyle = i % 5 ? b : a;
          c.lineWidth = 4;
          c.strokeRect(-149, -149, 298, 298);
          dot(149, -149, 11, a);
        }),
      );
      break;
    case 3:
      run(86, (i, j) => {
        const y = 620 * j - 310,
          z = j * 11 + t,
          x = 147 * D * cos(z);
        line(-x, y, x, y, i % 6 ? l : b, i % 6 ? 1 : 4);
        dot(x, y, 8 + 5 * sin(z), a);
        dot(-x, y, 8 - 5 * sin(z), b);
      });
      break;
    case 4:
      run(43, (i, j) => {
        trace(
          70,
          (x) => [
            (x - 0.5) * 530 + (j - 0.5) * 140,
            (j - 0.5) * 410 + 93 * D * sin(t + j * 4 + x * 6) * cos(j * 4) - 40 * x,
          ],
          i % 5 ? l : b,
          i % 5 ? 1.2 : 3,
        );
      });
      break;
    case 5:
      dot(0, 0, 39, a);
      run(9, (i, j) =>
        local(0, 0, j * PI + 0.24 * sin(t), () => {
          const r = 90 + 225 * j,
            z = t * ((i % 3) + 1) + i * 2.2;
          ring(0, 0, r, b, 1.3, r * 0.54);
          dot(cos(z) * r, sin(z) * r * 0.54, 8 + 11 * rand(i), mix(i));
        }),
      );
      break;
    case 6: {
      const x = 155 * D * cos(t);
      const g = c.createRadialGradient(0, 0, 125, 0, 0, 350);
      g.addColorStop(0, a);
      g.addColorStop(1, bg);
      c.fillStyle = g;
      c.fillRect(-355, -355, 710, 710);
      dot(0, 0, 181, b);
      dot(x, 32 * sin(t), 182, bg);
      ring(x, 32 * sin(t), 182, a, 1.7);
      break;
    }
    case 7:
      run(105, (i) => {
        const v = mod(rand(i) + u * (1 + (i % 3))),
          y = v * 1040 - 520,
          x = 860 * (rand(i + 300) - 0.5) - y * 0.63,
          z = rand(i + 160);
        c.globalAlpha = sin(PI * v);
        line(x, y, x + 83 * z, y - 130 * z, mix(i), 1 + z * 2);
        dot(x, y, z * 4, b);
      });
      break;
    case 8:
      run(2, (i) =>
        local(0, 0, t + i * PI, () => {
          run(74, (k, j) => {
            c.globalAlpha = (1 - j) * 0.7;
            line(0, 0, 308 * cos(j * 0.85), -308 * sin(j * 0.85), i ? a : l, 3);
          });
        }),
      );
      c.globalAlpha = 1;
      dot(0, 0, 35, b);
      ring(0, 0, 315, b);
      break;
    case 9:
      run(530, (i) => {
        const z = rand(i) * T,
          x = mod(u * 2 + rand(i + 700) * 0.4 + (i % 2) * 0.5),
          r = x * 342;
        c.globalAlpha = sin(PI * x);
        line(...radial(z, r), ...radial(z, r - 26 * x * D), mix(i), 2.5);
      });
      break;
    case 10:
      run(50, (i, j) =>
        trace(
          100,
          (x) => [
            x * 690 - 345,
            (j - 0.5) * 380 + D * (67 * sin(6 * x + t + j * 3) + 31 * cos(13 * x - 2 * t + j * 6)),
          ],
          i % 6 ? l : b,
          i % 6 ? 1.4 : 4,
        ),
      );
      break;
    case 11:
      run(15, (i) => {
        const x = rand(i) * 440 - 220,
          y = rand(50 + i) * 440 - 220;
        run(5, (_, j) => {
          const d = mod(rand(i + 22) + u + j);
          c.globalAlpha = 1 - d;
          ring(x, y, 170 * d, mix(i), 2, 90 * d);
        });
      });
      break;
    case 12:
      run(35, (i, j) => {
        const y = j * 550 - 275,
          x = mod(u * (1 + (i % 2)) + rand(i));
        trace(
          60,
          (r) => {
            const X = 800 * (x - r * 0.34) - 250;
            return [
              X,
              y + Math.sign(y) * 130 * D * Math.exp((-X * X) / 12000) * Math.exp((-y * y) / 15000),
            ];
          },
          mix(i),
          2 + (i % 4),
        );
      });
      break;
    case 13:
      dot(0, -130, 112, a);
      run(70, (i, j) => {
        const x = (35 + 143 * j) * D * sin(25 * j + 2 * t) * rand(i),
          y = 6 + 290 * j;
        line(x - 23 - 64 * j, y, x + 23 + 64 * j, y, i % 3 ? a : b, 2 + 3 * j);
      });
      break;
    case 14:
      run(28, (i, j) =>
        trace(
          125,
          (x) => radial(j * T + 3 * t + x * 8 * phase, 14 + 300 * x * x),
          i % 5 ? a : b,
          i % 5 ? 1.6 : 5,
        ),
      );
      break;
    case 15:
      run(610, (i, j) =>
        dot(
          ...radial(i * 2.399963 + sin(t + j * 6) * 0.25 * D, 306 * sqrt(j)),
          2 + 6 * sqrt(j),
          i % 13 ? (j > 0.55 ? a : l) : b,
        ),
      );
      break;
    case 16:
      run(144, (i, j) => {
        const z = j * T;
        trace(
          56,
          (x) =>
            radial(z + sin(4 * x + t + z * 3) * 0.28 * x * D, 75 + x * (181 + 32 * cos(6 * z + t))),
          i % 4 ? l : b,
          2,
        );
        dot(...radial(z + sin(4 + t + z * 3) * 0.28 * D, 256 + 32 * cos(6 * z + t)), 5, a);
      });
      break;
    case 17:
      run(2, (m) =>
        run(22, (i, j) =>
          local(0, 0, (m ? -t : t) + j * T, () => {
            const r = (m ? 143 : 241) + 44 * cos(t + 6 * j + q) * D;
            c.beginPath();
            c.moveTo(0, 0);
            c.bezierCurveTo(-105, -r * 0.75, 10, -r * 1.5, 0, -r);
            c.quadraticCurveTo(75, -r * 0.69, 0, 0);
            stroke(m ? a : b, 2.2);
          }),
        ),
      );
      dot(0, 0, 31, l);
      break;
    case 18: {
      const branch = (depth: number, len: number) => {
        line(0, 0, 0, -len, depth > 3 ? b : l, depth * 1.3);
        if (!depth) {
          dot(0, -len, 3, a);
          return;
        }
        for (const dir of [-1, 1])
          local(0, -len, dir * 0.445 + 0.1 * sin(t + depth * 0.75 + q) * D, () =>
            branch(depth - 1, len * 0.72),
          );
      };
      local(0, 260, 0, () => branch(7, 166));
      break;
    }
    case 19:
      line(0, 300, 0, 0, l, 4);
      run(160, (i, j) => {
        const z = T * j,
          d = 97 + 195 * pow((1 + sin(t + z * 2)) * 0.5, 3) * rand(i);
        line(0, 0, ...radial(z, 91), b, 0.8);
        dot(...radial(z, d), 3 + rand(i) * 4, mix(i));
      });
      break;
    case 20:
      run(2, (i) =>
        local(0, 0, (i ? 1 : -1) * (0.25 + 0.18 * cos(t) * D), () =>
          run(104, (_, j) => line(j * 540 - 270, -260, j * 540 - 270, 260, i ? l : b, 2.3)),
        ),
      );
      break;
    case 21:
      run(18, (i, j) =>
        local(0, 0, j * T + t, () => {
          c.rotate(0.52 + 0.22 * sin(t));
          const r = 120 + 87 * cos(t);
          poly(
            [
              [r, 0],
              [284, -137],
              [330, 0],
              [r, 39],
            ],
            mix(i),
          );
        }),
      );
      break;
    case 22:
      run(25, (i, j) => {
        const v = mod(j + u),
          r = 14 + 312 * v * v;
        c.globalAlpha = 0.3 + 0.7 * sin(PI * v);
        local(0, 0, v * 1.1 + 0.32 * sin(t), () => {
          c.strokeStyle = i % 5 ? a : b;
          c.lineWidth = 1 + 4 * v;
          c.strokeRect(-r, -r, 2 * r, 2 * r);
        });
      });
      break;
    case 23: {
      const y = sin(t) * 49;
      poly(
        [
          [0, -171],
          [164, 136],
          [-164, 136],
        ],
        l + "33",
      );
      trace(3, (x) => radial(x * T - PI / 2, 184), b, 3);
      line(-334, y - 51, 0, y, b, 5);
      run(5, (i, j) =>
        line(
          0,
          y,
          330,
          244 * j - 97 + y * (j + 0.3),
          ["#ff7254", "#ffb14c", "#d7ff61", "#59cac6", "#b49bff"][i],
          6,
        ),
      );
      break;
    }
    case 24:
      run(38, (i, j) => {
        const x = j * 594 - 297;
        local(x, 0, sin(t + j * 6) * 0.09, () => {
          line(0, -231, 0, 231, b, 1);
          const y = sin(j * 8 + t) * 151;
          line(0, y - 67, 0, y + 67, mix(i), 11);
        });
      });
      break;
    case 25:
      run(20, (i, j) => {
        const v = mod(j + u),
          r = 14 + 250 * v * v,
          x = cos(t) * 88 * (1 - v);
        c.beginPath();
        c.moveTo(x - r, r * 1.18);
        c.lineTo(x - r, 0);
        c.arc(x, 0, r, PI, T);
        c.lineTo(x + r, r * 1.18);
        stroke(i % 4 ? l : b, 1 + v * 3);
      });
      break;
    case 26:
      run(10, (i) =>
        run(10, (j) => {
          const x = (i - j) * 30,
            y = (i + j - 7) * 15 - 12,
            h = 26 + (1 + sin(i * 0.6 + j * 0.6 + t)) * 102 * D;
          poly(
            [
              [x, y - h - 15],
              [x + 29, y - h],
              [x, y - h + 15],
              [x - 29, y - h],
            ],
            b,
          );
          poly(
            [
              [x - 29, y - h],
              [x, y - h + 15],
              [x, y + 15],
              [x - 29, y],
            ],
            l,
          );
          poly(
            [
              [x + 29, y - h],
              [x, y - h + 15],
              [x, y + 15],
              [x + 29, y],
            ],
            a,
          );
          line(x, y - h + 15, x, y + 15, bg, 1.5);
        }),
      );
      break;
    case 27: {
      const pos = (i: number, j: number): Point => [
        (i - 5) * 51 + cos(t + j * 0.46) * 48 * D,
        (j - 5) * 49 + sin(t + i * 0.48) * 53,
      ];
      run(11, (i) =>
        run(11, (j) => {
          const p = pos(i, j);
          if (i < 10) line(...p, ...pos(i + 1, j), l);
          if (j < 10) line(...p, ...pos(i, j + 1), b);
          if (j < 10 && i < 10) line(...p, ...pos(i + 1, j + 1), a);
          dot(...p, 4, b);
        }),
      );
      break;
    }
    case 28:
      run(16, (i) =>
        run(17, (j) => {
          const d = sin(i * 0.45 + t) + cos(j * 0.53 + t);
          c.fillStyle = d > 0.7 ? b : d < -0.7 ? a : l + "55";
          c.fillRect(i * 32 - 250, j * 34 - 285, 22, 28);
        }),
      );
      break;
    case 29:
      run(22, (i, j) => {
        const y = j * 520 - 237,
          x = 104 * sin(t + j * 7) * D;
        poly(
          [
            [x - 181, y],
            [x + 132, y],
            [x + 181, y - 30],
            [x - 132, y - 30],
          ],
          mix(i),
        );
        line(x - 181, y + 4, x + 132, y + 4, b, 3);
      });
      break;
    case 30: {
      const pts: Point[] = [];
      run(120, (i, j) => {
        const z = j * T;
        const p: Point = [
          195 * cos(z + t) + 77 * sin(7 * z - t),
          209 * sin(z + t) + 61 * sin(12 * z + 2 * t + q),
        ];
        for (const other of pts)
          if ((p[0] - other[0]) ** 2 + (p[1] - other[1]) ** 2 < 5100) line(...p, ...other, l, 1);
        dot(...p, 3 + rand(i) * 3, mix(i));
        pts.push(p);
      });
      break;
    }
    case 31:
      run(530, (i) => {
        const y = mod(rand(i) + u) - 0.5,
          x = (rand(i + 600) - 0.5) * 472 + 153 * y + sin(t + i) * 22;
        c.globalAlpha = pow(1 - abs(y) * 1.99, 0.5) * (1 - Math.min(1, abs(x - y * 150) / 270));
        dot(x, y * 737, 1 + 4 * rand(i + 890), mix(i));
      });
      break;
    case 32:
      run(23, (i) =>
        run(23, (j) => {
          const x = i * 26 - 286,
            y = j * 26 - 286,
            r = Math.hypot(x, y),
            e = sin(r * 0.038 - t * 2),
            d = 1 + e * 0.095 * D;
          dot(x * d, y * d, 2.5 + 7 * (0.5 + 0.5 * e), e > 0 ? a : b);
        }),
      );
      break;
    case 33:
      run(290, (i) => {
        const v = mod(u * 2 + rand(i)),
          x = rand(i + 300) * 2 - 1,
          y = 247 - 1930 * v * (1 - v) * (1 - 0.49 * x * x);
        dot(265 * x * v, y, 2 + rand(800 + i) * 4, mix(i));
      });
      break;
    case 34:
      run(33, (i, j) => {
        const h = (j - 0.5) * 571 * D,
          d = 180 + 41 * sin(t);
        const path = (v: number): Point => [-d * cos(v * PI), h * sin(v * PI)];
        trace(88, path, i % 6 ? l : b, 1.3);
        dot(...path(mod(u + j)), 6, a);
        dot(-d, 0, 14, b);
        dot(d, 0, 14, a);
      });
      break;
    case 35:
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = "900 164px sans-serif";
      run(27, (i, j) => {
        const x = cos(t + j) * 65,
          y = (j - 0.5) * 389 + sin(t + j) * 37;
        c.strokeStyle = i % 5 ? l : b;
        c.lineWidth = 1.5;
        c.strokeText(word, x, y, 510);
        if (i === 26) {
          c.fillStyle = a;
          c.fillText(word, x, y, 510);
        }
      });
      break;
    case 36: {
      const txt = (word + "  ✳  ").repeat(3);
      run(txt.length, (i, j) =>
        local(...radial(j * T + t, 245), j * T + t + PI / 2, () => {
          c.fillStyle = mix(floor(3 * j));
          c.textAlign = "center";
          c.font = "bold " + Math.min(70, 1540 / txt.length) + "px monospace";
          c.fillText(txt[i], 0, 0);
        }),
      );
      ring(0, 0, 212, b, 1.6);
      ring(0, 0, 316, b);
      break;
    }
    case 37:
      run(7, (i, j) => {
        c.font = "bold 92px sans-serif";
        c.fillStyle = mix(i);
        c.textAlign = "center";
        run(3, (n) => c.fillText(word, ((i % 2 ? u : 1 - u) + n - 1.5) * 482, j * 635 - 239, 458));
      });
      break;
    case 38:
      run(word.length, (i, j) =>
        local((j - 0.5 + 0.5 / word.length) * 622, 0, 0, () => {
          c.scale(1, 1.6 + sin(t + 6 * j));
          c.font = "bold 204px sans-serif";
          c.textAlign = "center";
          c.textBaseline = "middle";
          c.fillStyle = mix(i);
          c.fillText(word[i], 0, 0, 612 / word.length);
        }),
      );
      break;
    case 39:
      run(9, (i) =>
        run(9, (j) =>
          local(i * 64 - 256, j * 64 - 256, t + sin(t + (i + j) * 0.55), () => {
            c.textAlign = "center";
            c.textBaseline = "middle";
            c.font = "bold 55px Georgia";
            c.fillStyle = mix(floor((i + j) / 4));
            c.fillText(word[0], 0, 0);
          }),
        ),
      );
      break;
    case 40:
      run(17, (i, j) => {
        const r = 510 * pow(49 / (49 + i), 2),
          z = 0.49 * sin((49 + i) * T * (clock + rand(993)) * 0.25);
        const x = 264 * j - 132;
        const p: Point = [x + sin(z) * r, -235 + cos(z) * r];
        line(x, -235, ...p, i % 3 ? b : l, 1.7);
        dot(...p, 13, mix(i));
      });
      break;
    case 41:
      run(2, (i) =>
        local(i ? 148 : -148, 0, i ? -t + PI / 24 : t, () => {
          ring(0, 0, 130, mix(i), 19);
          ring(0, 0, 30, mix(i), 10);
          run(24, (j, v) => {
            const z = v * T;
            line(...radial(z, 130), ...radial(z, 151), j === 0 ? b : mix(i), 15);
            if (j % 4 === 0) line(...radial(z, 34), ...radial(z, 128), mix(i), 12);
          });
        }),
      );
      break;
    case 42:
      run(120, (i, j) =>
        line(...radial(T * j, 303), ...radial(T * j, i % 10 ? 281 : 255), b, i % 10 ? 2 : 6),
      );
      line(0, 0, ...radial(t - PI / 2, 148), l, 14);
      line(0, 0, ...radial(t * 5, 265), a, 6);
      dot(0, 0, 14, b);
      break;
    case 43:
      trace(
        4,
        (v) =>
          (
            [
              [-181, -271],
              [181, -271],
              [-181, 271],
              [181, 271],
              [-181, -271],
            ] as Point[]
          )[4 * v],
        b,
        3,
      );
      run(580, (i) => {
        const v = mod(u + rand(i)),
          x = rand(i + 620) * 2 - 1,
          y = (v - 0.5) * 506;
        dot(x * abs(y) * 0.62, y, 2.8, mix(i));
      });
      break;
    case 44:
      run(83, (i, j) => {
        const x = j * 600 - 300,
          d = x - sin(t) * 250,
          f = Math.exp((-d * d) / 8600),
          h = 51 + f * 204;
        line(x, -h, x, h, f > 0.5 ? a : b, i % 5 ? 2.1 : 4.8);
      });
      break;
    case 45:
      run(19, (i) =>
        run(19, (j) => {
          const x = i * 31 - 279,
            y = j * 31 - 279;
          const p = 4 * sin(t + j * 0.6);
          line(x + p, y - 16, x + p, y + 16, l, 15);
          line(x - 16, y, x + 16, y, a, 14);
          if ((i + j) % 2) line(x + p, y - 11, x + p, y + 11, l, 15);
        }),
      );
      break;
    case 46:
      run(26, (i, j) => {
        const x = j * 600 - 300,
          p = 13 + 9 * cos(t + j * 6);
        poly(
          [
            [x, -221],
            [x + p, -250],
            [x + p, 241],
            [x, 221],
          ],
          b,
        );
        poly(
          [
            [x + p, -250],
            [x + 23, -221],
            [x + 23, 221],
            [x + p, 241],
          ],
          i % 2 ? a : l,
        );
      });
      break;
    case 47:
      run(159, (_, j) => {
        const y = j * 603 - 302;
        for (const offset of [1, 0, -1])
          run(3, (i, v) => {
            const z = 8 * j + t + v * T;
            if (Math.round(sin(z)) === offset) dot(158 * cos(z), y, 23, mix(i));
          });
      });
      break;
    case 48:
      run(92, (i, j) =>
        trace(
          48,
          (x) => [(j - 0.5) * 460 + cos(x * 5 + t + j * 3) * 95 * x * D, x * 521 - 264],
          i % 7 ? l : b,
          i % 7 ? 1.25 : 5,
        ),
      );
      break;
    case 49:
      run(10, (i) =>
        run(10, (j) =>
          local(
            i * 58 - 261,
            j * 58 - 261,
            PI * 0.25 * (1 + Math.tanh(3 * sin(t + (i - j) * 0.41))),
            () =>
              poly(
                [
                  [-27, -27],
                  [27, -27],
                  [-27, 27],
                ],
                mix(i + j),
              ),
          ),
        ),
      );
      break;
  }
  c.restore();
}
