import { interpolate } from "flubber";
import { getStroke } from "perfect-freehand";
import rough from "roughjs";
import { Delaunay } from "d3-delaunay";
import { forceSimulation, forceCollide, forceX, forceY } from "d3-force";
import { interpolateNumber, interpolateRgb } from "d3-interpolate";
import { createNoise2D } from "simplex-noise";
import { type Frame, sin, cos, PI, tau, seq, wrap, hash, clamp, bold, mono } from "./kit";

const target = Array.from({ length: 20 }, (_, j): [number, number] => [
  cos((j * PI) / 10) * (j % 2 ? 250 : 84),
  sin((j * PI) / 10) * (j % 2 ? 250 : 84),
]);
const disk = Array.from({ length: 40 }, (_, i): [number, number] => [
  215 * cos((tau * i) / 40),
  215 * sin((tau * i) / 40),
]);
const morph = interpolate(disk, target, { maxSegmentLength: 9 });
export function drawing(f: Frame) {
  const { c, r, h, slot, at, dot, line, fg, hot, q, p } = f;
  const t = 0.5 - 0.5 * cos(q);
  if (slot < 2) {
    const n = slot === 0 ? 1 : 16;
    for (let i = n - 1; i >= 0; i--) {
      at(
        0,
        0,
        () => {
          const path = new Path2D(morph(slot === 0 ? t : 0.5 + 0.5 * sin(q - i * 0.23)));
          if (slot === 0) {
            c.fillStyle = fg;
            c.fill(path);
          } else {
            c.lineWidth = 3;
            c.strokeStyle = i % 3 === 0 ? hot : fg;
            c.stroke(path);
          }
        },
        p * PI + i * 0.07,
        (r / 250) * (slot === 0 ? 1 : (i + 2) / 17),
      );
    }
  } else if (slot < 4) {
    for (let j = 0; j < (slot === 2 ? 1 : 3); j++) {
      const coords = seq(45 + Math.floor(p * 300), (i) => {
        const t = i / 345;
        return slot === 2
          ? [-500 + t * 1000 + 86 * sin(t * 40), r * 0.74 * cos(t * 40), 0.5 + 0.46 * cos(t * 40)]
          : [
              r * cos(22 * t + j * 0.36) * t,
              r * sin(22 * t + j * 0.36) * t,
              0.5 + 0.44 * sin(t * 24),
            ];
      });
      line(
        getStroke(coords, {
          size: slot === 2 ? 54 : 26,
          thinning: 0.95,
          simulatePressure: false,
          last: true,
        }),
        j % 2 ? hot : fg,
        1,
        true,
      );
    }
  } else if (slot < 6) {
    const rc = rough.canvas(c.canvas);
    if (slot === 4)
      for (let j = 0; j < 8; j++) {
        at(
          0,
          0,
          () =>
            rc.ellipse(0, 0, 2 * r, r * (0.35 + 0.28 * sin(j + q)), {
              roughness: 2,
              stroke: fg,
              strokeWidth: 4,
              seed: 30 + j,
            }),
          q * 0.5 + j * 0.39,
        );
        dot(r * cos(q + j * 0.78), r * sin(q + j * 0.78), 14, hot);
      }
    else
      for (let i = 0; i < 6; i++) {
        at(
          ((i % 3) - 1) * 344,
          (i < 3 ? -1 : 1) * h * 0.21,
          () => {
            const n = 3 + i;
            const points = Array.from({ length: n }, (_, k): [number, number] => [
              cos((tau * k) / n) * 135,
              sin((tau * k) / n) * 135,
            ]);
            rc.polygon(points, {
              fill: i % 2 ? fg : hot,
              roughness: 2,
              stroke: fg,
              strokeWidth: 3,
              hachureGap: 5 + 6 * sin(p * PI),
              hachureAngle: 180 * p + i * 20,
              seed: i + 1,
            });
          },
          q / nSides(i),
          Math.min(1, h / 770),
        );
      }
  } else if (slot === 6) {
    for (let j = 0; j < 9; j++) {
      const x = (j - 4) * 126,
        y = h * 0.44,
        rise = h * (0.21 + hash(j) * 0.54) * (0.32 + p * 0.68),
        bend = 40 * sin(q + j);
      line(
        seq(45, (i) => [x + sin(((i / 44) * PI) / 2) * bend, y - (rise * i) / 44]),
        fg,
        5,
      );
      for (let i = 0; i < 7; i++)
        at(
          x + bend,
          y - rise,
          () => {
            c.beginPath();
            c.ellipse(29, 0, 34, 13, 0, 0, tau);
            c.fillStyle = j % 2 ? hot : fg;
            c.fill();
          },
          (i * tau) / 7 + q * 0.28,
          0.32 + 0.68 * p,
        );
      dot(x + bend, y - rise, 14, f.bg);
    }
  } else {
    for (let i = 0; i < 45; i++) {
      const k = wrap(hash(i) + p * 0.65);
      const x = hash(i + 44) * 1230 - 615,
        y = (k - 0.5) * (h + 200);
      at(
        x,
        y,
        () =>
          line(
            seq(12, (n) => [
              cos((n * PI) / 6) * (n % 2 ? 52 : 14),
              sin((n * PI) / 6) * (n % 2 ? 52 : 14),
            ]),
            i % 2 ? fg : hot,
            1,
            true,
          ),
        q + i,
        0.4 + hash(i + 2),
      );
    }
  }
}
function nSides(i: number) {
  return i + 3;
}

