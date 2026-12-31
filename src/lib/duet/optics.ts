import { project } from "../festival/motion";
import type { Sample } from "./catalog";
const { sin, cos } = Math;
export const controls = [
  "Arc length",
  "Current",
  "Grid pitch",
  "Bar height",
  "Band width",
  "Letter spacing",
  "Shower density",
  "Reflection",
  "Separation",
  "Confetti size",
];
export type Settings = {
  fx: number;
  word: string;
  density: number;
  size: number;
  angle: number;
  tracking: number;
  face: string;
  back: string;
  power: number;
};
export function expose(
  c: CanvasRenderingContext2D,
  img: HTMLCanvasElement | HTMLImageElement,
  sample: Sample,
  o: Settings,
) {
  const { s, w, t, p } = sample;
  const n = Math.round(p),
    reel = Math.floor(n / 64),
    u = t * 0.71 + p * 0.34,
    v = o.power;
  const [, cream, night, , pop] = s.colors;
  const radius = 360 + v * 42;
  c.setTransform(w / 900, 0, 0, w / 900, 0, 0);
  c.clearRect(0, 0, 900, 900);
  if (n % 64 === 0 && o.fx === 0) {
    c.save();
    c.translate(450, 450);
    c.rotate((p - n) * 0.22);
    c.scale(o.size, o.size);
    c.drawImage(img, -450, -450, 900, 900);
    c.restore();
  } else {
    project(c, img, {
      ...sample,
      ...o,
      h: w,
      p: p - reel * 64,
      site: s.lead,
      finish: 0,
      size: o.size * 0.86,
      angle: 0,
    });
  }
  c.setTransform(w / 900, 0, 0, w / 900, 0, 0);
  c.save();
  c.translate(450, 450);
  c.fillStyle = cream;
  c.strokeStyle = night;
  c.lineWidth = 2;
  c.lineCap = "round";
  function path(points: number[]) {
    c.beginPath();
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.stroke();
  }
  switch (reel) {
    case 0:
      for (let j = 0; j < 3; j++) {
        c.strokeStyle = j === 1 ? pop : cream;
        c.beginPath();
        const start = u * (j === 1 ? -0.58 : 0.42) + j * 2.1;
        c.arc(0, 0, radius + j * 14, start, start + 0.3 + v * 2.13);
        c.stroke();
      }
      break;
    case 1:
      for (let j = -6; j <= 6; j++) {
        c.strokeStyle = j % 2 ? cream : pop;
        c.globalAlpha = 0.57;
        const pts: number[] = [];
        for (let x = -400; x <= 400; x += 8)
          pts.push(x, j * 59 + (20 + 32 * v) * sin(x * 0.012 + u + j * 0.31));
        path(pts);
      }
      break;
    case 2: {
      const grid = 50 + v * 85;
      for (let j = -5; j <= 5; j++)
        for (let k = -5; k <= 5; k++) {
          const x = j * grid,
            y = k * grid;
          c.save();
          c.translate(x, y);
          c.rotate(sin(j + k + u) * 0.4);
          c.fillRect(-7, -1, 14, 2);
          c.fillRect(-1, -7, 2, 14);
          c.restore();
        }
      break;
    }
    case 3:
      for (let j = 0; j < 48; j++) {
        const h = 13 + Math.pow(0.5 + 0.5 * sin(u * 4 + j * 0.27), 2) * 140 * v;
        c.fillStyle = j % 3 ? cream : pop;
        c.fillRect(-361 + j * 15, 375 - h, 8, h);
      }
      break;
    case 4:
      c.globalAlpha = 0.43;
      c.rotate(0.39);
      c.fillStyle = night;
      for (let j = -6; j <= 6; j++) c.fillRect(-475, j * 94 + sin(u) * 49, 950, 12 + 43 * v);
      break;
    case 5:
      c.font = "bold 52px " + o.face;
      c.textBaseline = "middle";
      c.textAlign = "center";
      {
        const letters = [...(o.word.toUpperCase() + " ✳ ").repeat(6)].slice(0, 34);
        letters.forEach((letter, i) => {
          c.save();
          c.rotate(i * (0.164 + 0.043 * v) + u * 0.24);
          c.fillText(letter, 0, -376);
          c.restore();
        });
      }
      break;
    case 6:
      c.globalAlpha = 0.8;
      for (let j = 0; j < 50 + v * 153; j++) {
        const x = ((j * 83 + 42 * sin(j + u)) % 920) - 460,
          y = ((((j * 937 + u * (110 + (j % 11) * 30)) % 932) + 932) % 932) - 466;
        c.strokeStyle = j % 2 ? cream : pop;
        path([x, y, x - 8, y + 14 + (j % 22)]);
      }
      break;
    case 7:
      c.globalAlpha = 0.68;
      c.scale(1, -1);
      for (let j = 0; j < 37; j++)
        c.drawImage(
          img,
          0,
          w * (0.63 - j * 0.01),
          w,
          w * 0.01,
          28 * v * sin(u * 3 + j * 0.4) - 450,
          -166 - j * 8,
          900,
          9,
        );
      break;
    case 8:
      c.globalAlpha = 0.36;
      c.globalCompositeOperation = "screen";
      for (const d of [-1, 1]) {
        c.filter = "hue-rotate(" + d * 117 + "deg)";
        c.drawImage(img, -450 + d * (22 + 72 * v * cos(u)), -450 - 31 * d * sin(u), 900, 900);
      }
      break;
    case 9:
      for (let j = 0; j < 110; j++) {
        c.save();
        c.translate(
          ((j * 277) % 808) - 404 + 26 * sin(u + j),
          ((j * 79 + u * (27 + (j % 6) * 12)) % 850) - 425,
        );
        c.rotate(u + j * 12);
        c.fillStyle = [night, pop, cream][j % 3];
        c.fillRect(-5, -8, 6 + 6 * v, 4 + v * 24);
        c.restore();
      }
      break;
  }
  c.restore();
}
// At the midpoint every mask covers the frame, regardless of the travel path.
export function transition(cut: number, move: number, delta: number) {
  const v = Math.min(1, Math.max(0, (Math.abs(delta) - 0.16) / 0.292)),
    d = 1 - v;
  const x = 50 * d,
    y = 100 * v;
  const clips = [
    "circle(" + v * 72 + "%)",
    "inset(0 " + x + "%)",
    "inset(" + (100 - y) + "% 0 0)",
    "inset(" + x + "%)",
    "polygon(0 0, " +
      y +
      "% 0,100% " +
      y +
      "%,100% 100%, " +
      (100 - y) +
      "% 100%,0 " +
      (100 - y) +
      "%)",
    "polygon(50% " +
      (50 - y) +
      "%," +
      (50 + y) +
      "% 50%,50% " +
      (50 + y) +
      "%," +
      (50 - y) +
      "% 50%)",
    "ellipse(" + y + "% " + 0.72 * y + "%)",
    "inset(" + x + "% 0)",
  ];
  const moves = [
    "translateY(" + 100 * d + "%)",
    "translateX(" + 100 * d + "%)",
    "translateY(" + -100 * d + "%)",
    "translateX(" + -100 * d + "%)",
    "rotate(" + 137 * d + "deg) scale(" + v + ")",
    "translate(" + d * 100 + "%," + d * 100 + "%)",
    "skewX(" + d * 42 + "deg) scaleX(" + v + ")",
    "scale(" + v + ")",
    "rotateX(" + 89 * d + "deg)",
    "rotate(" + -98 * d + "deg) scale(" + v + ")",
  ];
  return { reveal: v, style: "clip-path:" + clips[cut] + ";transform:" + moves[move] };
}
