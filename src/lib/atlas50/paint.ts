import type { Site } from "./book";
export function draw(
  c: CanvasRenderingContext2D,
  s: Site,
  img: HTMLImageElement,
  x: number,
  y: number,
  t: number,
  k: number,
  trail: number[][],
) {
  const [bg, ink, hot] = s.palette,
    { sin, cos, PI, floor, abs, pow } = Math,
    T = 2 * PI,
    W = 720,
    X = x * W,
    Y = y * W,
    h = 360,
    a = x * T + t * 0.15,
    rand = (i: number) => {
      let n = sin(i * 78.91 + k * 9.6) * 9631;
      return n - floor(n);
    },
    loop = (n: number, f: (i: number) => void) => {
      for (let i = 0; i < n; i++) f(i);
    },
    rect = (u: number, v: number, w: number, d: number, color: string) => {
      c.fillStyle = color;
      c.fillRect(u, v, w, d);
    },
    dot = (u: number, v: number, r: number, color: string, b = 0, d = r) => {
      c.beginPath();
      c.ellipse(u, v, r, d, 0, 0, T);
      if (b) {
        c.strokeStyle = color;
        c.lineWidth = b;
        c.stroke();
      } else {
        c.fillStyle = color;
        c.fill();
      }
    },
    line = (color: string, b: number, ...p: number[]) => {
      c.beginPath();
      for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
      c.strokeStyle = color;
      c.lineWidth = b;
      c.stroke();
    },
    type = (m: string, u: number, v: number, size: number, color: string) => {
      c.fillStyle = color;
      c.font = "900 " + size + 'px "Barlow Condensed",sans-serif';
      c.textAlign = "center";
      c.fillText(m, u, v, 660);
    },
    turn = (u: number, v: number, r: number, f: () => void) => {
      c.save();
      c.translate(u, v);
      c.rotate(r);
      f();
      c.restore();
    },
    wave = (color: string, b: number, f: (u: number) => number) => {
      let p: number[] = [];
      for (let u = 0; u <= W; u += 4) p.push(u, f(u));
      line(color, b, ...p);
    },
    photo = (u = 0, v = 0, w = W, d = W) => {
      if (img.naturalWidth) c.drawImage(img, u, v, w, d);
    },
    lens = (u: number, v: number, r: number, z: number) => {
      c.save();
      dot(u, v, r, "#ffffff09");
      c.clip();
      photo(u * (1 - z), v * (1 - z), W * z, W * z);
      c.restore();
      dot(u, v, r, "#ffffffcc", 2);
    },
    metal = (u: number, v: number, r: number) => {
      let g = c.createRadialGradient(u - r * 0.35, v - r * 0.46, 1, u, v, r);
      ["white", "#93a4ae", "#121527", "#e7fdff", "#23363d"].forEach((l, i) =>
        g.addColorStop(i / 4, l),
      );
      c.fillStyle = g;
      c.beginPath();
      c.arc(u, v, r, 0, T);
      c.fill();
    },
    beam = (u: number, v: number, r: number, b: number) =>
      turn(u, v, r, () => {
        let g = c.createLinearGradient(0, 0, W, 0);
        g.addColorStop(0, "#ffefbaed");
        g.addColorStop(1, "#ffefba00");
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(W, b);
        c.lineTo(W, -b);
        c.fill();
      }),
    label = s.acts[k][3].toUpperCase();
  c.save();
  rect(0, 0, W, W, bg);
  photo();
  c.globalAlpha = 0.97;
  switch (s.id) {
    case 13:
      loop(7, (i) => line("#fff7", 2, 0, 470 + 40 * i, W, 260 + 40 * i));
      turn(X, 490 - 210 * x + 24 * sin(a * 4), -0.8, () => {
        rect(-18, -120, 36, 240, ink);
        rect(-18, -80, 36, 155, bg);
      });
      loop(4, (i) => rect(((i * 240 + W - 490 * x) % 960) - 82, 0, 36 + i * 10, W, "#100f0e"));
      break;
    case 14:
      for (const d of [-1, 1]) {
        const path = (u: number) => h + d * pow(u / W, 2) * 275;
        wave("#fff7dc", 19, path);
        wave(x > 0.5 === d > 0 ? hot : bg, 8, path);
        loop(24, (i) => line(ink, 3, i * 30, path(i * 30) - 15, i * 30, path(i * 30) + 15));
      }
      line(ink, 12, 100, 535, 80 + 150 * x, 450);
      dot(80 + 150 * x, 450, 26, hot);
      dot(X, h + (x > 0.5 ? 1 : -1) * 275 * x * x, 20, hot);
      break;
    case 15:
      loop(8, (i) => {
        let z = pow(0.64, (i + 8 - x * 3) % 8);
        rect(h - 410 * z, h - 220 * z, 820 * z, 440 * z, ink + "16");
        c.strokeStyle = i % 2 ? hot : ink;
        c.lineWidth = z * 12;
        c.strokeRect(h - 410 * z, h - 220 * z, 820 * z, 440 * z);
      });
      turn(h, 565 - 200 * x, 0.2 - x * 0.4, () => {
        let d = 150 - 121 * x;
        rect(-d, -d * 0.6, 2 * d, d * 1.2, ink);
        line(bg, 3, -d, -d * 0.6, 0, 12, d, -d * 0.6);
      });
      break;
    case 16:
      rect(0, 0, W, W, "#21000c75");
      loop(110, (i) => {
        let j = (i % 11) - 5,
          r = floor(i / 11),
          u = h + j * (34 + 3 * r),
          v = 165 + r * (26 + 17 * x) + j * j * 2;
        dot(u, v, 10 + r * 0.5, abs(u - X) < 31 && abs(v - Y) < 29 ? hot : ink, 0, 6 + 7 * x);
      });
      beam(X, 0, PI / 2, 160);
      lens(X, Y, 58 + 40 * x, 1.6);
      break;
    case 17:
      rect(0, 0, W, W, bg + "d2");
      lens(h + 205 * cos(a), h + 205 * sin(a), 155, 1.16);
      loop(120, (i) => turn(h, h, (i * T) / 120, () => rect(308, -1, i % 10 ? 9 : 32, 2, ink)));
      turn(h, h, a, () => line(hot, 9, -60, 0, 195, 0));
      type("N", 360, 76, 49, ink);
      break;
    case 18:
      loop(5, (i) => {
        let u = 12 + 143 * i;
        rect(u, 435, 120, 179, "#fffc");
        rect(u + 5, 604 - (90 + 65 * x), 110, 90 + 65 * x, ink);
        rect(u - 3, 425, 126, 19, hot);
        type(String(1 + ((i + k) % 5)), u + 60, 569, 51, bg);
      });
      loop(42, (i) =>
        dot(
          70 + 143 * (i % 5) + 30 * sin(i),
          100 + rand(i) * 290 + 174 * x,
          30,
          hot + "cf",
          0,
          30 - 22 * x,
        ),
      );
      break;
    case 19:
      loop(96, (i) => {
        if (rand(i) < x) rect((i % 12) * 60, floor(i / 12) * 90, 61, 91, bg);
      });
      turn(h, h, -0.17, () => {
        type(label, 0, 0, 138, ink);
        line(hot, 7, -133, 46, 160, 46, 110, 19);
      });
      break;
    case 20:
      rect(0, 0, X, W, ink + "cf");
      rect(X, 0, W - X, W, hot + "bf");
      loop(18, (i) => rect(24, 40 + i * 36, (X - 46) * (0.4 + rand(i) * 0.6), 6, bg));
      loop(15, (i) => rect(X + 18, 60 + i * 42, (W - X - 40) * (0.5 + rand(i) * 0.5), 9, bg));
      turn(X, h, -0.06, () => {
        rect(-140, -46, 280, 92, bg);
        type(label, 0, 21, 56, ink);
      });
      break;
    case 21: {
      rect(0, 0, W, W, bg + "83");
      type(label, h, 440, 216, ink);
      let level = 610 - 490 * x;
      for (let i = 0; i < W; i += 3) {
        let l = level + 10 * sin(i * 0.04 + t) - 16 * pow(abs(sin(i * 0.03)), 18);
        rect(i, l, 3, W, hot + "b8");
        rect(i, l, 3, 3, "white");
      }
      break;
    }
    case 22:
      loop(46, (i) =>
        wave(
          i % 2 ? ink + "bc" : hot + "db",
          2,
          (u) =>
            h +
            6 * (i - 23) +
            48 * sin(u * 0.013 + t * (i % 2 ? 1 : -1) + i * 0.08) +
            (i < 23 ? -1 : 1) * 130 * Math.exp(-pow((u - X) / 120, 2)),
        ),
      );
      dot(X, h, 67, bg);
      dot(X, h, 59, ink, 2);
      break;
    case 23:
      turn(220, 182, 0.2 + x, () => {
        rect(-80, -85, 160, 170, ink + "c9");
        dot(99, -9, 50, ink, 15);
        line(ink, 12, -76, -80, -135, -104, -75, -22);
      });
      c.beginPath();
      c.moveTo(
        220 - 135 * cos(0.2 + x) + 104 * sin(0.2 + x),
        182 - 135 * sin(0.2 + x) - 104 * cos(0.2 + x),
      );
      c.quadraticCurveTo(50, 160, 310, 530);
      c.strokeStyle = hot;
      c.lineWidth = 2 + 19 * x;
      c.stroke();
      dot(h, 535, 235, bg + "cb", 0, 76);
      loop(7, (i) => dot(h, 535, (16 * t + i * 31) % 222, ink, 2, 4 + i * 9));
      type(label, h, 554, 52, ink);
      break;
    case 24:
      loop(320, (i) => {
        let v = rand(i) * W;
        line(ink + "29", 1, 0, v, W, v + sin(i) * 9);
        let d = (55 + 256 * x) * (1 + rand(i + 4) * 0.25);
        dot(X + d * cos(i), Y + d * 0.72 * sin(i), rand(i) * 81, hot + "11", 0, 4 + 20 * rand(i));
      });
      break;
    case 25:
      loop(96, (i) => {
        let r = 170 + 67 * sin(i * (k + 3) + a);
        metal(
          rand(i) * W * (1 - x) + (h + r * cos(i)) * x,
          rand(i + 99) * W * (1 - x) + (h + r * sin(i)) * x,
          6 + 17 * rand(i + 3),
        );
      });
      break;
    case 26:
      for (let d of [-1, 1])
        loop(10, (i) =>
          turn(h + d * (42 + i * (9 + 16 * x)), 105 + i * 52, d * (0.13 + 0.6 * x), () => {
            type(label, 0, 0, 46, ink);
            rect(-95, 7, 190, 2, ink);
          }),
        );
      turn(h, 110, 0.785, () => rect(-21, -21, 42, 42, hot));
      break;
    case 27:
      loop(81, (i) => {
        let u = (i % 9) * 84,
          v = 40 + floor(i / 9) * 82;
        if (
          Math.hypot(u - X, v - Y) > 54 &&
          rand(i) > x * 0.52 &&
          !trail.some(([p, q]) => Math.hypot(p - u, q - v) < 60)
        ) {
          dot(u, v, 40 + 5 * sin(i + t), bg + "cc");
          dot(u - 15, v - 17, 7, "white");
        }
      });
      break;
    case 28:
      loop(800, (i) => {
        let z = rand(i),
          r = pow(z, 5) * 210 + 15 + 25 * sin(z * 12 + t);
        dot(
          h + sin(i) * r + sin(z * 9 + t) * 35,
          700 - z * (270 + 335 * x) + cos(i) * r * 0.39,
          6 + rand(i + 6) * 32,
          i % 6 ? ink + "13" : hot + "28",
        );
      });
      break;
    case 29:
      rect(0, 0, W, W, "#edfaff66");
      loop(46, (i) => {
        let u = rand(i) * W,
          v = (rand(i + 6) * W + (t * 30 + X) * (0.5 + rand(i))) % W;
        line("#fff6", 3, u, v - 52, u, v);
        lens(u, v, 6 + rand(i + 7) * 14, 1.19);
      });
      break;
    case 30:
      rect(0, 0, W, W, bg + "af");
      lens(X, Y, 171, 1.65);
      loop(60, (i) => turn(X, Y, (i * T) / 60, () => rect(176, 0, i % 5 ? 8 : 24, 2, ink)));
      break;
    case 31:
      loop(70, (i) => {
        let r = 60 + 157 * x;
        dot(h + r * cos(i), h + r * sin(i), 44 + 17 * sin(i * 5), "#aa1721");
      });
      dot(h, h, 63 + 165 * x, hot, 4);
      type(label, h, 390, 96, ink);
      break;
    case 32:
      loop(54, (i) => {
        let r = 38 + ((i * 37 + X * 0.25) % 310);
        turn(h + r * cos(i + a), h + r * sin(i + a), i + a, () => {
          rect(-26, -29, 52, 58, i % 3 ? bg : hot);
          type(label[i % label.length], 0, 17, 50, ink);
        });
      });
      break;
    case 33:
      loop(8, (i) =>
        lens(h + 197 * cos(i * 2.4 + a), h + 196 * sin(i * 2.4 + a), 32 + 26 * rand(i), 1.43),
      );
      lens(h, h, 95, 1.35);
      break;
    case 34:
      loop(36, (i) =>
        wave(
          "#faffda80",
          3,
          (u) => 20 * i + 30 * sin(i * 0.45 + u * 0.012 + a) + 18 * cos(u * 0.033 - i * 0.23 - a),
        ),
      );
      loop(5, (i) => {
        let u = 110 + 120 * i,
          v = 206 + 245 * (i % 2);
        dot(u, v, 44, floor(x * 4.99) === i ? hot : ink);
        type("0" + (i + 1), u, v + 22, 54, bg);
      });
      break;
    case 35:
      loop(128, (i) =>
        wave(
          i % 4 ? bg + "ae" : hot + "d1",
          3,
          (u) => 6 * i + 67 * sin(i * 0.14 + a) * sin(u * (0.014 + x * 0.043)),
        ),
      );
      break;
    case 36:
      for (const [p, q] of [...trail, [X, Y]])
        loop(90, (i) =>
          dot(p + rand(i) * 210 - 105, q + 25 * sin(i) + rand(i) * 58, 2 + rand(i) * 3, bg + "bc"),
        );
      loop(12, (i) => wave("#fff9", 2, (u) => Y + 32 * sin(u * 0.014 + a) + 7 * i));
      break;
    case 37:
      rect(211, 74, 298, 572, "#fff3");
      rect(211, 644 - 566 * ((x + t * 0.06) % 1), 298, 566 * ((x + t * 0.06) % 1), hot + "99");
      loop(24, (i) => rect(211, 88 + i * 23, i % 6 ? 20 : 62, 3, ink));
      line(ink, 12, 455, 610, 455, 124, 581, 124, 581, 687);
      break;
    case 38:
      loop(2, (j) =>
        turn(j * 720, h, j * PI, () => {
          line(ink, 6, 0, 0, X, 0);
          loop(24, (i) => {
            let u = i * 30;
            if (u < X)
              for (let d of [-1, 1]) {
                let r = rand(i) * 220;
                line(hot, 3, u, 0, u + 110, r * d, u + 180, (r + 50) * d);
                loop(6, (b) =>
                  line(ink, 1, u + 18 * b, (r * b * d) / 6, u + 18 * b + 55, (r * b * d) / 6),
                );
              }
          });
        }),
      );
      break;
    case 39:
      loop(160, (i) =>
        dot(
          rand(i) * W,
          720 - ((t * 54 + X + rand(i + 1) * W) % 720),
          4 + 14 * rand(i + 7),
          "#ffffeb",
          2,
        ),
      );
      turn(h, 650 - X * 0.81, a, () =>
        loop(80, (i) => dot(cos(i * 0.1) * i * 1.7, sin(i * 0.1) * i * 1.7, 15, bg)),
      );
      break;
    case 40:
      loop(54, (i) =>
        wave(
          i % 4 ? ink + "99" : hot,
          2,
          (u) =>
            158 +
            i * 8 +
            (0.5 - x) * (u - h) * 0.6 +
            42 * sin(u * 0.028 - t + i * 0.13) +
            32 * sin((720 - u) * 0.034 - t * 1.25 - i * 0.18),
        ),
      );
      break;
    case 41:
      c.globalCompositeOperation = "screen";
      ["#ff2142", "#25ffbc", "#254cff"].forEach((l, i) =>
        turn(h, h, (a * (i + 1)) / 3, () => {
          rect(-210, -238, 420, 476, l + "85");
          rect(-210, -238, 420, 4, "white");
        }),
      );
      break;
    case 42:
      loop(80, (i) => dot(h, h, 50 + i * 3, "#faeba233", 1));
      type(label, h, 392, 108, ink + "66");
      c.beginPath();
      c.moveTo(h, h);
      c.arc(h, h, 530, a - 0.36, a + 0.36);
      c.clip();
      rect(0, 0, W, W, ink + "58");
      type(label, h, 392, 108, ink);
      break;
    case 43:
      for (const [p, q] of [...trail.slice(-8), [X, Y]])
        loop(6, (i) =>
          turn(p, q, (i * PI) / 3 + p * 0.01, () => {
            line("white", 3, 0, 0, 60 + 130 * x, 0);
            loop(12, (j) => {
              for (let d of [-1, 1]) line("#fff9", 2, j * 14 * x, 0, j * 14 * x + 38, 47 * d);
            });
          }),
        );
      break;
    case 44:
      rect(0, 0, W, W, "#130b05a9");
      beam(42, 350, 0, 50 + X * 0.5);
      loop(320, (i) => {
        let u = rand(i) * 710;
        dot(42 + u, h + sin(i + t * 0.23) * u * (0.07 + x * 0.46), rand(i + 2) * 4, ink + "92");
      });
      break;
    case 45:
      loop(90, (i) => {
        let j = (i + floor(x * 3.99)) % 4;
        c.save();
        c.beginPath();
        c.rect(i * 8, 0, 8, 720);
        c.clip();
        photo(-30 + j * 10, -20 * j, 740, 720 + 40 * j);
        c.restore();
        rect(i * 8, 0, 1, 720, ink + "4d");
      });
      break;
    case 46:
      rect(0, 0, W, W, bg + "78");
      for (const [p, q] of [...trail.slice(-5), [X, Y]])
        turn(p, q, p * 0.01, () => {
          line(ink, 4, 0, -142, 0, 140);
          loop(14, (i) =>
            turn(0, i * 19 - 128, i % 2 ? -0.5 : 3.7, () => dot(43, 0, 44, ink, 0, 13)),
          );
          dot(0, 0, 7, hot);
        });
      break;
    case 47:
      rect(0, 0, W, W, "#07091599");
      loop(4, (i) => {
        let u = 120 + i * 160,
          v = i % 2 ? 528 : 160;
        turn(u, v, a + i, () => {
          rect(-53, -6, 106, 12, ink);
          beam(0, 0, 1.57, 90);
        });
      });
      break;
    case 48:
    case 51: {
      const heat = s.id === 48;
      if (heat) type(k === 4 ? "OPEN" : "MOTEL", h, 491, 208, ink);
      for (let i = 0; i < W; i += 2) {
        if (heat) {
          let b = pow(i / W, 3);
          c.drawImage(c.canvas, 0, i, W, 2, sin(i * 0.12 + t * 3) * b * 95 * x, i, W, 2);
        } else if (abs(i - X) < 126 && img.naturalWidth) {
          let u = (i - X) / 126;
          c.drawImage(
            img,
            (0.5 + Math.asin(u) / PI) * (img.naturalWidth - 2),
            0,
            2,
            img.naturalHeight,
            i,
            68,
            2,
            580,
          );
          rect(i, 68, 2, 580, "rgba(255,255,255," + pow(abs(u), 5) + ")");
        }
      }
      break;
    }
    case 49:
      c.globalCompositeOperation = "lighter";
      loop(1024, (i) => {
        let b = rand(i) * 200 - 100,
          z = (t * 210 + rand(i + 2) * 720) % 720,
          r = sin(i) * 190 * x;
        line(
          i % 3 ? "#00568817" : "#a302641a",
          1,
          0,
          360 + b,
          290,
          360 + b * 0.4,
          X,
          360 + b * 0.5 + r,
          720,
          360 + b - r,
        );
        dot(
          z,
          z < 290 ? 360 + b * (1 - z / 480) : 360 + b * 0.5 + r * sin((z - 290) * 0.008),
          1.15,
          hot,
        );
      });
      break;
    case 50:
      loop(110, (i) => {
        let u = i / 110;
        dot(
          h,
          h + (u - 0.5) * 140,
          42 + 260 * u,
          "hsla(" + (190 + i + x * 160) + ",80%,82%,.49)",
          2,
          5 + 200 * abs(cos(a + u)),
        );
      });
      break;
    case 52:
      loop(74, (i) =>
        loop(74, (j) => {
          let b = sin(i * 0.13 + a) + sin(j * 0.16 - x * 5) + x * cos((i + j) * 0.34);
          dot(
            i * 10,
            j * 10,
            1 + abs(b) * 2.34,
            "hsl(" + (210 + b * 40) + " 90% " + (57 + b * 15) + "%)",
          );
        }),
      );
      break;
    case 53:
      rect(0, 0, W, W, "#100c08b8");
      turn(X, Y, PI, () => {
        c.beginPath();
        c.arc(0, 0, 90 + x * 180, 0, T);
        c.clip();
        photo(-h, -h);
      });
      break;
    case 54:
      loop(12, (i) =>
        turn(h, h, (i * T) / 12, () => {
          rect(280, -1, 55, 2, ink);
          type(String(i + 1), 255, 10, 27, ink);
        }),
      );
      c.shadowBlur = 70;
      c.shadowColor = hot;
      dot(h, h, 207, hot);
      c.shadowBlur = 0;
      dot(X, h, 204, bg);
      break;
    case 55:
      loop(16, (i) => rect(12, 40 + i * 43, 700, 2, ink + "77"));
      for (const [p, q] of [...trail.slice(-8), [X, Y]])
        turn(Math.round(p / 90) * 90, Math.round(q / 90) * 90, PI / 4, () => {
          rect(-46, -46, 92, 92, bg);
          rect(-42, -42, 84, 84, p % 3 > 1 ? hot : "#376df2");
          dot(0, 0, 27, ink, 3);
        });
      break;
    case 56:
      loop(190, (i) =>
        turn(rand(i) * W + 15 * sin(t + i), rand(i + 2) * W, sin(t + i), () =>
          dot(0, 0, 18 + 35 * x, i % 6 ? "#07290c56" : "#fffabc75", 0, 9 + 22 * x),
        ),
      );
      break;
    case 57:
      loop(6, (i) =>
        turn(h, h + (2.5 - i) * (18 + 73 * x), sin(a) * 0.23, () => {
          c.transform(1, 0.29, -0.82, 0.42, 0, 0);
          rect(-168, -156, 336, 312, "#fcffff66");
          rect(-168, 156, 336, 24, hot + "96");
          rect(168, -156, 18, 336, ink + "85");
          rect(-168, -156, 336, 4, "white");
          type("L / 0" + i, 0, 0, 53, ink);
        }),
      );
      break;
    case 58:
      loop(180, (i) =>
        wave(
          "hsl(" + (i * 4 + X * 0.3) + " 91% " + (49 + 24 * sin(i * 0.21)) + "%)",
          3,
          (u) =>
            164 +
            i * 2 +
            sin(u * 0.008 + a + i * 0.018) * x * 139 +
            cos(u * 0.012 - i * 0.014) * 81,
        ),
      );
      break;
    case 59:
      loop(8, (i) => {
        let u = i * 90;
        rect(u, 0, 90, W, "rgba(0,0,0," + Math.min(0.95, i * 0.105 * x * 1.8) + ")");
        rect(u, 0, 3, W, bg);
        type((i + 1) * 2 + "s", u + 45, 662, 39, ink);
      });
      break;
    case 60:
      beam(162, 178, sin(a) * 0.8, 146);
      beam(678, 564, PI + cos(a) * 0.85, 220);
      loop(15, (i) => wave("#ffffff26", 5, (u) => 440 + i * 15 + 21 * sin(i + u * 0.02 + t)));
      break;
    case 61:
      for (const [p, q] of [...trail, [X, Y]])
        loop(18, (i) =>
          line(bg, rand(i) * 7, p - 97, q + i * 6, p + 50, q + i * 4 - 13, p + 111, q + i * 7),
        );
      break;
    case 62:
      rect(0, 0, W, W, "#302828bf");
      loop(440, (i) => line("#20191667", 1, 0, i * 2, W, i * 2 - 80));
      for (const [p, q] of [...trail.slice(-16), [X, Y]]) {
        c.save();
        c.beginPath();
        c.ellipse(p, q, 83, 126, -0.37, 0, T);
        c.clip();
        photo();
        c.restore();
      }
      break;
  }
  c.restore();
}
