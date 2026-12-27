import * as motif from "../motif/motion";
import { options, worlds, perWork, pages, product, two } from "./catalog";
export { typeMove } from "../motif/motion";
export const axes = [
  worlds.map((w) => w.name),
  motif.axes[1],
  ...options.slice(0, 10),
  ...motif.axes.slice(-4),
];
export const gates = [
  ...motif.gates,
  ["Sun", "Ice", "Rose", "Jade", "Blue", "Amber", "Lime", "Violet", "Coral", "Sky"].flatMap((x) =>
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
  const row = ((d % 10n) * 60n + (id % 60n)) * 30n + BigInt(i);
  return String(prefix * span + ((row * 15401n + 23n) % span));
}
export function cut(r: number, id: bigint, i: number) {
  return String((((BigInt(r) * pages + id) * 29n + BigInt(i)) * 3571n + 1053n) % cuts);
}
export function travel(id: string, p: number, incoming: boolean) {
  const v = BigInt(id),
    tr = motif.travel(Number(v / 120n), p, incoming);
  const n = Number(v % 120n),
    tilt = n % 12,
    color = [
      "#ffda93",
      "#cbffff",
      "#ffabdf",
      "#99ffbe",
      "#648dff",
      "#ff8824",
      "#d6ff82",
      "#bca2ff",
      "#ff6644",
      "#8fdcff",
    ][Math.floor(n / 12)];
  const at = (incoming ? p : 1 - p) * 150 - 25;
  const band =
    "linear-gradient(" +
    (tilt * 15 + 6) +
    "deg, transparent " +
    (at - 16) +
    "%, " +
    color +
    " " +
    at +
    "%, transparent " +
    (at + 16) +
    "%)";
  return {
    ...tr,
    band,
    veil: [band, tr.pattern, tr.flare, tr.streak, tr.petals, tr.slats].join(", "),
  };
}
