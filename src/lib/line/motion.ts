import { regions, stock, routes, skies } from "./atlas";
const names = (s: string) => s.split("|");
export const axes = [
  regions,
  routes,
  stock,
  skies.map((s) => s.name),
  names(
    "Tracking|Flyover|Rise|Pan|Dive|Close up|Dolly|Chase|Tilt|Descent|Bank|Sidecar|Swing|Drone|Crane|Glide",
  ),
  names("Clear|Rain|Snow|Fireflies|Wind|Meteor|Drizzle|Birds|Ash|Mist|Storm|Petals"),
  names(
    "Slow|Local|Frequent|Express|Rush|Overnight|Stopover|Passing|Convoy|Return|Limited|Through",
  ),
  names("Steady|Breath|Drift|Surge|Double|Skip|Rail joints|Sync|Swell|Bounce|Pulse|Coast"),
];
const directions = (s: string) =>
  names(s).flatMap((x) => ["west", "north", "east", "south"].map((d) => x + " " + d));
const slide = directions("Track|Lift|Lean|Turn|Rush");
export const gates = [
  directions("Hills|Spokes|Turnstile|Bays|Steps|Lightning"),
  slide,
  slide,
  directions("Float|Spin|Compress|Bounce"),
  names("Ease|Accelerate|Brake|Sine|Linear").flatMap((c) =>
    names("First|Last|Middle|Ends|Odd|Thirds").map((s) => c + " " + s),
  ),
];
const count = (a: string[][]) => a.reduce((v, x) => v * x.length, 1);
export const total = count(axes),
  cuts = count(gates);
export function decode(id: number, a = axes) {
  const v: number[] = [];
  for (let i = a.length - 1; i >= 0; i--) {
    v[i] = id % a[i].length;
    id = Math.floor(id / a[i].length);
  }
  return v;
}
export const encode = (v: number[], a = axes) => v.reduce((p, n, i) => p * a[i].length + n, 0);
export const clamp = (n: number) => Math.min(1, Math.max(0, n));
// Each block fixes the landscape, route, rolling stock and light.
// 10 cities × 36 guides × 18 chapters occupy distinct seats within that block.
export const span = 27648;
export function shot(id: number, i: number) {
  const block = Math.floor(id / 2880000) * 8000 + (Math.floor(id / 36) % 8000);
  const row = ((Math.floor(id / 288000) % 10) * 36 + (id % 36)) * 18 + i;
  return block * span + ((row * 15401 + 23) % span);
}
export const cut = (id: number, i: number) => ((id * 17 + i) * 18181 + 1053) % cuts;
export function pose(id: number, time: number) {
  const [land, line, train, light, cam, weather, traffic, rhythm] = decode(id);
  const t = time + (0.6 * Math.sin((1 + rhythm) * time + 0.31 * rhythm)) / (rhythm + 1);
  const angle = t + cam * 0.39;
  const x = 0.041 * Math.sin(angle) * (0.6 + (cam % 4) * 0.4),
    y = 0.043 * Math.cos(angle) * (1 + Math.floor(cam / 4) * 0.33);
  const zoom = 1.18 + 0.055 * Math.sin(angle * 2) + 0.035 * (cam % 4);
  const speed = (traffic === 9 ? -1 : 1) * (0.82 + traffic * 0.104);
  return { land, line, train, light, cam, weather, traffic, rhythm, t, x, y, zoom, speed };
}
const f = (x: number) => +x.toFixed(5);
function edge(g: number, p: number) {
  const dir = g % 4,
    mode = Math.floor(g / 4);
  function xy(x: number, y: number) {
    if (dir >= 2) x = 1 - x;
    return (dir % 2 ? [y, x] : [x, y]).map((k) => f(k * 100) + "%").join(" ");
  }
  const pts = [xy(-0.01, 0)];
  for (let i = 0; i <= 64; i++) {
    const y = i / 64;
    const d = [
      0.63 * Math.sin(y * 7 + p * 2),
      Math.cos(y * 25) * 0.31 + y - 0.5,
      Math.abs(y - 0.5) * 2 - 0.5,
      Math.sqrt(1 - (2 * y - 1) ** 2) - 0.6,
      Math.floor(y * 9) / 8 - 0.5,
      Math.sin(y * 32) * Math.cos(y * 19) * 0.48 + y - 0.5,
    ][mode];
    pts.push(xy(p + 0.32 * d * Math.sin(p * Math.PI), y));
  }
  return "polygon(" + pts.join(",") + "," + xy(-0.01, 1) + ")";
}
function vector(k: number) {
  return [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ][k % 4];
}
function move(k: number, t: number) {
  const [x, y] = vector(k),
    i = Math.floor(k / 4),
    d = [35, 7, 16, 21, 27][i] * t;
  return (
    "translate(" +
    f(x * d) +
    "%," +
    f(y * d) +
    "%) skew(" +
    f(x * [0, 3, 19, 0, 27][i] * t) +
    "deg," +
    f(y * [0, 3, 19, 0, 27][i] * t) +
    "deg) rotate(" +
    f([0, 5, 0, 34, -8][i] * t) +
    "deg) scale(" +
    f(1 + [0.34, 1.2, 0.55, 0.68, 0.9][i] * t) +
    ")"
  );
}
export function travel(id: number, p: number, enter: boolean) {
  const [g, a, b, letters, pace] = decode(id, gates);
  const v = [p * p * (3 - 2 * p), p * p, 1 - (1 - p) ** 2, (1 - Math.cos(Math.PI * p)) * 0.5, p][
    Math.floor(pace / 6)
  ];
  const offset = enter ? 1 - v : v;
  return {
    mask: enter ? edge(g, v) : "none",
    art: move(enter ? b : a, offset),
    alpha: 1 - clamp(offset * 1.4),
    offset: enter ? offset : -offset,
    letters,
    order: pace % 6,
  };
}
export function typeMove(tr: ReturnType<typeof travel>, i: number, n: number) {
  const k = tr.letters,
    m = Math.floor(k / 4),
    [x, y] = vector(k),
    a = i / Math.max(1, n - 1);
  const u =
    tr.offset *
    (1 +
      0.72 * [a, 1 - a, Math.abs(a - 0.5), 0.5 - Math.abs(a - 0.5), i % 2, (i % 3) / 2][tr.order]);
  const d = u * [93, 40, 22, 125 * Math.sin(u * 3)][m];
  return (
    "translate(" +
    f(x * d) +
    "%," +
    f(y * d) +
    "%) rotate(" +
    f([0, 63, -5, 13][m] * u) +
    "deg) scale(" +
    f(1 + [0, -0.2, 0.7, 0.18][m] * Math.abs(u)) +
    ")"
  );
}
