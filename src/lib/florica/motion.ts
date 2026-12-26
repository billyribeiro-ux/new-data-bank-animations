import { travel as wipe, gates as base } from "../sidera/motion";
import { families, options, labels, perWork, sequence } from "./catalog";
export { typeMove } from "../sidera/motion";
export const axes = [
  families,
  ...options.slice(0, 7),
  sequence(20, "Lens"),
  sequence(16, "Turn"),
  sequence(15, "Time"),
  sequence(12, "Dew"),
];
export const gates = [
  ...base,
  ["Petal", "Fan", "Lattice", "Lace", "Silk", "Serrate", "Ribbon", "Ray", "Leaf"].flatMap((name) =>
    sequence(12, name),
  ),
];
const size = (a: string[][]) => a.reduce((n, v) => n * BigInt(v.length), 1n);
export const total = size(axes),
  cuts = Number(size(gates)),
  span = size(axes.slice(8));
// Motion IDs are decimal strings at URL and export boundaries. No conversion through Number.
export function encode(a: number[], v = axes) {
  return a.reduce((n, k, i) => n * BigInt(v[i].length) + BigInt(k), 0n).toString();
}
export function decode(id: string | bigint | number, v = axes) {
  let n = BigInt(id);
  const out: number[] = [];
  for (let i = v.length - 1; i >= 0; i--) {
    const r = BigInt(v[i].length);
    out[i] = Number(n % r);
    n /= r;
  }
  return out;
}
export function shot(id: number, i: number) {
  const group = perWork / 60;
  const block = Math.floor(id / (perWork * 10)) * group + (Math.floor(id / 60) % group);
  const row = ((Math.floor(id / perWork) % 10) * 60 + (id % 60)) * labels.length + i;
  return (BigInt(block) * span + ((BigInt(row) * 15401n + 23n) % span)).toString();
}
export const cut = (id: number, i: number) =>
  Number(((BigInt(id) * BigInt(labels.length - 1) + BigInt(i)) * 3571n + 1053n) % BigInt(cuts));
export function travel(id: number, p: number, incoming: boolean) {
  const t = wipe(Math.floor(id / 108), p, incoming);
  const layer = Math.floor((id % 108) / 12),
    a = (id % 12) * 30 + Math.round(160 * (incoming ? p : 1 - p));
  const step = 18 + layer * 3;
  const petals =
    "repeating-conic-gradient(from " +
    a +
    "deg at " +
    (incoming ? 25 + (id % 12) : 75 - (id % 12)) +
    "% 51%,transparent 0deg,#ffe8b977 " +
    step * 0.56 +
    "deg,transparent " +
    step +
    "deg)";
  return { ...t, petals };
}
