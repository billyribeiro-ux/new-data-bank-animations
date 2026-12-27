import * as motif from "../playbill/motion";
import { options, worlds, perWork, pages, product, two } from "./catalog";
export { typeMove } from "../motif/motion";
export const axes = [
  worlds.map((w) => w.name),
  motif.axes[1],
  ...options.slice(0, 14),
  ...motif.axes.slice(-4),
];
export const gates = [
  ...motif.gates,
  ["Polar", "Nova", "Solar", "Mint", "Gold", "Ice", "Rose", "Lime", "Fog", "Lilac"].flatMap((x) =>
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
  const row = ((d % 10n) * 60n + (id % 60n)) * 34n + BigInt(i);
  return String(prefix * span + ((row * 15401n + 23n) % span));
}
export function cut(r: number, id: bigint, i: number) {
  return String((((BigInt(r) * pages + id) * 33n + BigInt(i)) * 3571n + 1053n) % cuts);
}
export function travel(id: string, p: number, incoming: boolean) {
  const v = BigInt(id),
    tr = motif.travel(String(v / 120n), p, incoming),
    n = Number(v % 120n);

  const col = [
    "#3288ff",
    "#ec5aff",
    "#ff610d",
    "#57ffc1",
    "#ffc241",
    "#68e6ff",
    "#ff7c97",
    "#bafa63",
    "#8c98ad",
    "#b993ff",
  ][Math.floor(n / 12)];
  const sweep = (incoming ? 1 - p : p) * 145 - 22;
  const slit =
    "linear-gradient(" +
    ((n % 12) * 15 + 15) +
    "deg,transparent " +
    (sweep - 14) +
    "%," +
    col +
    "cc " +
    sweep +
    "%,#ffffffee " +
    (sweep + 0.8) +
    "%,transparent " +
    (sweep + 6) +
    "%)";
  return { ...tr, slit, veil: slit + ", " + tr.veil };
}
