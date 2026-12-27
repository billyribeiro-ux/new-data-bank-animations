import * as motif from "../nocturne/motion";
import { options, worlds, perWork, pages, product, two } from "./catalog";
export { typeMove } from "../motif/motion";
export const axes = [
  worlds.map((w) => w.name),
  motif.axes[1],
  ...options.slice(0, 16),
  ...motif.axes.slice(-4),
];
export const gates = [
  ...motif.gates,
  ["Sienna", "Sail", "Plum", "Olive", "Sand", "Pine", "Sea", "Brick", "Reed", "Rose"].flatMap((x) =>
    Array.from({ length: 12 }, (_, i) => x + " " + two(i + 1)),
  ),
];
export const encode = (values: number[], v = axes) => motif.encode(values, v);
export const decode = (id: string | bigint, v = axes) => motif.decode(id, v);
export const total = product(axes),
  cuts = product(gates),
  span = product(axes.slice(-4));
export function shot(r: number, id: bigint, i: number) {
  const d = id / perWork,
    prefix = (BigInt(r * 24) + d / 10n) * (perWork / 60n) + (id % perWork) / 60n;
  const row = ((d % 10n) * 60n + (id % 60n)) * 36n + BigInt(i);
  return String(prefix * span + ((row * 15401n + 23n) % span));
}
export function cut(r: number, id: bigint, i: number) {
  return String((((BigInt(r) * pages + id) * 35n + BigInt(i)) * 3571n + 1053n) % cuts);
}
export function travel(id: string, p: number, incoming: boolean) {
  const v = BigInt(id),
    tr = motif.travel(String(v / 120n), p, incoming),
    n = Number(v % 120n);

  const ink = [
    "#e33425",
    "#fce9ce",
    "#6e2f71",
    "#99b355",
    "#f1c639",
    "#168b65",
    "#479bcf",
    "#a55431",
    "#dfaa32",
    "#ff857e",
  ][Math.floor(n / 12)];
  const size = 9 + (n % 12) * 2;
  const p0 = (incoming ? 1 - p : p) * size * 2;
  const hatch =
    "repeating-linear-gradient(" +
    (35 + 5 * (n % 12)) +
    "deg,transparent " +
    p0 +
    "px," +
    ink +
    "ab " +
    (p0 + 1) +
    "px," +
    ink +
    "aa " +
    (p0 + 2) +
    "px,transparent " +
    (p0 + 3) +
    "px,transparent " +
    (p0 + size) +
    "px)";
  return { ...tr, hatch, veil: hatch + ", " + tr.veil };
}
