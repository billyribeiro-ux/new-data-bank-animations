import { decode as unpack, encode as pack, travel as wipe, gates as base } from "../line/motion";
import { families, options } from "./catalog";
export { typeMove } from "../line/motion";
const steps = (n: number, label: string) =>
  Array.from({ length: n }, (_, i) => label + " " + (i + 1));
export const axes = [
  families,
  ...options.slice(0, 4),
  steps(20, "Lens"),
  steps(16, "Overprint"),
  steps(15, "Repeat"),
  steps(12, "Pulse"),
];
export const gates = [...base, ["Blind", "Fan", "Checker", "Ripple"].flatMap((x) => steps(8, x))];
const size = (a: string[][]) => a.reduce((v, x) => v * x.length, 1);
export const total = size(axes),
  cuts = size(gates),
  span = size(axes.slice(5));
export const decode = (id: number, a = axes) => unpack(id, a);
export const encode = (v: number[], a = axes) => pack(v, a);
// Split each default shot into a design prefix and a permuted combination of variant, commission and chapter.
export function shot(id: number, i: number) {
  const block = Math.floor(id / 96000000) * 160000 + (Math.floor(id / 60) % 160000);
  const row = ((Math.floor(id / 9600000) % 10) * 60 + (id % 60)) * 20 + i;
  return block * span + ((row * 15401 + 23) % span);
}
export const cut = (id: number, i: number) => ((id * 19 + i) * 18181 + 1053) % cuts;
export function travel(id: number, p: number, incoming: boolean) {
  const tr = wipe(Math.floor(id / 32), p, incoming),
    n = (id % 8) + 2;
  const angle = Math.round(180 * p) + n * 7;
  const pattern = [
    "repeating-linear-gradient(" +
      angle +
      "deg,currentColor 0 1px,transparent 2px " +
      n * 8 +
      "px)",
    "repeating-conic-gradient(from " +
      angle +
      "deg,currentColor 0 2deg, transparent 2deg " +
      n * 5 +
      "deg)",
    "repeating-conic-gradient(from 45deg,currentColor 0 25%,transparent 0 50%) 0 0/" +
      n * 8 +
      "px " +
      n * 8 +
      "px",
    "repeating-radial-gradient(circle at " +
      Math.round(p * 100) +
      "% 50%,currentColor 0 2px,transparent 3px " +
      n * 8 +
      "px)",
  ][Math.floor((id % 32) / 8)];
  return { ...tr, pattern, strength: 0.28 * Math.sin(Math.PI * p) };
}
