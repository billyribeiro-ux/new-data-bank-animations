import type { Pen } from "./brush";
import { colors } from "./catalog";
const { sin, cos, PI } = Math;
export function cast(b: Pen, j: number, w: number, t: number, p: (typeof colors)[number]) {
  const { c, rect, oval, poly, line, svg, gradient, at, r } = b,
    { sun: l, ink: d, sky: a, haze: h } = p;
  const gold = gradient(-150, 60, l, h, a, d),
    shade = gradient(-140, 100, a, d),
    paper = gradient(-90, 125, l, h);
  function prop(x: number, y: number) {
    rect(x - 16, y - 5, 36, 10, d);
    oval(x, y, 4, 46 * Math.abs(sin(t * 17)) + 2, d);
    oval(x, y, 3, 45, l + "66");
  }
  function wing(length: number, span: number, feather: boolean) {
    const flap = sin(t * 2.4 + j * 0.3);
    const u = length * 0.48,
      v = -span * (0.46 + flap * 0.63);
    const tip = span * (-0.5 - sin(t * 2.4 - 0.72) * 0.86);
    c.beginPath();
    c.moveTo(-38, 8);
    c.quadraticCurveTo(u * 0.45, v * 0.38 - 60, u, v - 24);
    c.quadraticCurveTo(u + 55, v - 28, length, tip);
    for (let i = 0; i < 12; i++) {
      const q = i / 12;
      const x = length - (length - u + 26) * q,
        y = tip * (1 - q) + v * q + 70 * q;
      c.quadraticCurveTo(x - 21, y + 25, x - 32, y + 6);
    }
    c.quadraticCurveTo(24, 100, -38, 8);
    b.fill(feather ? d : shade);
    for (let i = 0; i < 13; i++) {
      const q = i / 13;
      line(
        (feather ? h : l) + "88",
        1.2,
        u - 40,
        v + 8,
        length - (length - u + 26) * q,
        tip * (1 - q) + v * q + 60 * q,
      );
    }
  }
  switch (j) {
    case 0: {
      // Ribbed gas cells and a cable-suspended observation deck.
      const bow = -288;
      for (const side of [-1, 1]) {
        poly(d, 104, 0, 215, side * (126 + w * 2), 302, side * (119 + w * 2), 267, 0);
        poly(a, 163, 0, 231, side * 116, 254, side * 116, 230, 0);
        for (let i = 0; i < 9; i++)
          line(h + "77", 1, 166 + i * 10, 0, 213 + i * 9, side * (120 + w));
      }
      for (let i = -3; i <= 3; i++) {
        line(d, 2, i * 66, -12, i * 38, 124);
        line(d, 1, i * 66, -12, -i * 27, 124);
      }
      c.save();
      c.beginPath();
      c.moveTo(bow, 0);
      c.bezierCurveTo(-287, -130, -30, -162, 254, -37);
      c.quadraticCurveTo(330, 0, 254, 37);
      c.bezierCurveTo(-30, 162, -287, 130, bow, 0);
      c.closePath();
      c.clip();
      rect(-300, -140, 615, 290, gradient(-115, 103, l, h, a, d, d));
      for (let i = -6; i <= 6; i++) {
        const y = i * 21;
        c.beginPath();
        c.moveTo(bow, 0);
        c.bezierCurveTo(-266, y * 1.18, 8, y * 1.32, 296, 0);
        c.strokeStyle = i < 0 ? l + "91" : h + "60";
        c.lineWidth = 1.6;
        c.stroke();
      }
      for (let i = -7; i <= 7; i++) {
        const x = i * 37;
        c.beginPath();
        c.moveTo(x + 17, -150);
        c.quadraticCurveTo(x - 53, 0, x + 17, 150);
        c.lineWidth = i % 5 ? 1.4 : 14;
        c.strokeStyle = d + (i % 5 ? "69" : "cf");
        c.stroke();
      }
      for (let i = 0; i < 750; i++) {
        rect(r() * 600 - 300, r() * 240 - 120, r() * 5, 0.8, l + "55");
      }
      c.font = "bold 41px Georgia";
      c.fillStyle = l;
      c.fillText("K" + String(w + 1).padStart(2, "0"), -83, 23);
      c.restore();
      line(d, 3, -330, 0, bow, 0);
      prop(305, 0);
      poly(d, -146, 109, 139, 109, 87, 137, -86, 154, -126, 145);
      rect(-116, 118, 210, 7, a);
      for (let i = 0; i < 19; i++) rect(i * 11 - 111, 119, 6, 4, l);
      prop(135, 129);
      line(d, 2, -11, 136, -11, 175);
      oval(-11, 176, 4, 4, l);
      break;
    }
    case 1: {
      for (let i = -1; i <= 1; i++) {
        const x = i * 126,
          y = -202 + Math.abs(i) * 48;
        line(d, 6, x, y, x, 120);
        line(d, 1, -272, 84, x, y, 265, 77);
        poly(i === 0 ? a : d, x, y, x + 63, y + 11, x, y + 17);
        for (let k = 0; k < 3; k++) {
          const yy = y + 30 + k * 78,
            wind = 12 * sin(t * 2 + k + i);
          line(d, 4, x - 52, yy, x + 68, yy - 4);
          c.beginPath();
          c.moveTo(x - 51, yy);
          c.lineTo(x + 68, yy - 4);
          c.quadraticCurveTo(x + 37 + wind, yy + 46, x + 58, yy + 70);
          c.quadraticCurveTo(x, yy + 61, x - 57, yy + 72);
          c.quadraticCurveTo(x - 94 + wind, yy + 31, x - 51, yy);
          b.fill((k + i + w) % 3 === 0 ? shade : paper);
          for (let n = -2; n < 3; n++)
            line(d + "40", 1, x + n * 19, yy, x + n * 19 - 10 + wind, yy + 39, x + n * 19, yy + 65);
        }
      }
      poly(d, -274, 88, 263, 77, 205, 143, -144, 151, -211, 127);
      line(h, 3, -210, 106, 233, 94);
      for (let i = 0; i < 22; i++) rect(i * 17 - 159, 118 - i * 0.5, 7, 4, l);
      for (let i = 0; i < 45; i++) {
        const x = r() * 720 - 360;
        rect(x, 144 + r() * 32 + sin(t * 2 + x) * 4, r() * 62, 2, l + "9b");
      }
      break;
    }
    case 2: {
      for (let i = -3; i <= 3; i++) line(d, 1.6, i * 22, 87, i * 9, 180);
      c.save();
      c.beginPath();
      c.moveTo(-38, 125);
      c.bezierCurveTo(-345, -208, -33, -230, 0, -230);
      c.bezierCurveTo(122, -231, 287, -117, 38, 125);
      c.clip();
      rect(-220, -232, 440, 361, gradient(-228, 130, l, a, d));
      for (let i = -4; i < 5; i++) {
        c.beginPath();
        c.moveTo(0, -231);
        for (const side of [0, 1]) {
          const v = i + side;
          if (!side) c.bezierCurveTo(v * 69, -189, v * 38, -20, v * 10, 134);
          else {
            c.lineTo(v * 10, 134);
            c.bezierCurveTo(v * 38, -20, v * 69, -189, 0, -231);
          }
        }
        b.fill(i % 2 ? d + "ae" : l + "80");
      }
      rect(-190, -42, 380, 20, d);
      rect(-190, -19, 380, 3, l);
      c.restore();
      rect(-36, 120, 72, 12, d);
      oval(0, 149, 9, 8 + 6 * sin(9 * t), l);
      poly(d, -36, 173, 36, 173, 30, 212, -30, 212);
      for (let i = 0; i < 4; i++) rect(-30, 180 + i * 7, 60, 2, h);
      break;
    }
    case 3: {
      const sweep = cos(t * 0.8);
      poly(l + "52", 0, -122, 1100 * sweep, -250, 1100 * sweep, 54);
      poly(d, -211, 210, -127, 152, -81, 137, 77, 139, 231, 211);
      poly(paper, -73, 159, -31, -93, 31, -93, 73, 159);
      poly(d, 6, -93, 31, -93, 73, 159, 24, 159);
      for (let i = 0; i < 4; i++) {
        const y = -78 + i * 64,
          u = 36 + i * 10;
        poly(a, -u, y, u, y - 12, u + 5, y + 18, -u - 5, y + 32);
        rect(-10, y + 40, 13, 18, d);
      }
      rect(-64, -98, 128, 10, d);
      rect(-38, -150, 76, 50, d);
      rect(-31, -145, 62, 42, l);
      for (let i = -3; i <= 3; i++) rect(i * 10, -145, 2, 45, a);
      poly(d, -57, -149, 0, -194, 57, -149);
      line(d, 3, 0, -188, 0, -223);
      for (let i = -6; i <= 6; i++) line(d, 1.4, i * 10, -118, i * 10, -94);
      line(d, 2, -60, -118, 60, -118);
      break;
    }
    case 4: {
      line(d, 3, 58, 13, 243, 63, 267, 64);
      line(d, 3, 62, 18, 264, 85);
      at(10, -4, 0.2, 0.87, () => {
        c.scale(-1, 1);
        wing(234, 151, true);
      });
      svg(
        paper,
        "M118 15 Q26 -35 -58 -3 C-114 12 -71 -110 -166 -82 L-158 -72 C-95 -89 -137 55 -43 39 Q49 63 118 15",
      );
      oval(-165, -78, 23, 12, l);
      poly(d, -174, -83, -260, -67, -167, -72);
      oval(-175, -78, 3, 3, d);
      at(12, 13, -0.1, 1, () => wing(265, 190, false));
      break;
    }
    case 5: {
      for (let i = -7; i <= 7; i++) {
        rect(i * 130, 85, 13, 760, d);
        line(d, 5, i * 130, 90, i * 130 + 130, 232, i * 130 + 130, 90, i * 130, 232);
      }
      rect(-1800, 68, 3600, 26, d);
      rect(-1800, 75, 3600, 2, h);
      const travel = sin(t * 0.42) * 94;
      at(travel, 0, 0, 1, () => {
        for (let i = 0; i < 8; i++) {
          const x = i * 194 - 116;
          rect(x, -35, 187, 81, d);
          rect(x, -20, 187, 44, h);
          for (let q = 0; q < 8; q++) {
            rect(x + q * 22 + 7, -12, 16, 24, q === w % 8 ? l : d);
            rect(x + q * 22 + 7, -12, 16, 3, l);
          }
        }
        svg(d, "M-330 36 Q-298 -28 -241 -37 L-127 -36 V47 H-321 Z");
        poly(l, -288, 2, -252, -21, -206, -21, -217, 2);
        for (let i = 0; i < 15; i++)
          at(-270 + i * 46, 46, t * 5, 1, () => {
            oval(0, 0, 21, 21, d);
            line(a, 3, -16, 0, 16, 0);
          });
        poly(l + "65", -307, 25, -800, 15, -800, 67);
      });
      break;
    }
    case 6: {
      for (let i = 1; i < 8; i++)
        at(0, 0, i * 0.42 + w, 1, () => {
          const u = 89 + 24 * i,
            v = u * 0.41,
            q = (t * (i % 2 ? 1 : -1) * 2) / i + i * 4;
          c.beginPath();
          c.ellipse(0, 0, u, v, 0, 0, PI * 2);
          c.strokeStyle = d;
          c.lineWidth = 2;
          c.stroke();
          oval(u * cos(q), v * sin(q), 10 + i, 10 + i, d);
          oval(u * cos(q) - 4, v * sin(q) - 3, 6 + i, 6 + i, i % 2 ? l : a);
        });
      oval(0, 0, 70, 70, gold);
      for (let i = 0; i < 96; i++) {
        const u = (i * PI) / 48 + t * 0.09;
        line(
          d,
          1.4,
          277 * cos(u),
          277 * sin(u),
          (i % 4 ? 284 : 300) * cos(u),
          (i % 4 ? 284 : 300) * sin(u),
        );
      }
      break;
    }
    case 7: {
      for (let i = -2; i < 3; i++)
        at(i * 128, 420, sin(t * 0.8 + i) * 0.11, 1, () => {
          const y = -447 + Math.abs(i) * 82;
          c.beginPath();
          c.moveTo(0, 40);
          c.quadraticCurveTo(-48, y * 0.5, 0, y);
          c.lineWidth = 6;
          c.strokeStyle = d;
          c.stroke();
          for (let j = 0; j < 7; j++)
            oval(j % 2 ? 24 : -48, j * 46 - 311, 72, 21, d, j % 2 ? -0.8 : 0.8);
          at(0, y, sin(t + i) * 0.18, 1, () => {
            for (let j = 0; j < 21; j++) {
              const q = (2 * j * PI) / 21;
              oval(76 * cos(q), 76 * sin(q), 68 + sin(j * 7 + t) * 14, 19, j % 3 ? paper : a, q);
            }
            oval(0, 0, 48, 48, d);
            for (let j = 0; j < 97; j++) {
              const q = j * 2.4;
              oval(cos(q) * 4 * Math.sqrt(j), sin(q) * 4 * Math.sqrt(j), 2, 2, h);
            }
          });
        });
      break;
    }
    case 8: {
      c.beginPath();
      c.moveTo(0, 22);
      c.bezierCurveTo(150, 40, 210, sin(t) * 80, 404, 103 * cos(t));
      c.lineWidth = 5;
      c.strokeStyle = d;
      c.stroke();
      at(22, 0, 0.17, 1, () => {
        c.scale(-1, 1);
        wing(241, 139, false);
      });
      svg(
        d,
        "M-156 -14 Q-195 -52 -188 -65 Q-158 -24 -116 -40 Q20 -60 147 16 Q25 64 -130 26 Q-179 11 -204 42 Q-205 18 -156 -14",
      );
      oval(-134, -13, 6, 4, l);
      at(0, 0, 0.23, 1.17, () => wing(229, 137, true));
      break;
    }
    case 9: {
      for (let i = 0; i < 10; i++)
        rect(-267 + i * 11, 275 - i * 10, 534 - i * 22, 12, i % 2 ? d : shade);
      for (const x of [-174, 114]) {
        rect(x, -47, 60, 239, d);
        for (let i = 0; i < 6; i++) rect(x + 4 + i * 9, -40, 3, 232, h + "65");
      }
      for (let i = 0; i < 17; i++)
        at(0, -45, (i * PI) / 17, 1, () => poly(d, -177, 0, -115, 0, -113, 20, -174, 30));
      at(0, -38, t * 0.36, 1, () => {
        for (let i = 0; i < 32; i++) {
          c.rotate(PI / 16);
          rect(94, -4, i % 4 ? 9 : 18, 7, d);
        }
        oval(0, 0, 67, 67, gold);
        rect(-3, -87, 6, 174, d);
      });
      break;
    }
  }
}
