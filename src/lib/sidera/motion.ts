import { decode as unpack, encode as pack, travel as wipe, gates as base } from "../hadal/motion";
import { families, options, labels, perWork, sequence } from "./catalog";
export { typeMove } from "../hadal/motion";
export const axes = [
  families,
  ...options.slice(0, 6),
  sequence(20, "Dolly"),
  sequence(16, "Azimuth"),
  sequence(15, "Spin"),
  sequence(12, "Flare"),
];
export const gates = [
  ...base,
  ["Single", "Split", "Anamorphic", "Diffraction", "Exposure", "Iris"].flatMap((s) =>
    sequence(9, s),
  ),
];
const size = (a: string[][]) => a.reduce((n, v) => n * v.length, 1);
export const total = size(axes),
  cuts = size(gates),
  span = size(axes.slice(7));
export const encode = (a: number[], v = axes) => pack(a, v);
export const decode = (id: number, v = axes) => unpack(id, v);
export function shot(id: number, i: number) {
  const group = perWork / 60;
  const block = Math.floor(id / (10 * perWork)) * group + (Math.floor(id / 60) % group);
  const row = ((Math.floor(id / perWork) % 10) * 60 + (id % 60)) * labels.length + i;
  return block * span + ((row * 15401 + 23) % span);
}
// Reduce before multiplication so that even the last transition is an exact integer.
export const cut = (id: number, i: number) =>
  (((id * (labels.length - 1) + i) % cuts) * 3571 + 1053) % cuts;
export function travel(id: number, p: number, enter: boolean) {
  const tr = wipe(Math.floor(id / 54), p, enter);
  const angle = 10 + (id % 9) * 20;
  const k = Math.floor((id % 54) / 9);
  const v = Math.round(100 * (enter ? p : 1 - p));
  const gradient =
    "linear-gradient(" +
    angle +
    "deg,transparent " +
    (v - 13) +
    "%,#ffffff" +
    ["66", "95", "c0", "aa", "44", "d5"][k] +
    " " +
    v +
    "%,transparent " +
    (v + 2 + k * 4) +
    "%)";
  const streak =
    gradient +
    (k === 1 || k === 3
      ? ",linear-gradient(" +
        (angle + 4) +
        "deg,transparent " +
        (v - 15) +
        "%,#77efffab " +
        (v - 9) +
        "%,transparent " +
        (v - 8) +
        "%)"
      : "");
  return { ...tr, streak };
}
