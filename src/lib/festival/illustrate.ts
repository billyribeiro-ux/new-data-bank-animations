import type { Art, Frame } from "./catalog";
const { cos, sin, PI } = Math,
  T = PI * 2;
export function illustrate(canvas: HTMLCanvasElement): Art {
  const c = canvas.getContext("2d")!;
  function draw({ w, h, t, p, x, y, level, site }: Frame) {
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    c.setTransform(w / 800, 0, 0, h / 800, 0, 0);
    c.clearRect(0, 0, 800, 800);
    const i = site.i,
      j = i % 10,
      [bg, m, k, r, a] = site.colors,
      b = "#ffedc9",
      white = "#fff7e6",
      red = "#fa4625",
      gold = "#ffba22",
      green = "#00996c",
      blue = "#2243a7";
    const phase = t + p * 0.52,
      beat = sin(phase),
      pulse = cos(phase * 0.7),
      wave = level * 2 - 1;
    c.translate(400 + x * 20, 400 + y * 16 + beat * 7);
    c.rotate(0.043 * beat + wave * 0.11);
    c.scale(1 + wave * 0.06, 1 + wave * 0.06);
    function layer(X: number, Y: number, angle: number, fn: () => void, scale = 1) {
      c.save();
      c.translate(X, Y);
      c.rotate(angle);
      c.scale(scale, scale);
      fn();
      c.restore();
    }
    function dot(col: string, X: number, Y: number, R: number, H = R, angle = 0) {
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(X, Y, R, H, angle, 0, T);
      c.fill();
    }
    function box(col: string, X: number, Y: number, W: number, H: number, R = 0) {
      c.fillStyle = col;
      c.beginPath();
      c.roundRect(X - W / 2, Y - H / 2, W, H, R);
      c.fill();
    }
    function line(col: string, size: number, ...pts: number[]) {
      c.strokeStyle = col;
      c.lineCap = "round";
      c.lineJoin = "round";
      c.lineWidth = size;
      c.beginPath();
      for (let n = 0; n < pts.length; n += 2) c.lineTo(pts[n], pts[n + 1]);
      c.stroke();
    }
    function shape(col: string, ...pts: number[]) {
      c.beginPath();
      c.fillStyle = col;
      for (let n = 0; n < pts.length; n += 2) c.lineTo(pts[n], pts[n + 1]);
      c.fill();
    }
    function path(col: string, d: string) {
      c.fillStyle = col;
      c.fill(new Path2D(d));
    }
    function rays(n: number, fn: (u: number) => void, offset = 0) {
      for (let u = 0; u < n; u++) layer(0, 0, offset + (T * u) / n, () => fn(u));
    }
    function star(X: number, Y: number, R: number, col = white) {
      layer(X, Y, phase * 0.25, () => {
        shape(
          col,
          0,
          -R,
          R * 0.16,
          -R * 0.15,
          R,
          0,
          R * 0.16,
          R * 0.15,
          0,
          R,
          -R * 0.16,
          R * 0.15,
          -R,
          0,
          -R * 0.16,
          -R * 0.15,
        );
      });
    }
    function wheel(X: number, Y: number, R = 84) {
      layer(X, Y, phase, () => {
        dot(k, 0, 0, R);
        dot(white, 0, 0, R * 0.72);
        rays(10, () => line(k, 4, 0, 0, R * 0.7, 0));
        dot(r, 0, 0, R * 0.24);
      });
    }
    function eye(X: number, Y: number, size = 40) {
      layer(
        X,
        Y,
        0,
        () => {
          dot(k, 0, 4, 50, 50);
          dot(white, 0, 0, 46);
          dot(k, 6 + 8 * sin(phase * 0.69) + x * 14, y * 9, 29);
          dot(white, 0, -10, 8);
          if (sin(t * 2.7) > 0.985) box(k, 0, 0, 97, 92, 48);
        },
        size / 50,
      );
    }
    function leaf(X: number, Y: number, angle: number, col = green, size = 1) {
      layer(
        X,
        Y,
        angle + 0.09 * beat,
        () => {
          path(col, "M0 0 Q-140 -83 0 -213 Q120 -109 0 0");
          line(k, 4, 0, -8, 0, -164);
        },
        size,
      );
    }
    function petals(n: number, col: string, R: number, S: number) {
      rays(n, (u) => dot(u % 2 ? col : a, 0, -R, S, R * 0.84 + 0.09 * R * beat), phase * 0.065);
    }
    function fin(col: string) {
      shape(col, -170, 0, -322, -145 - 20 * beat, -293, 0, -334, 137 + 20 * beat);
    }
    function stripe(X: number, Y: number, N: number, col: string) {
      for (let u = 0; u < N; u++) box(col, X + u * 31, Y, 15, 43, 8);
    }
    function hill(col: string, Y: number, off: number) {
      path(
        col,
        `M-336 ${Y} Q-158 ${Y - 94 + off} 23 ${Y} T330 ${Y} L289 ${Y + 61} Q0 ${Y + 130} -295 ${Y + 50}Z`,
      );
    }
    function sun(X = 120, Y = -129) {
      dot(gold, X, Y + 16 * pulse, 132);
      for (let u = 0; u < 4; u++) box(bg, X, Y + 46 + u * 18 + 16 * pulse, 264, 3 + u * 2);
    }
    // A separate silhouette, features and motion for each subject.
    if (i < 10) {
      const fur = [red, "#cb4530", gold, k, b, "#9e4328", white, "#bb4824", "#7b3c2b", gold][j];
      if (j === 9) petals(22, red, 192, 74);
      if (j === 8) rays(27, () => shape(k, -50, -232, 0, -325, 40, -204), 0.05 * beat);
      for (const s of [-1, 1]) {
        if (j === 7)
          layer(0, 0, 0, () => {
            c.scale(s, 1);
            path(white, "M111 -80 Q360 -88 315 -287 Q270 -145 123 -197");
          });
        else if (j === 4)
          layer(96 * s, -165, s * 0.29 + beat * 0.08, () => {
            dot(b, 0, 0, 68, 186);
            dot(r, 0, 0, 36, 147);
          });
        else if (j === 2 || j === 3) {
          shape(fur, 52 * s, -124, 243 * s, -(j === 2 ? 334 : 277), 201 * s, 39);
          shape(r, 104 * s, -108, 218 * s, -228, 178 * s, -55);
        } else {
          dot(fur, s * 172, -152, 87);
          dot(j === 6 ? k : r, s * 172, -152, 56);
        }
      }
      dot(fur, 0, 12, j === 7 ? 204 : 247, 218);
      for (const s of [-1, 1]) {
        if (j === 0) {
          for (let z = 0; z < 3; z++)
            shape(
              k,
              s * (z * 59 - 20),
              -202 + z * 6,
              s * (z * 63 + 26),
              -201 + z * 7,
              s * (z * 43 + 4),
              -85 - z * 8,
            );
          shape(k, s * 235, -51, 137 * s, -14, 238 * s, -4);
          shape(k, 243 * s, 44, 157 * s, 63, s * 224, 94);
        }
        if ([1, 2, 6, 8].includes(j)) dot(j === 6 ? k : white, s * 111, 3, 89, 117, s * 0.46);
        if (j === 1) dot(k, s * 109, 24, 47, 70, -s * 0.45);
        eye(101 * s, -15, j === 7 ? 27 : 45);
        if (j !== 7 && j !== 6)
          for (let z = 0; z < 3; z++)
            line(j === 3 ? white : k, 4, 147 * s, 77 + z * 17, 285 * s, 50 + z * 37 + beat * 12);
      }
      if (j === 7)
        for (let z = -4; z <= 4; z++)
          dot("#e87b33", z * 39, -106, 44, 123 + 23 * sin(z + phase), 0.22);
      dot(b, 0, 126, j === 7 ? 144 : 115, 91);
      dot(k, 0, 95, j === 7 ? 79 : 52, 34);
      line(k, 8, 0, 91, 0, 145, -32, 165);
      line(k, 8, 0, 145, 32, 165);
    } else if (i < 20) {
      const plum = [k, "#9c5427", k, white, "#ff6089", blue, red, k, "#0f608f", green][j];
      if (j === 8)
        rays(
          19,
          () => {
            dot(green, 0, -210, 81, 128);
            dot(gold, 0, -281, 33, 50);
            dot(blue, 0, -282, 24, 32);
          },
          phase * 0.15,
        );
      if (j === 1) {
        for (const s of [-1, 1]) {
          shape(plum, 0, -135, s * 225, -261, s * 158, -35);
          dot(plum, s * 97, 30, 150, 215);
          dot(gold, s * 97, -16, 122);
          eye(96 * s, -16, 90);
        }
        shape(red, -41, 47, 41, 47, 0, 124);
      } else {
        const long = j === 3 || j === 4;
        for (const s of [-1, 1])
          line(red, 16, -62 + s * 44, 73, -71 + s * 47, 250, 22 + s * 47, 250);
        if (long) line(plum, 54, -46, 40, 19, -34, -33, -166, 39, -228);
        if ([5, 6, 7, 9].includes(j)) shape(plum, -73, 53, -276, 249, -188, 12);
        dot(plum, -53, 16, 142, long ? 106 : 200, -0.45);
        dot(j === 2 ? white : a, -3, 74, 82, long ? 46 : 115, -0.41);
        layer(-103, 20, 0.83 + beat * (j === 9 ? 0.97 : 0.19), () => {
          dot(j === 9 ? blue : r, 0, 18, 92, 159);
          for (let z = -1; z <= 1; z++) line(k, 6, z * 33, 0, z * 28, 126);
        });
        const by = long ? -215 : -117;
        dot(plum, 30, by, 106);
        if (j === 3) dot(red, 25, by - 87, 34, 22);
        if (j === 0 || j === 6 || j === 4) {
          path(
            j === 4 ? k : gold,
            `M85 ${by - 65} Q368 ${by - 110} 295 ${by + 88} Q254 ${by + 36} 79 ${by + 61}Z`,
          );
          line(k, 7, 103, by + 26, 262, by + 12);
        } else
          shape(
            j === 7 ? k : gold,
            88,
            by - 28,
            j === 9 || j === 5 ? 347 : 204,
            by + 12,
            83,
            by + 31,
          );
        eye(39, by - 18, 37);
      }
    } else if (i < 30) {
      if ([0, 2, 6].includes(j)) {
        fin(j === 2 ? red : blue);
        if (j === 6) shape(k, -143, -64, -75, -225, 27, -100);
        dot(j === 2 ? white : blue, 6, 0, 265, 136);
        dot(b, 34, 56, 209, 76);
        dot(j === 2 ? red : k, -57, 71, 105, 41, 0.49 + beat * 0.22);
        if (j === 0)
          for (let n = -3; n <= 3; n++) dot(white, 78 + n * 29, -174 - 82 * cos(n * 0.45 + t), 11);
        if (j === 2) {
          dot(red, 56, -40, 62);
          dot(red, -105, -51, 41);
        }
        if (j === 6)
          for (let z = 0; z < 6; z++) shape(k, 79 + 27 * z, 47, 106 + 27 * z, 47, 95 + 27 * z, 76);
        eye(157, -25);
      } else if (j === 1) {
        path(
          k,
          `M0 299 Q6 52 -319 ${-147 + 55 * beat} Q-105 -119 0 -224 Q133 -114 319 ${-178 + 55 * beat} Q12 69 0 299`,
        );
        dot(blue, 0, -68, 87, 124);
        eye(-54, -108);
        eye(54, -108);
      } else if (j === 3 || j === 4) {
        for (let n = -4; n <= 4; n++) {
          const pts: number[] = [];
          for (let z = 0; z < 42; z++)
            pts.push(n * 42 + sin(z * 0.17 + t * 1.55 + n) * 29, 10 + z * 6);
          line(n % 2 ? a : r, j === 4 ? 30 : 12, ...pts);
        }
        dot(j === 4 ? red : a, 0, -61, 211, 185);
        if (j === 3) {
          for (let z = -2; z <= 2; z++) dot(white, z * 77, 5, 52, 44);
        } else {
          eye(79, -40);
          eye(-79, -40);
        }
      } else if (j === 5) {
        for (const s of [-1, 1]) {
          dot(green, s * 150, 16, 68, 143, s * (0.9 + 0.25 * beat));
          dot(green, s * 72, 194, 50, 84);
        }
        dot(green, 0, -201, 73);
        eye(-43, -210, 22);
        eye(43, -210, 22);
        dot(k, 0, 13, 165, 205);
        rays(6, () => dot(green, 0, 112, 43, 63));
        dot(a, 0, 0, 68);
      } else if (j === 7) {
        path(
          gold,
          "M-9 323 Q-204 130 -86 -46 Q-166 -291 113 -209 L255 -124 L200 -69 L89 -111 Q-24 -68 44 29 Q92 87 -45 167 Q-133 253 -9 323",
        );
        eye(48, -160);
        for (let z = 0; z < 8; z++) dot(red, -111 + 18 * cos(z), z * 34 - 107, 21);
      } else if (j === 8) {
        for (const s of [-1, 1]) {
          for (let n = 0; n < 4; n++)
            line(
              red,
              14,
              76 * s,
              32,
              (171 + n * 24) * s,
              72 + n * 26,
              (174 + n * 32) * s,
              126 + n * 27,
            );
          dot(red, 236 * s, -89, 78);
          shape(bg, 220 * s, -184, 267 * s, -169, 242 * s, -72);
          line(red, 22, 78 * s, 54, 229 * s, -61);
        }
        dot(red, 0, 21, 174, 109);
        eye(-71, -37);
        eye(71, -37);
      } else {
        dot(b, 0, 0, 252);
        rays(38, () => line(r, 6, 0, 41, 0, 244), phase * 0.12);
        const pts: number[] = [];
        for (let n = 0; n < 251; n++)
          pts.push(n * cos(0.062 * n + phase * 0.15), n * sin(0.062 * n + phase * 0.15));
        line(k, 15, ...pts);
      }
    } else if (i < 40) {
      line(green, 22, 0, 270, 0, -90);
      leaf(0, 202, 1.03);
      leaf(0, 133, -1.24, k);
      layer(0, -72, 0.1 * beat, () => {
        if (j === 1) {
          path(red, "M0 156 Q-175 155 -170 -172 L-61 -81 L0 -221 L63 -82 L170 -172 Q166 161 0 156");
        } else if (j === 4) {
          box(green, 0, 28, 142, 439, 72);
          for (const s of [-1, 1]) line(green, 76, 0, 68, 145 * s, 62, 145 * s, -47 + 23 * s);
          stripe(-46, -103, 4, b);
        } else if (j === 5 || j === 6) {
          for (let u = -6; u <= 6; u++)
            leaf(0, j === 5 ? 166 : u * 18, u * 0.24, j === 5 ? gold : green, 1.21);
        } else if (j === 7) {
          box(white, 0, 108, 116, 268, 55);
          path(red, "M-241 35 Q-222 -230 0 -204 Q220 -199 241 35Z");
          for (let u = -2; u <= 2; u++) dot(b, u * 78, -95 + 14 * u * u, 29);
        } else {
          petals(
            [28, 7, 11, 8, 5, 10, 12, 6, 5, 16][j],
            j === 0 ? gold : j === 8 ? white : red,
            132,
            j === 0 ? 26 : 78,
          );
          petals(9, j === 2 ? red : b, 75, 43);
          dot(j === 0 ? k : gold, 0, 0, 86);
          rays(14, () => dot(j === 0 ? gold : r, 0, 55, 6), phase * 0.33);
        }
      });
    } else if (i < 50) {
      leaf(0, -115, -0.91);
      leaf(0, -115, 0.95, k);
      if (j === 3 || j === 5) for (let z = -2; z <= 2; z++) leaf(0, -112, z * 0.29, green, 0.91);
      if (j === 4) {
        for (const s of [-1, 1]) {
          line(green, 13, s * 115, 84, 0, -204);
          dot(red, 117 * s, 87 + beat * s * 17, 127);
          dot(b, s * 118 - 51, 33, 26, 11, -0.7);
        }
      } else if (j === 8) {
        for (let z = 0; z < 4; z++)
          for (let u = 0; u < 4 - z; u++) {
            const X = (u - 1.5 + z * 0.5) * 116,
              Y = z * 107 - 91;
            dot(blue, X, Y, 70);
            dot(m, X - 28, Y - 23, 15);
          }
      } else if (j === 0 || j === 6) {
        dot(j === 0 ? gold : green, 0, 28, 236);
        dot(b, 0, 28, 205);
        dot(j === 0 ? "#ff7b08" : red, 0, 28, 188);
        layer(0, 28, t * 0.12, () =>
          rays(12, () => (j === 0 ? line(b, 8, 0, 0, 0, 190) : dot(k, 0, 132, 7, 17))),
        );
      } else if (j === 7) {
        path(
          green,
          "M-199 115 Q-177 5 -94 -142 Q-2 -302 101 -142 Q215 55 180 164 Q160 281 0 281 Q-212 267 -199 115",
        );
        dot("#cbd955", 0, 84, 153, 162);
        dot("#79301d", 0, 117, 91);
      } else {
        dot(j === 2 ? blue : j === 3 ? gold : red, 0, 44, 192, 222);
        if (j === 1) dot(red, -91, -55, 132, 126);
        if (j === 9) {
          dot(white, 0, 40, 165);
          for (let n = 1; n < 5; n++)
            rays(n * 6, () => dot(red, 0, n * 35, 14), n * 1.45 + phase * 0.22);
        }
        if (j === 3 || j === 5)
          for (let n = -3; n <= 3; n++)
            for (let z = -3; z <= 3; z++)
              if (n * n + z * z <= 12)
                dot(j === 3 ? r : b, n * 49 + (z % 2) * 12, 35 + z * 55, 8, 15);
      }
    } else if (i < 60) {
      const gap = 13 * wave + beat * 5;
      if (j === 0 || j === 3) {
        dot("#ab4917", 0, 5, 255);
        dot(gold, 0, 0, 246);
        dot(j === 0 ? r : red, 0, 0, 215);
        rays(
          j === 0 ? 47 : 9,
          (u) => {
            if (j === 0)
              line(u % 2 ? gold : white, 9, 0, 110 + (u % 4) * 26, 18, 137 + (u % 4) * 26);
            else {
              dot(gold, 0, 151, 46);
              dot(white, 33, 69, 24);
              line(k, 6, 0, 0, 66, 235);
            }
          },
          phase * 0.12,
        );
        if (j === 0) dot(bg, 0, 0, 95);
      } else if (j === 1) {
        shape(gold, -121, 8, 121, 8, 0, 313);
        dot(b, -76, -21, 102);
        dot(r, 70, -26, 107);
        dot(red, 0, -152 - gap, 104);
        dot(k, 10, -257 - gap, 27);
      } else if (j === 2 || j === 9) {
        box(gold, 0, 130, 432, 110, 55);
        for (let n = 0; n < 4; n++)
          box(
            (j === 2 ? [green, k, gold, red] : [white, r, b, r])[n],
            0,
            63 - n * (45 + gap),
            449,
            49,
            24,
          );
        box(j === 2 ? gold : white, 0, -114 - 4 * gap, 430, 133, 64);
        if (j === 9) {
          box(red, 0, -207, 17, 95);
          dot(gold, 0, -273, 16, 33, beat * 0.23);
        } else for (let u = -3; u < 4; u++) dot(white, u * 49, -125 - 4 * gap, 12, 5, u);
      } else if (j === 4) {
        dot("#a74616", 0, 20, 263, 169, -0.25);
        for (let n = -2; n <= 2; n++) dot(gold, n * 74, 5 - n * 19, 17, 103, -0.63);
      } else if (j === 5) {
        for (const X of [-124, 122]) {
          dot(k, X, 0, 133);
          dot(white, X, 0, 113);
          dot(red, X, 0, 68);
          box(green, X - 20, 11, 56, 90);
        }
      } else if (j === 6 || j === 7 || j === 8) {
        dot(white, 0, 0, 246);
        dot(j === 6 ? gold : j === 7 ? green : "#602a1e", 0, 0, 217);
        if (j === 6) {
          for (let n = 0; n < 6; n++)
            line(b, 13, -154, 21 * n - 37, 1 + 30 * sin(n + phase), 21 * n, 147, 21 * n - 63);
          dot(b, 50, -80, 79);
          dot(red, 48, -79, 43);
          line(k, 14, -45, 169, 337, -202);
          line(k, 14, -14, 172, 350, -139);
        } else {
          if (j === 7) {
            for (let u = 0; u < 32; u++) {
              const ang = (u * T) / 32 + phase * 0.27;
              dot(b, 123 * cos(ang), 123 * sin(ang), 6 + 3 * sin(u));
            }
            for (let u = -5; u <= 5; u++) line(gold, 7, u * 13, -50, 10 + u * 6, 249);
          } else {
            dot(b, 234, 0, 69);
            dot(bg, 249, 0, 33);
            layer(0, 0, phase * 0.18, () => {
              for (let n = 0; n < 6; n++) dot(white, 0, 109 - n * 38, 91 - 7 * n, 16, 0.1 * sin(n));
              line(white, 8, 0, 125, 0, -172);
            });
          }
        }
      }
    } else if (i < 70) {
      sun();
      if (j === 3) {
        dot(k, 112 - 83 * pulse, -115, 126);
        rays(22, () => dot(b, 0, -305, 6), phase * 0.12);
      } else if (j === 4) {
        for (let n = -1; n <= 1; n++) dot(white, 109 * n, -89 + 41 * Math.abs(n), 134);
        shape(gold, -44, 0, 83, 0, 9, 122, 69, 122, -111, 291, -35, 155, -100, 155);
      } else if (j === 8) {
        dot(k, 0, -15, 286);
        dot(blue, 0, 25, 195);
        for (let n = -4; n <= 4; n++)
          shape(k, n * 36, -172, n * 36 + 34, -170, n * 35, -64 + 49 * cos(n));
        hill("#1491bf", 162, 0);
      } else {
        if (j !== 5 && j !== 9) {
          shape(j === 1 ? b : r, -324, 128, -114, -106, 81, -22, 152, -147, 311, 132);
          shape(j === 1 ? "#8bd5f9" : k, -283, 153, -96, -219, 101, 82, 219, 15, 274, 167);
          shape(
            j === 0 ? red : white,
            -162,
            -109,
            -96,
            -219,
            -23,
            -109,
            -72,
            -129,
            -99,
            -68,
            -125,
            -120,
          );
        }
        if (j === 2) for (const s of [-1, 1]) box("#a23b19", 221 * s, -4, 122, 331, 27);
        if (j === 0)
          for (let n = -4; n <= 4; n++) dot(red, n * 14, -217 - 41 * (1 + sin(n + phase * 2)), 9);
        hill(j === 5 ? gold : j === 6 ? b : blue, 116, 35 * beat);
        hill(j === 2 ? red : j === 9 ? white : a, 191, -19 * beat);
        if (j === 5 || j === 7) {
          line(k, 22, 71, 172, 123, -61);
          for (let z = -2; z <= 2; z++) leaf(123, -61, z * 0.95, green, 0.69);
        }
        if (j === 9) for (let n = -3; n <= 3; n++) line(k, 6, n * 26, 137, n * 70, 250);
      }
    } else if (i < 80) {
      if (j === 2) {
        layer(0, 0, 0.53, () => {
          shape(red, -58, 0, -145, 166, 145, 166, 58, 0);
          dot(white, 0, -41, 87, 209);
          dot(k, 0, -64, 56);
          dot(blue, 0, -67, 38);
          shape(gold, -48, 160, 0, 296 + beat * 48, 48, 160);
        });
      } else if (j === 3 || j === 9) {
        dot(gold, 0, 0, 297, 137);
        box(k, 0, j === 3 ? 135 : -126, 183, 59, 12);
        for (let n = -2; n <= 2; n++) {
          dot(k, n * 92, 0, 39);
          dot(white, n * 92, 0, 28);
        }
        line(k, 12, -290, beat * 58, -290, -beat * 58);
        if (j === 3) {
          for (const s of [-1, 1]) line(k, 5, s * 146, 104, s * 74, 135);
          shape(red, -311, -107, -161, 0, -311, 109);
        }
        if (j === 9) line(k, 18, 0, -151, 0, -211, 74, -211);
      } else if (j === 0) {
        wheel(-172, 83, 119);
        wheel(169, 83, 119);
        line(red, 17, -172, 83, -57, -87, 159, -63, -10, 89, -172, 83, -57, -87, -10, 89);
        line(k, 16, 169, 83, 124, -148, 73, -158);
        box(k, -62, -111, 90, 26, 13);
      } else if (j === 4) {
        path(red, "M-298 93 L-269 0 L-104 -128 L52 -128 L134 -45 L287 -9 L310 93Z");
        shape(k, -190, -15, -99, -110, 33, -110, 111, -17);
        box(white, 0, 25, 602, 13);
        wheel(-173, 103, 76);
        wheel(171, 103, 76);
      } else if (j === 7 || j === 8) {
        dot(j === 7 ? red : gold, 0, 71, 310, 62);
        if (j === 7)
          layer(0, 28, 0.61 + beat * 0.42, () => {
            line(k, 14, -251, 0, 251, 0);
            box(b, 246, 0, 111, 53, 23);
            box(b, -246, 0, 111, 53, 23);
          });
        if (j === 8) {
          shape(red, -284, 77, -270, -78, -163, 48);
          box(red, 0, -79, 447, 52, 24);
          for (const s of [-1, 1]) line(k, 14, 153 * s, -72, 86 * s, 72);
          dot(k, 285, 57, 14, 135 * cos(phase * 4) ** 2 + 9);
        }
      } else {
        box(j === 6 ? gold : red, 0, 39, 532, 168, 42);
        box(j === 5 ? k : j === 6 ? white : gold, -44, -61, j === 4 ? 288 : 427, 151, 51);
        for (let u = -2; u <= 1; u++) box(blue, -8 + 91 * u, -70, 76, 75, 16);
        box(white, 0, 44, 529, 18);
        for (const X of [-162, 162]) wheel(X, 112, 72);
        if (j === 5) {
          box(k, 141, -104, 68, 154);
          for (let u = 0; u < 6; u++)
            dot(white, 138 - u * 44, -210 + 19 * sin(u + phase), 17 + u * 5);
        }
        if (j === 1) line(k, 12, -127, -143, 23, -221, 112, -149);
      }
    } else if (i < 90) {
      if (j === 0) {
        path(blue, "M-306 208 Q-256 -341 196 -137 Q-106 -119 80 134 L272 216Z");
        dot(white, 26, -152, 66);
        hill(a, 141, beat * 41);
        layer(11, -40, 0.37 * beat, () => dot(gold, 0, 80, 247, 32));
      } else if ([1, 2, 3, 9].includes(j)) {
        layer(0, 0, t * 0.42, () => {
          dot([b, b, "#d6ef3b", red][j] || white, 0, 0, 224);
          for (const s of [-1, 1]) {
            const pts: number[] = [];
            for (let u = -6; u <= 6; u++) {
              const X = s * (69 + 2.11 * u * u);
              pts.push(X, u * 28);
              if (j === 1) line(red, 7, X - 14, u * 28 - 5, X + 14, u * 28 + 5);
            }
            if (j !== 9) line(j === 2 ? white : j === 1 ? red : k, 11, ...pts);
          }
          if (j === 3) {
            line(k, 11, -224, 0, 224, 0);
            line(k, 11, 0, -224, 0, 224);
          }
          if (j === 9)
            for (let z = 1; z <= 6; z++) rays(z * 6, () => dot("#d0ccba", 0, z * 31, 10));
        });
      } else if (j === 4) {
        dot(red, 0, -68, 201, 199);
        dot(gold, 0, -68, 122, 198);
        dot(red, 0, -68, 55, 197);
        for (const s of [-1, 1]) line(k, 9, 119 * s, 72, 48 * s, 197);
        box(k, 0, 217, 121, 77, 15);
      } else if (j === 5 || j === 7) {
        for (let u = 0; u < (j === 5 ? 1 : 2); u++)
          layer(u * 107 - 52, 0, -0.66 + beat * 0.19, () => {
            box(u ? gold : red, 0, 0, j === 5 ? 167 : 77, 594, 78);
            box(k, 0, 0, 57, 159, 14);
            if (j === 5)
              for (const s of [-1, 1]) {
                box(b, 0, s * 186, 154, 14);
                for (const z of [-1, 1]) dot(k, z * 76, s * 186, 27);
              }
          });
      } else if (j === 6) {
        box(k, 0, 171, 213, 154, 35);
        box(red, 0, -39, 304, 384, 132);
        dot(red, 134, 23, 88, 121, -0.52);
        stripe(-44, 158, 4, k);
      } else {
        for (let n = 6; n >= 1; n--) dot([gold, gold, red, blue, k, white, blue][n], 0, 0, n * 41);
        line(k, 11, 0, 0, 256, -249);
        line(k, 16, 204, -197, 204, -248);
        line(k, 16, 204, -197, 252, -197);
      }
    } else {
      if (j === 0) {
        path(b, "M-239 -202 Q0 -120 239 -202 Q207 181 0 265 Q-192 178 -239 -202");
        for (const s of [-1, 1]) dot(k, 94 * s, -33, 77, 32, -s * 0.47);
        dot(red, 0, 141, 57, 21);
      } else if (j === 1) {
        dot(k, 0, 0, 252);
        rays(6, () => dot(b, 0, 145, 68), phase * 0.3);
        dot(r, 0, 0, 29);
      } else if (j === 2) {
        shape(b, -286, -212, 306, -117, -196, 215, -112, 33);
        shape(r, -285, -211, -110, 33, 308, -117);
        shape(k, -198, 213, -32, 139, -107, 34);
      } else if (j === 3 || j === 5) {
        box(b, 0, 0, 398, 532, 11);
        box(k, 0, 0, 355, 472, 9);
        if (j === 3) {
          for (let n = -7; n <= 7; n++) for (const s of [-1, 1]) dot(bg, 202 * s, n * 34, 9);
          sun(0, 0);
        } else {
          petals(19, r, 106, 14);
          eye(0, 0, 82);
        }
      } else if (j === 4) {
        shape(white, -127, 242, 127, 242, 66, -111, -66, -111);
        for (let n = 0; n < 3; n++) box(red, 0, n * 101 - 41, 157 + n * 32, 40);
        box(k, 0, -132, 186, 116);
        shape(gold, 0, -123, 296, -165 + 88 * beat, 312, -45 + 87 * beat);
        dot(white, 0, -133, 31);
        shape(red, -118, -194, 0, -271, 118, -194);
      } else if (j === 6) {
        dot(white, 0, 0, 251);
        rays(60, (u) => line(k, u % 5 ? 4 : 13, 0, u % 5 ? 208 : 188, 0, 228));
        line(k, 19, -76, -114, 0, 0, 151, -5);
        layer(0, 0, t, () => line(red, 6, 0, 0, 0, -201));
      } else if (j === 7) {
        for (let n = 0; n < 9; n++)
          layer(sin(n) * 127, cos(n * 2) * 143, n + phase * 0.1, () =>
            box([red, k, gold, blue, b][n % 5], 0, 0, 302, 84, 42),
          );
      } else if (j === 8) {
        box(b, 0, 0, 539, 321);
        shape(red, -272, -161, 0, 67, 272, -161);
        dot(k, 0, 54, 47);
        leaf(91, 10, 1, k, 1.19);
      } else {
        box(white, 0, -105, 343, 294);
        box(k, 0, -33, 508, 77, 21);
        box(r, 0, 87, 468, 211, 31);
        for (let n = 0; n < 3; n++)
          for (let z = -4; z <= 4; z++)
            dot(b, z * 43, n * 46 + 31 + (n === 1 && z === Math.round(4 * beat) ? 8 : 0), 17);
        box(k, 0, 174, 202, 22, 6);
      }
    }
    star(-254, 185, 23 + 10 * beat);
    star(229, -203, 29 - 10 * beat, a);
    star(260, -264, 14);
  }
  return { draw, dispose() {} };
}
