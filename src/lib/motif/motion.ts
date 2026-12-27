import {
  decode as unpack,
  encode as pack,
  gates as masks,
  travel as wipe,
} from "../florica/motion";
import { rooms, options, sequence, perWork, pages } from "./catalog";
export { typeMove } from "../florica/motion";
export const axes = [
  rooms.map((x) => x.name),
  sequence(24, "Model"),
  ...options.slice(0, 8),
  sequence(20, "Distance"),
  sequence(16, "Rotation"),
  sequence(15, "Speed"),
  sequence(12, "Bloom"),
];
export const gates = [
  ...masks,
  ["Pearl", "Bronze", "Mint", "Cobalt", "Rose", "Gold"].flatMap((s) => sequence(18, s)),
];
const size = (a: string[][]) => a.reduce((v, x) => v * BigInt(x.length), 1n);
export const total = size(axes),
  span = size(axes.slice(10)),
  cuts = Number(size(gates));
export const encode = (a: number[], v = axes) => pack(a, v);
export const decode = (id: string | number | bigint, v = axes) => unpack(id, v);
export function shot(r: number, id: number, i: number) {
  const d = Math.floor(id / perWork);
  const prefix =
    BigInt(r * 24 + Math.floor(d / 10)) * BigInt(perWork / 60) +
    BigInt(Math.floor((id % perWork) / 60));
  const row = ((d % 10) * 60 + (id % 60)) * 28 + i;
  return (prefix * span + ((BigInt(row) * 15401n + 23n) % span)).toString();
}
export function cut(r: number, id: number, i: number) {
  const boundary = (BigInt(r) * BigInt(pages) + BigInt(id)) * 27n + BigInt(i);
  return Number((boundary * 3571n + 1053n) % BigInt(cuts));
}
export function travel(id: number, p: number, incoming: boolean) {
  const tr = wipe(Math.floor(id / 108), p, incoming);
  const ink = ["#fff7e8", "#ff8451", "#75ffcd", "#5385ff", "#ff5b97", "#ffdc71"][
    Math.floor((id % 108) / 18)
  ];
  const a = id % 18,
    at = Math.round((incoming ? p : 1 - p) * 100);
  const slats =
    "repeating-linear-gradient(" +
    (5 + a * 10) +
    "deg,transparent " +
    at +
    "px," +
    ink +
    "ac " +
    (at + 6) +
    "px,transparent " +
    (at + 18 + a * 2) +
    "px)";
  return { ...tr, slats };
}
