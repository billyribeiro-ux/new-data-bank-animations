import { encode as pack, decode as unpack, travel as wipe, gates as base } from "../prism/motion";
import { families, options, numbered, perWork, labels } from "./catalog";
export { typeMove } from "../prism/motion";
export const axes = [
  families,
  ...options.slice(0, 5),
  numbered(20, "Dive"),
  numbered(16, "Track"),
  numbered(15, "Beat"),
  numbered(12, "Beam"),
];
export const gates = [
  ...base,
  ["Cyan", "Pearl", "Amber", "Violet"].flatMap((name) => numbered(8, name)),
];
export const encode = (a: number[], v = axes) => pack(a, v);
export const decode = (id: number, v = axes) => unpack(id, v);
const size = (a: string[][]) => a.reduce((v, x) => v * x.length, 1);
export const total = size(axes),
  cuts = size(gates),
  span = size(axes.slice(6));
// The first six control digits fix anatomy, water and habitat.
// Permute the other source digits into disjoint positions within that range.
export function shot(id: number, i: number) {
  const group = perWork / 60;
  const block = Math.floor(id / (10 * perWork)) * group + (Math.floor(id / 60) % group);
  const row = ((Math.floor(id / perWork) % 10) * 60 + (id % 60)) * labels.length + i;
  return block * span + ((row * 15401 + 23) % span);
}
export const cut = (id: number, i: number) => ((id * (labels.length - 1) + i) * 3571 + 1053) % cuts;
export function travel(id: number, p: number, incoming: boolean) {
  const tr = wipe(Math.floor(id / 32), p, incoming);
  const n = id % 8,
    angle = Math.PI * (n / 4 + (incoming ? p : 1 - p) * 0.32);
  const color = ["#55defa", "#edfbff", "#ffc573", "#a167ff"][Math.floor((id % 32) / 8)];
  const flare =
    "radial-gradient(ellipse at " +
    (50 + 47 * Math.cos(angle)).toFixed(3) +
    "% " +
    (50 + 47 * Math.sin(angle)).toFixed(3) +
    "%," +
    color +
    "aa,transparent 60%)";
  return { ...tr, flare };
}