export function spatial(f: Frame) {
  const { c, at, slot, fg, bg, hot, h, p, q, r, box, line, textBox, text, dot } = f;
  const project = (x: number, y: number, z: number) => [
    (x * 700) / (900 + z),
    (y * 700) / (900 + z),
  ];
  const turn = (x: number, y: number, z: number) => {
    const a = x * cos(q) - z * sin(q),
      b = x * sin(q) + z * cos(q),
      v = 0.46 + 0.3 * sin(q);
    return [a, y * cos(v) - b * sin(v), y * sin(v) + b * cos(v)];
  };
  if (slot === 0) {
    for (let i = 28; i >= 0; i--) {
      const t = (i + 1 - wrap(5 * p)) / 28;
      at(
        0,
        0,
        () => {
          c.strokeStyle = i % 4 ? fg : hot;
          c.lineWidth = 7;
          c.strokeRect(-310, -195, 620, 390);
        },
        i * 0.087 + q,
        0.1 + 2.85 * (1 - t) ** 4,
      );
    }
  } else if (slot === 1) {
    for (let i = -9; i < 10; i++) {
      const a = (i * PI) / 20;
      line(
        seq(65, (j) => {
          const v = turn(
            r * cos(a) * sin((j * tau) / 64),
            r * sin(a),
            r * cos(a) * cos((j * tau) / 64),
          );
          return project(v[0], v[1], v[2]);
        }),
        i === 0 ? hot : fg,
        2,
      );
    }
    for (let j = 0; j < 14; j++)
      line(
        seq(51, (k) => {
          const a = PI * (k / 50 - 0.5),
            v = turn(
              r * cos(a) * sin((j * tau) / 14),
              r * sin(a),
              r * cos(a) * cos((j * tau) / 14),
            );
          return project(v[0], v[1], v[2]);
        }),
        hot,
        2.5,
      );
  } else if (slot === 2) {
    const points = seq(8, (i) =>
      turn((i % 2 ? 1 : -1) * r * 0.64, (i & 2 ? 1 : -1) * r * 0.64, (i & 4 ? 1 : -1) * r * 0.64),
    );
    const faces = [
      [0, 1, 3, 2],
      [4, 5, 7, 6],
      [0, 1, 5, 4],
      [2, 3, 7, 6],
      [0, 2, 6, 4],
      [1, 3, 7, 5],
    ];
    const depth = (face: number[]) => face.reduce((s, k) => s + points[k][2], 0);
    faces
      .map((face, i) => ({ face, i }))
      .sort((a, b) => depth(b.face) - depth(a.face))
      .forEach(({ face, i }) => {
        const coords = face.map((k) => project(points[k][0], points[k][1], points[k][2]));
        line(coords, [fg, hot, bg][i % 3], 3, true);
        line([...coords, coords[0]], fg, 6);
      });
  } else if (slot === 3) {
    const cards = seq(10, (i) => [sin((i * tau) / 10 + q) * 465, cos((i * tau) / 10 + q), i]).sort(
      (a, b) => a[1] - b[1],
    );
    for (const [x, z, i] of cards)
      at(
        x,
        z * h * 0.12,
        () => {
          box(-130, -h * 0.24, 260, h * 0.48, i % 2 ? hot : fg);
          textBox(String(i + 1).padStart(2, "0"), 0, 0, 215, h * 0.22, bg);
        },
        -0.09 * z,
        0.79 + z * 0.23,
      );
  } else if (slot === 4) {
    for (let j = -10; j <= 10; j++)
      at(
        0,
        r * 0.83,
        () => {
          box(-140, -r * 1.6, 280, r * 1.6, j % 2 ? hot : fg);
          textBox(text, 0, -r * 1.44, 225, r * 0.14, bg);
        },
        j * (0.033 + 0.125 * sin(PI * p)),
      );
  } else if (slot === 5) {
    for (let k = 0; k < 34; k++) {
      const a = (k / 34) * tau + q;
      line(
        seq(65, (j) => {
          const t = (j + 1) / 65,
            angle = a + (1 - t) ** 3 * 5;
          return [cos(angle) * t * 740, sin(angle) * t * h * 0.48 - 110 * (1 - t)];
        }),
        k % 5 ? fg : hot,
        2,
      );
    }
    dot(0, -110, 28, hot);
  } else if (slot === 6) {
    for (let k = 0; k < 34; k++) {
      const a = k * 0.21 + q;
      const x = (k / 33 - 0.5) * 1020,
        y = sin(a) * r * 0.69;
      line(
        [
          [x, y],
          [x, -y],
        ],
        fg,
        5,
      );
      dot(x, y, 14 + 8 * cos(a), hot);
      dot(x, -y, 14 - 8 * cos(a), fg);
    }
  } else {
    const x = 240 * sin(q),
      y = -h * 0.22;
    for (let i = -10; i <= 10; i++)
      line(
        [
          [x, y],
          [i * 166, h * 0.5],
        ],
        fg,
        2,
      );
    for (let i = 0; i < 21; i++) {
      const t = wrap(i / 21 + p * 0.48);
      line(
        [
          [-600, y + t * t * h * 0.72],
          [600, y + t * t * h * 0.72],
        ],
        fg,
        1 + 3 * t,
      );
    }
    dot(x, y - r * 0.25, r * 0.22, hot);
  }
}

