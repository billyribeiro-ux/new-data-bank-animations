import { score, poses } from "./choreography";
import { palettes } from "./score";
const { PI, sin, cos } = Math,
  tau = PI * 2;
type C = CanvasRenderingContext2D;
export function painter(c: C, id: number, word: string, palette: number) {
  const spec = score(id),
    { art } = spec;
  const [paper, ink, pop] = palettes[palette];
  const title = word.trim().toUpperCase() || "FORM",
    chars = Array.from(title);
  function circle(x: number, y: number, r: number, color: string) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fill();
  }
  function path(data: number[], color: string, stroke = 0) {
    c.beginPath();
    for (let j = 0; j < data.length; j += 2) c.lineTo(data[j], data[j + 1]);
    if (stroke) {
      c.strokeStyle = color;
      c.lineWidth = stroke;
      c.stroke();
    } else {
      c.fillStyle = color;
      c.fill();
    }
  }
  function square(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function arc(r: number, a: number, b: number, col: string, w: number) {
    c.beginPath();
    c.arc(0, 0, r, a, b);
    c.strokeStyle = col;
    c.lineWidth = w;
    c.stroke();
  }
  function type(s: string, x: number, y: number, font: string, w: number, color: string) {
    c.fillStyle = color;
    c.font = font;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(s, x, y, w);
  }
  function mark(i: number, t: number) {
    const a = i % 3 === 0 ? pop : ink,
      b = i % 3 === 0 ? ink : pop,
      S = sin(t),
      B = cos(t);
    switch (art) {
      case 0: {
        const font = '400 60px "Archivo Black"';
        c.font = font;
        const w = c.measureText(title).width;
        c.scale(150 / Math.max(w, 1), 1.27);
        type(title, 0, 0, font, w + 1, a);
        break;
      }
      case 1: {
        const ch = chars[i % chars.length];
        type(ch, 6 * S, 6 * B, '400 118px "Instrument Serif"', 99, b);
        type(ch, 0, 0, '400 118px "Instrument Serif"', 99, a);
        break;
      }
      case 2: {
        square(-58, -33, 116, 66, a);
        circle(-58, 0, 7, paper);
        circle(58, 0, 7, paper);
        type(title, 0, -9, '700 32px "Barlow Condensed"', 96, paper);
        for (let j = 0; j < 19; j++) square(-45 + 5 * j, 9, 1 + ((j * 7) % 3), 10, paper);
        break;
      }
      case 3: {
        path([-47, -45, 26, -45, 47, -24, 47, 45, -47, 45], a);
        path([26, -45, 26, -24, 47, -24], b);
        type(title, -7, -22, '700 23px "Barlow Condensed"', 66, paper);
        for (let j = 0; j < 6; j++) square(-37, -1 + j * 7, 57 + 17 * sin(t + j), 3, paper);
        break;
      }
      case 4:
        circle(0, 0, 50, a);
        type(chars[i % chars.length], 0, 2, '400 69px "Archivo Black"', 76, paper);
        circle(33, 31, 8, b);
        break;
      case 5:
        arc(39, t, t + PI * 1.6, a, 17);
        arc(21, -t, -t + PI * 1.45, b, 7);
        circle(0, 0, 6, a);
        break;
      case 6:
        for (let j = 0; j < 8; j++) {
          circle(13 * cos(t + j * 0.29), 13 * sin(t + j * 0.29), 47 - 5 * j, j % 2 ? paper : a);
        }
        break;
      case 7:
        path([0, -56, 42, 1, 0, 55, -42, 1], a);
        path([0, -56, 42, 1, 0, 55, 13 * S, 2], b);
        path([-42, 1, 0, 55, 13 * S, 2], paper);
        break;
      case 8:
        for (let j = 0; j < 6; j++) {
          c.rotate(PI / 3);
          path([0, 0, 9 * S, -50, 33, -22], j % 2 ? a : b);
        }
        circle(0, 0, 9, paper);
        break;
      case 9:
        for (let j = 0; j < 10; j++) {
          c.rotate(PI / 5);
          square(-7, 26, 14, 24, a);
        }
        circle(0, 0, 38, a);
        circle(0, 0, 24, paper);
        circle(9 * S, 9 * B, 9, b);
        break;
      case 10:
        for (let j = 0; j < 8; j++) {
          c.beginPath();
          c.moveTo(-39, 39);
          c.quadraticCurveTo(60 * S, -45, 50 - j * 12, -51);
          c.strokeStyle = j === 0 ? b : a;
          c.lineWidth = 4;
          c.stroke();
        }
        break;
      case 11:
        for (let j = 0; j < 8; j++) {
          const x = -44 + j * 11;
          path([x, -36 + 8 * S, x + 7, -42, x + 7, 31, x, 42], j % 3 ? a : b);
        }
        break;
      case 12:
        path([-51, 35, -36, -30, 34, -47, 48, 6, 11, 45], a);
        path([-51, 35, 34, -47, 7 * S, 2], b);
        path([11, 45, 7 * S, 2, 48, 6], paper);
        break;
      case 13:
        path([-34, -45, 35, -45], a, 6);
        path([0, -45, S * 27, 24], a, 4);
        circle(27 * S, 24, 22, b);
        circle(27 * S, 24, 8, paper);
        break;
      case 14:
        for (let j = -3; j <= 3; j++) {
          const y = j * 12;
          c.beginPath();
          c.moveTo(-54, y);
          c.bezierCurveTo(-16, y + 50 * S, 22, y - 50 * S, 54, y);
          c.lineWidth = 6;
          c.strokeStyle = j === 0 ? b : a;
          c.stroke();
        }
        break;
      case 15:
        for (let j = 0; j < 7; j++) {
          c.rotate(tau / 7);
          c.beginPath();
          c.ellipse(0, 28, 10, 23, S * 0.4, 0, tau);
          c.fillStyle = a;
          c.fill();
        }
        circle(0, 0, 13, b);
        break;
      case 16:
        path([-48, -28, 31, -28, 47, -10, 47, 22, 31, 31, -48, 31], a);
        for (let j = 0; j < 4; j++) square(-39 + j * 20, -18, 14, 20, paper);
        circle(-24, 32, 10, b);
        circle(24, 32, 10, b);
        break;
      case 17:
        circle(0, 0, 25, a);
        c.rotate(t * 0.45);
        c.beginPath();
        c.ellipse(0, 0, 56, 15, 0, 0, tau);
        c.lineWidth = 4;
        c.strokeStyle = b;
        c.stroke();
        circle(56 * B, 15 * S, 7, b);
        break;
      case 18:
        for (let j = 0; j < 12; j++) {
          const h = 43 + 38 * sin(t + j * 0.44);
          square(8 * j - 45, -h / 2, 5, h, j % 3 ? a : b);
        }
        break;
      default:
        c.beginPath();
        c.moveTo(-49, 0);
        c.bezierCurveTo(-31, -67, 26 * S, -64, 44, -16);
        c.bezierCurveTo(72, 56, -43, 71, -49, 0);
        c.fillStyle = a;
        c.fill();
        circle(16 * S, 11 * B, 15, paper);
    }
  }
  return (p: number) => {
    const { width: w, height: h } = c.canvas;
    c.setTransform(1, 0, 0, 1, 0, 0);
    square(0, 0, w, h, paper);
    const short = Math.min(w, h);
    for (const v of poses(spec, p)) {
      const x = w * (0.5 + v.x * 0.45),
        y = h * (0.5 + v.y * 0.45);
      const sx = (0.42 * short + 0.58 * w) * v.width * 0.0096,
        sy = (0.56 * short + 0.44 * h) * v.height * 0.0096;
      const a = cos(v.angle),
        b = sin(v.angle);
      c.setTransform(a * sx, b * sx, -b * sy, a * sy, x, y);
      mark(v.index, v.phase);
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
  };
}
