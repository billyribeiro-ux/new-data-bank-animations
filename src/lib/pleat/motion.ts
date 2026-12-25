import { families, prints } from "./collection";
const split = (s: string) => s.split("|");
export const axes = [
  families,
  prints,
  split(
    "Inflate|Breathe|Undulate|Squeeze|Swing|Twist|Pinch|Fan|Flare|Shiver|Lean|Reach|Dip|Crest|Swirl|Stretch|Arch|Phase|Curl|Pendulum",
  ),
  split(
    "Turn|Rise|Sweep|Nod|Flyby|Approach|Heel|Tilt|Bank|Dolly|Arc|Swing|Dive|Climb|Skate|Crane|Float|Drift|Lift|Lunge",
  ),
  split("West|Rake|East|Top|Rim|Dusk|Window|Overhead|Stage|Foot"),
  split("Plain|Rib|Flute|Cord|Welt|Wave|Tuck|Twill|Pintuck|Crisp"),
  split("Even|Float|Surge|Recoil|Swing|Pause|Skip|Beat"),
];
const directional = (s: string) =>
  split(s).flatMap((a) => ["West", "North", "East", "South"].map((b) => a + " " + b));
const slides = directional("Slide|Roll|Bend|Pull|Magnify|Shear");
export const gates = [
  directional("Sail|Tooth|Ribbon|Lens|Wave|Fringe"),
  slides,
  slides,
  split("Glide|Cascade|Compress|Drift|Drop|Unfold|Stretch|Drum|Step|Swing"),
];
const count = (a: string[][]) => a.reduce((p, v) => p * v.length, 1);
export const total = count(axes),
  cuts = count(gates);
export function decode(id: number, fields = axes) {
  const v: number[] = [];
  for (let i = fields.length - 1; i >= 0; i--) {
    v[i] = id % fields[i].length;
    id = Math.floor(id / fields[i].length);
  }
  return v;
}
export const encode = (v: number[], fields = axes) =>
  v.reduce((p, n, i) => p * fields[i].length + n, 0);
// A family and print fix two axes. Each block needs 80,000 of its 320,000 seats.
export function shot(id: number, i: number) {
  const block = Math.floor(id / 100000) * 20 + (Math.floor(id / 25) % 20);
  const offset = ((Math.floor(id / 500) % 200) * 25 + (id % 25)) * 16 + i;
  return block * 320000 + ((offset * 114983 + 41039) % 320000);
}
export const cut = (id: number, i: number) => ((id * 15 + i) * 9721 + 479) % cuts;
export const clamp = (x: number) => Math.max(0, Math.min(1, x));
const pi = Math.PI;
const fixed = (v: number) => +v.toFixed(4);
function move(k: number, t: number) {
  const a = ((k % 4) * pi) / 2,
    m = Math.floor(k / 4),
    x = Math.cos(a),
    y = Math.sin(a);
  const travel = [50, 34, 10, 22, 9, 27][m] * t;
  return (
    "translate(" +
    fixed(travel * x) +
    "%," +
    fixed(travel * y) +
    "%) rotate(" +
    fixed([0, 42, -12, 6, 0, -4][m] * t) +
    "deg) scale(" +
    fixed(1 + [0, 0.3, 0.65, -0.18, 1.4, 0.22][m] * t) +
    ") skew(" +
    fixed(x * [0, 0, 12, 0, 0, 44][m] * t) +
    "deg," +
    fixed(y * [0, 0, 12, 0, 0, 44][m] * t) +
    "deg)"
  );
}
function edge(k: number, p: number) {
  const mode = Math.floor(k / 4),
    dir = k % 4;
  const point = (x: number, y: number) => {
    if (dir >= 2) x = 1 - x;
    return (dir % 2 ? [y, x] : [x, y]).map((v) => fixed(100 * v) + "%").join(" ");
  };
  const pts = [point(-0.02, 0)];
  for (let j = 0; j <= 48; j++) {
    const y = j / 48;
    const wave = [
      y - 0.5,
      Math.abs(((y * 6) % 1) - 0.5) - 0.25,
      Math.sin(y * 6 + p * 3),
      Math.sqrt(1 - (2 * y - 1) ** 2) - 0.5,
      Math.sin(y * 15 - p * 6) * 0.53,
      Math.cos(Math.floor(y * 16) * 7) * 0.36,
    ][mode];
    pts.push(point(p + 0.29 * Math.sin(pi * p) * wave, y));
  }
  return "polygon(" + pts.join(",") + "," + point(-0.02, 1) + ")";
}
export function transition(id: number, p: number, enter: boolean) {
  const [gate, outgoing, incoming, letters] = decode(id, gates);
  const t = enter ? 1 - p : p;
  return {
    mask: enter ? edge(gate, p) : "none",
    art: move(enter ? incoming : outgoing, t),
    text: move(enter ? incoming : outgoing, t * 0.55),
    reveal: letters,
    opacity: 1 - clamp(t * 1.36),
    offset: t * (enter ? 1 : -1),
  };
}
export function glyph(which: number, i: number, t: number) {
  const v = t * (1 + (i % 7) * 0.12),
    w = Math.sin(v * 3);
  const [x, y, r, s] = [
    [0, 70, 0, 0],
    [0, 130 * v, 0, 0],
    [0, 0, 0, -0.55],
    [65, -25, 0, 0],
    [0, -120, 12, 0],
    [-44, 40, -45, 0],
    [0, 42, 0, 0.65],
    [0, w * 70, 0, 0],
    [0, i % 2 ? 60 : -60, 0, 0],
    [w * 60, 10, 40, 0],
  ][which];
  return (
    "translate(" +
    fixed(x * v) +
    "%," +
    fixed(y * v) +
    "%) rotate(" +
    fixed(r * v) +
    "deg) scale(" +
    fixed(1 + s * Math.abs(v)) +
    ")"
  );
}