let seed = 23;
const noise = createNoise2D(() => hash(seed++));
const forces = new Map<number, number[][][]>();
function physics(slot: number) {
  if (forces.has(slot)) return forces.get(slot)!;
  const nodes = seq(80, (i) => [hash(i) * 1060 - 530, hash(i + 103) * 610 - 305]).map(
    ([x, y], i) => ({ x, y, r: slot === 0 ? 7 : 11 + 30 * hash(i + 453) }),
  );
  const sim = forceSimulation(nodes)
    .stop()
    .force("x", forceX(0).strength(slot === 0 ? 0.06 : 0.034))
    .force("y", forceY(0).strength(0.075))
    .force(
      "avoid",
      forceCollide<(typeof nodes)[number]>((d) => d.r + 1.4),
    );
  const samples = Array.from({ length: 80 }, () => {
    sim.tick();
    return nodes.map((d) => [d.x, d.y, d.r]);
  });
  forces.set(slot, samples);
  return samples;
}
export function particles(f: Frame) {
  const { slot, q, p, c, h, r, dot, line, fg, hot, bg, at } = f;
  if (slot < 2) {
    const samples = physics(slot),
      t = 1 - (1 - p) ** 2,
      j = Math.min(78, Math.floor(t * 79)),
      k = t * 79 - j;
    samples[j].forEach(([x, y, radius], i) => {
      const next = samples[j + 1][i];
      const a = x + (next[0] - x) * k,
        b = (y + (next[1] - y) * k) * Math.min(1, h / 760);
      dot(a, b, radius, i % 4 ? fg : hot);
      if (slot === 1) dot(a, b, radius * 0.48, bg);
    });
  } else if (slot < 4) {
    const pts = Array.from({ length: 70 }, (_, i): [number, number] => [
      hash(i) * 1210 - 605 + 66 * sin(q + i),
      hash(i + 73) * h - h * 0.5 + 66 * cos(q + i),
    ]);
    const d = Delaunay.from(pts),
      cells = d.voronoi([-600, -h / 2, 600, h / 2]);
    if (slot === 2) {
      c.strokeStyle = fg;
      c.lineWidth = 1.8;
      c.beginPath();
      d.render(c);
      c.stroke();
      pts.forEach(([x, y], i) => dot(x, y, i % 5 === 0 ? 12 : 5, hot));
    } else
      for (let i = 0; i < pts.length; i++) {
        c.fillStyle = [fg, hot, bg][i % 3];
        c.strokeStyle = bg;
        c.lineWidth = 7;
        c.beginPath();
        cells.renderCell(i, c);
        c.fill();
        c.stroke();
      }
  } else if (slot === 4) {
    for (let i = 0; i < 360; i++) {
      const u = hash(i),
        a = i * 2.3999,
        v = wrap(p + u),
        k = r * (0.09 + v * v * 1.7);
      line(
        [
          [k * cos(a), k * sin(a)],
          [(k + v * 90) * cos(a), (k + v * 90) * sin(a)],
        ],
        i % 4 ? fg : hot,
        1 + 4 * u,
      );
    }
  } else if (slot === 5) {
    for (let i = 0; i < 700; i++) {
      let x = hash(i) * 1400 - 700,
        y = hash(i + 978) * h - h / 2;
      const pts = seq(14, () => {
        const a = noise(x * 0.0022 + p * 1.4, y * 0.0028) * 4;
        x += cos(a) * 6;
        y += sin(a) * 6;
        return [x, y];
      });
      line(pts, i % 4 ? fg : hot, 1 + hash(i + 45) * 2);
    }
  } else if (slot === 6) {
    for (let i = 0; i < 32; i++) {
      const x = (i - 15.5) * 31,
        y = -h * 0.46;
      const b = 0.6 * sin(q * 1.72 + i * 0.21);
      const k = h * (0.42 + i * 0.014),
        end = [x + k * sin(b), y + k * cos(b)];
      line([[x, y], end], fg, 2);
      dot(end[0], end[1], 16, i % 3 ? fg : hot);
    }
  } else {
    for (let j = 0; j < 180; j++) {
      const x = wrap(hash(j) + p * 0.7) * 1360 - 680,
        y = (hash(j + 459) - 0.5) * h * 0.68 + 0.18 * h * sin(x * 0.006 + q);
      at(
        x,
        y,
        () =>
          line(
            [
              [-15, -9],
              [18, 0],
              [-15, 9],
              [-8, 0],
            ],
            j % 4 ? fg : hot,
            1,
            true,
          ),
        cos(x * 0.006 + q) * 0.85,
        hash(j + 38) + 0.6,
      );
    }
  }
}
export function data(f: Frame) {
  const { p, slot, fg, hot, h, r, q, bg, at, line, dot, label, box, textBox } = f;
  const colour = interpolateRgb(fg, hot);
  const n = (i: number) => interpolateNumber(hash(i + 12), hash(i + 37))(p);
  if (slot === 0) {
    const ranks = Array.from({ length: 6 }, (_, i) => ({ i, value: n(i) }));
    ranks.forEach(({ i, value }) => {
      const rank = ranks.reduce(
        (s, b) => s + (b.i === i ? 0 : clamp(0.5 + (b.value - value) * 13)),
        0,
      );
      const y = (rank - 2.5) * h * 0.136;
      box(-415, y - h * 0.046, 100 + 710 * value, h * 0.092, colour(i / 5));
      label("0" + (i + 1), -492, y, 32);
      label(Math.round(value * 100) + "%", -245 + 710 * value, y, 30);
    });
  } else if (slot === 1) {
    for (let i = 0; i < 84; i++)
      at(
        0,
        0,
        () => box(-6, r * 0.39, 12, r * (0.09 + n(i) * 0.58), colour(i / 84)),
        (i * tau) / 84,
      );
    label(String(1 + Math.round(p * 11)).padStart(2, "0"), 0, 0, r * 0.39, fg, bold);
  } else if (slot === 2) {
    for (let j = 0; j < 8; j++) {
      const signal = (i: number, l: number) =>
        h *
        ((l - 4) * 0.077 +
          sin(q + i * 0.06 + l * 0.28) * 0.115 +
          cos(i * 0.085 + l * 0.28 - q) * 0.05);
      line(
        [
          ...seq(125, (i) => [i * 10 - 620, signal(i, j)]),
          ...seq(125, (i) => [620 - i * 10, signal(124 - i, j + 1)]),
        ],
        colour(j / 7),
        1,
        true,
      );
    }
  } else if (slot === 3) {
    for (let i = 0; i < 200; i++) {
      const s = clamp(p * 200 - i);
      dot(((i % 20) - 9.5) * 49, (Math.floor(i / 20) - 4.5) * h * 0.079, 7 + 11 * s, s ? hot : fg);
    }
  } else if (slot === 4) {
    for (let i = 0; i < 63; i++)
      at(
        0,
        r * 0.17,
        () => box(-5, -r, 10, i % 5 === 0 ? 72 : 39, i / 62 < p ? hot : fg),
        -2.3 + (4.6 * i) / 62,
      );
    at(
      0,
      r * 0.17,
      () =>
        line(
          [
            [0, 0],
            [0, -r * 0.7],
          ],
          hot,
          10,
        ),
      -2.3 + 4.6 * p,
    );
    dot(0, r * 0.17, 22, fg);
    label(String(Math.round(p * 8100)), 0, r * 0.66, 64);
  } else if (slot === 5) {
    for (let i = 0; i < 7; i++) {
      const a = (i - 3) * h * 0.12,
        b = (n(i + 3) - 0.5) * h * 0.78;
      line(
        [
          [-420, a],
          [420, b],
        ],
        colour(i / 6),
        5,
      );
      dot(-420, a, 13);
      dot(420, b, 13, hot);
      label("0" + (i + 1), -489, a, 28);
      label(Math.round(n(i + 3) * 100) + "", 490, b, 26);
    }
  } else if (slot === 6) {
    for (let j = 1; j <= 6; j++) {
      const pts = seq(9, (i) => {
        const s = r * (j === 6 ? 0.16 + n(i % 8) * 0.84 : j / 5);
        return [s * sin((i * PI) / 4), s * cos((i * PI) / 4)];
      });
      line(pts, j === 6 ? hot : fg, j === 6 ? 9 : 1.6);
      if (j === 6) for (const [x, y] of pts) dot(x, y, 13, hot);
    }
  } else {
    const val = String(Math.floor(p * 987654)).padStart(6, "0");
    for (let i = 0; i < 6; i++) {
      const x = (i - 2.5) * 175;
      box(x - 83, -h * 0.23, 166, h * 0.46, i < 3 ? fg : hot);
      textBox(val[i], x, 0, 120, h * 0.28, bg, mono);
      box(x - 83, -2, 166, 4, bg);
    }
  }
}
