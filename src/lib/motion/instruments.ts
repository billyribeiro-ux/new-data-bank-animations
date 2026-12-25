import type { Rig } from "./motionRig";
import {
  hierarchy,
  treemap,
  treemapBinary,
  treemapDice,
  treemapSlice,
  treemapSquarify,
  treemapSliceDice,
} from "d3-hierarchy";
import { chord, ribbon, type Chord, type ChordSubgroup } from "d3-chord";
import { PI, sin, cos, hash, seq, tall } from "./kit";

export function blocks(f: Rig) {
  const { field, k, a, r, fg, hot, bg, line, at, box } = f;
  const n = 4 + (k % 4),
    w = Math.min(1010 / n, (r * 2.8) / n);
  for (let i = 0; i < n * n; i++) {
    const j = i % n,
      l = Math.floor(i / n),
      m = field(i, n * n);
    const x = (j - l) * w * 0.5,
      y = (j + l + 1 - n) * w * 0.24 + r * 0.34;
    const amp = [
      hash(i),
      l / n,
      j / n,
      Math.abs(l - j) / n,
      1 - j / n,
      hash(23 - i),
      1 - Math.hypot(j - n / 2, l - n / 2) / n,
      i % 2,
      Math.abs(sin(j + l)),
      hash(i + 7),
    ][k];
    const b =
      r *
      (0.16 +
        amp * 0.56 +
        0.19 * m.g +
        [0.23 * m.y, 0.21 * m.turn, 0.24 * m.x, 0.24 * sin(m.phase), 0.22 * Math.abs(m.y)][a]);
    const h = Math.max(12, b);
    at(x + m.x * w * 0.13, y + m.y * w * 0.12, () => {
      const u = w * 0.47,
        v = w * 0.22;
      line(
        [
          [-u, -h],
          [0, -h + v],
          [0, v],
          [-u, 0],
        ],
        fg,
        1,
        true,
      );
      line(
        [
          [0, -h + v],
          [u, -h],
          [u, 0],
          [0, v],
        ],
        hot,
        1,
        true,
      );
      const roof = [
        [-u, -h],
        [0, -h - v],
        [u, -h],
        [0, -h + v],
        [-u, -h],
      ];
      line(roof, bg, 1, true);
      line(roof, fg, 2);
      for (let j = 0; j < h - 32; j += 22) box(-u * 0.61, -h + v * 0.6 + j + 9, u * 0.32, 5, bg);
    });
  }
}
export function birds(f: Rig) {
  const { a, k, field, at, r, line, fg, hot, bg, q } = f;
  const n = 10 + k * 2;
  for (let i = 0; i < n; i++) {
    const m = field(i, n);
    const X = [
      (m.u - 0.5) * 945,
      464 * cos(m.t),
      390 * sin(m.t),
      m.s * m.u * 470,
      440 * cos(m.t * 2),
      425 * sin(m.t),
      m.s * 210,
      410 * cos(m.t),
      (hash(i) - 0.5) * 988,
      435 * sin(m.t * 2),
    ][k];
    const Y =
      r *
      [
        Math.abs(2 * m.u - 1) - 0.5,
        0.54 * sin(m.t),
        0.5 * cos(2 * m.t),
        m.u - 0.5,
        0.6 * sin(m.t),
        0.5 * sin(m.t * 2),
        1.35 * (m.u - 0.5),
        m.s * 0.41,
        hash(i + 7) - 0.5,
        0.5 * cos(m.t * 3),
      ][k];
    const t = a === 4 ? q : 0;
    const wing = 48 + 35 * sin((a === 0 ? 3 : 1) * m.phase);
    at(
      X * cos(t) - Y * sin(t) + 72 * m.x,
      Y * cos(t) +
        X * sin(t) * 0.48 +
        r * (0.19 * m.y + (a === 2 ? 0.33 * sin(m.phase) : a === 3 ? 0.21 * cos(q) : 0)),
      () => {
        line(
          [
            [-65, -wing],
            [0, 12],
            [21, 0],
          ],
          fg,
          1,
          true,
        );
        line(
          [
            [0, 12],
            [56, -wing * 0.78],
            [29, 7],
          ],
          hot,
          1,
          true,
        );
        line(
          [
            [-14, 46],
            [26, -16],
            [0, 9],
          ],
          fg,
          1,
          true,
        );
        f.dot(11, 6, 2, bg);
      },
      m.turn * 0.38 + (a === 1 ? 0.38 * sin(m.t) : 0.07),
      0.8 + 0.29 * m.g,
    );
  }
}
export function gauges(f: Rig) {
  const { k, a, seat, troupe, at, c, line, fg, hot, bg, label, field, dot } = f;
  troupe((i, n) => {
    const { x, y, spin, size } = seat(i),
      m = field(i, n);
    const t = m.phase,
      v = 0.5 + 0.46 * [m.x, m.y, sin(t), cos(t + m.g), m.turn][a];
    at(
      x + size * m.x * 0.12,
      y + size * m.y * 0.14,
      () => {
        function arc(r: number, start: number, end: number, color: string, b: number) {
          c.beginPath();
          c.arc(0, 0, r, start, end);
          c.strokeStyle = color;
          c.lineWidth = b;
          c.stroke();
        }
        const start = PI * 0.75,
          end = PI * 1.5;
        arc(89, start, start + end, fg, 4);
        arc(77, start, start + end * v, hot, 11);
        for (let j = 0; j <= 20; j++)
          at(
            0,
            0,
            () =>
              line(
                [
                  [95, 0],
                  [j % 5 ? 101 : 109, 0],
                ],
                fg,
                3,
              ),
            start + (j * end) / 20,
          );
        at(
          0,
          0,
          () =>
            line(
              [
                [-8, 5],
                [69, 0],
                [-8, -5],
              ],
              fg,
              1,
              true,
            ),
          start + v * end,
        );
        dot(0, 0, 10, hot);
        dot(0, 0, 5, bg);
        label(String(Math.round(v * (100 + k * 10))), 0, 51, 37, fg, tall);
      },
      spin + 0.16 * m.turn,
      size / 220,
    );
  });
}
export function market(f: Rig) {
  const { a, k, field, fg, hot, bg, h, at, box, label } = f;
  const n = 8 + k * 2;
  const values = Array.from({ length: n }, (_, i) => {
    const m = field(i, n);
    return { value: 1.35 + [m.x, m.y, m.g, cos(m.phase), m.turn][a] + 0.2 * m.x };
  });
  const root = hierarchy<{ value: number; children?: { value: number }[] }>({
    value: 0,
    children: values,
  }).sum((d) => d.value);
  const b = Math.min(h * 0.81, 1230);
  const tile = [treemapBinary, treemapSlice, treemapDice, treemapSquarify, treemapSliceDice][k % 5];
  const nodes = treemap<{ value: number }>().tile(tile).size([1110, b]).padding(5)(root).leaves();
  nodes.forEach((node, i) => {
    const { x0, x1, y0, y1 } = node,
      w = x1 - x0,
      height = y1 - y0,
      m = field(i, n);
    if (w < 1 || height < 1) return;
    at(
      (x0 + x1) / 2 - 555,
      (y0 + y1 - b) / 2,
      () => {
        box(-w / 2, -height / 2, w, height, i % 3 ? fg : hot);
        const size = Math.min(w * 0.28, height * 0.45, 72);
        label(String(Math.round((node.value ?? 0) * 32)), 0, 0, size, bg);
      },
      0.035 * m.turn,
      1 - 0.12 * Math.abs(m.y),
    );
  });
}
export function exchange(f: Rig) {
  const { c, k, a, field, fg, hot, r, at, q } = f;
  const n = 5 + k;
  const values = seq(n, (i) =>
    Array.from({ length: n }, (_, j) => {
      const m = field(i * n + j, n * n);
      return j === i
        ? 0
        : 0.25 + hash(i + j * 17) * (1.22 + [m.x, m.y, m.g, m.turn, sin(m.phase)][a]);
    }),
  );
  const flows = chord().padAngle(0.045)(values);
  const band = ribbon<Chord, ChordSubgroup>()
    .radius(r * 0.76)
    .context(c);
  at(
    0,
    0,
    () => {
      for (const arc of flows.groups) {
        c.beginPath();
        c.arc(0, 0, r * 0.83, arc.startAngle - PI / 2, arc.endAngle - PI / 2);
        c.lineWidth = r * 0.064;
        c.strokeStyle = arc.index % 2 ? fg : hot;
        c.stroke();
      }
      c.globalAlpha = 0.59;
      for (const flow of flows) {
        c.beginPath();
        band(flow);
        c.fillStyle = flow.source.index % 2 ? fg : hot;
        c.fill();
      }
    },
    field(0, n).turn * 0.24 + [0, q, 0.7 * cos(q), -q * 0.55, sin(q)][a],
  );
}
