import * as motif from "../afterlight/motion";
import { options, worlds, perWork, pages, product, two } from "./catalog";
export { typeMove } from "../motif/motion";
export const axes = [
  worlds.map((w) => w.name),
  motif.axes[1],
  ...options.slice(0, 12),
  ...motif.axes.slice(-4),
];
export const gates = [
  ...motif.gates,
  ["Ruby", "Lemon", "Ink", "Paper", "Gold", "Teal", "Leaf", "Berry", "Frost", "Rust"].flatMap((x) =>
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
  const row = ((d % 10n) * 60n + (id % 60n)) * 32n + BigInt(i);
  return String(prefix * span + ((row * 15401n + 23n) % span));
}
export function cut(r: number, id: bigint, i: number) {
  return String((((BigInt(r) * pages + id) * 31n + BigInt(i)) * 3571n + 1053n) % cuts);
}
export function travel(id: string, p: number, incoming: boolean) {
  const v = BigInt(id),
    tr = motif.travel(String(v / 120n), p, incoming),
    n = Number(v % 120n);
  const color = [
    "#ef193b",
    "#ffe74f",
    "#151424",
    "#fffde3",
    "#ee9515",
    "#096465",
    "#779d01",
    "#913574",
    "#a4dfff",
    "#99321a",
  ][Math.floor(n / 12)];
  const angle = (n % 12) * 15 + Math.round((incoming ? p : 1 - p) * 90);
  const rays =
    "repeating-conic-gradient(from " +
    angle +
    "deg at " +
    (20 + (n % 12) * 5) +
    "% 50%, " +
    color +
    "bb 0deg 3deg,transparent 3deg 19deg)";
  return { ...tr, rays, veil: rays + ", " + tr.veil };
}
