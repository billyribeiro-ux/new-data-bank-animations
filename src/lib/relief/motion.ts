// Addresses are stable. Colour grades and geographic seeds are never counted.
const field = (name: string, text: string) => ({ name, options: text.split("|") });
export const axes = [
  field(
    "Relief",
    "Glacier|Erg|Mesa|Karst|Caldera|Basin|Fjord|Steppe|Basalt|Archipelago|Terraces|Badlands|Rift|Salt shelf|Icebergs|Jungle|Spires|Moraine|Delta|Moon rock",
  ),
  field(
    "Camera",
    "Dolly|Panorama|Arc|Survey|Ascend|Rail|Corkscrew|Rush|Pendulum|Crane|Skim|Zoom|Orbit|Figure eight|Drift|Roll|Cradle|Swing|Hover|Plunge",
  ),
  field("Geology", "Surge|Compression|Fault|Spread|Ripple|Bend|Breath|Swell|Shear|Fold"),
  field("Wind", "Trade|Sirocco|Mistral|Gale|Cyclone|Outflow|Jet|Thermal|Front|Sheath"),
  field("Sun path", "Dawn|Zenith|Swing|Ellipse|Precession|Noon|Analemma|Eclipse|Leap|Glide"),
  field("Water", "Crosswind|Ripples|Tide|Rapids|Eddy"),
  field("Cadence", "Tidal|Drum|Swing|Suspended|Catch"),
];
export const gates = [
  field(
    "Reveal",
    "Fault|Tide line|Eye|Zenith|Hourglass|Split|Vanishing point|Crescent|Snow|Lightning|Lagoon|Rain|Ring|Fan|Glass|Clock|Furrows|Lens|Glacier|Sparks",
  ),
  field(
    "Departure",
    "Lean|Sink|Curl|Wedge|Inhale|Rise|Horizon|Unspool|Keystone|Undertow|Pressure|Shiver|Mirage|Helix|Vortex|Drape|Release|Flare|Burst|Free fall",
  ),
  field(
    "Arrival",
    "Lean|Sink|Curl|Wedge|Inhale|Rise|Horizon|Unspool|Keystone|Undertow|Pressure|Shiver|Mirage|Helix|Vortex|Drape|Release|Flare|Burst|Free fall|Slip|Ripple|Draw|Coil|Mirror",
  ),
];
export function count(a = axes) {
  return a.reduce((p, x) => p * x.options.length, 1);
}
export const total = count(),
  cuts = count(gates);
export const wrap = (i: number, n: number) => ((i % n) + n) % n;
export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export function decode(id: number, a = axes) {
  const out = [];
  for (let k = a.length - 1; k >= 0; k--) {
    const l = a[k].options.length;
    out[k] = id % l;
    id = Math.floor(id / l);
  }
  return out;
}
export const encode = (v: number[], a = axes) =>
  a.reduce((p, x, k) => p * x.options.length + v[k], 0);
export type Frame = { id: number; seed: number; phase: number; grade: number };
export const linkLab = (a: Frame, cut: number) =>
  "/relief/lab/?motion=" +
  (a.id + 1) +
  "&cut=" +
  (cut + 1) +
  "&place=" +
  (a.seed + 1) +
  "&grade=" +
  a.grade;
const { cos: c, sin: s } = Math;
export function camera(mode: number, t: number) {
  const x = s(t),
    y = c(t),
    z = s(2 * t),
    w = c(2 * t);
  // Lateral offset, depth, elevation, heading, focal length.
  switch (mode) {
    case 0:
      return [0, x, 0.1 * y, 0, 1];
    case 1:
      return [0.48 * y, 0.35 * x, 0, 0.45 * x, 1];
    case 2:
      return [1.5 * x, 0.7 * y, 0.1 * x, -0.33 * x, 1 + 0.16 * y];
    case 3:
      return [2 * y, 0.42 * x, 0.18 * z, 0, 0.85];
    case 4:
      return [0.32 * y, 0.12 * z, 0.32 * x, 0.12 * y, 1 + 0.21 * x];
    case 5:
      return [1.8 * x, 0.45 * z, 0, -0.2 * x, 1.18];
    case 6:
      return [0.9 * y, 0.9 * x, 0.12 * z, 0.23 * x, 0.96 + 0.18 * w];
    case 7:
      return [0, 1.5 * x, 0.11 * z, 0.14 * y, 1 + 0.27 * x];
    case 8:
      return [x, 0.5 * w, 0.08 * y, 0.3 * x, 1];
    case 9:
      return [0.8 * y, 0.72 * x, 0.25 * x, 0.04 * z, 1 - 0.15 * x];
    case 10:
      return [0.42 * x, 1.8 * y, -0.12 + 0.06 * z, 0.12 * x, 1.12];
    case 11:
      return [0.15 * x, -1.18 * y, 0.15 * y, -0.07 * x, 1 + 0.38 * y];
    case 12:
      return [1.45 * x, 1.45 * y, 0.11 * z, -0.34 * x, 1.04];
    case 13:
      return [1.5 * x, 0.78 * z, 0.08 * w, -0.17 * y, 0.92];
    case 14:
      return [0.38 * y, 0.56 * x, 0.14 * s(3 * t), 0.28 * z, 0.89];
    case 15:
      return [0.88 * z, 0.41 * w, 0.18 * x, 0.16 * y, 1 + 0.11 * z];
    case 16:
      return [0.67 * x, 0.12 * y, 0.11 * w, -0.5 * x, 1.1];
    case 17:
      return [1.74 * y, 0.41 * z, 0.18 * y, 0.34 * x, 1 - 0.15 * y];
    case 18:
      return [0.3 * y, 0.33 * x, 0.18 * z, 0.06 * w, 1.24];
    default:
      return [0.21 * z, 1.23 * y, -0.23 * y, 0.09 * x, 1 + 0.28 * x];
  }
}
export function sun(k: number, t: number) {
  const x = s(t),
    y = c(t),
    z = s(2 * t);
  switch (k) {
    case 0:
      return [0.33 + 0.16 * x, 0.33 + 0.17 * x];
    case 1:
      return [0.23 * y, 0.51 + 0.07 * x];
    case 2:
      return [0.44 * x, 0.29 + 0.11 * y];
    case 3:
      return [-0.28 + 0.24 * x, 0.33 + 0.18 * y];
    case 4:
      return [0.32 * c(t + 0.54), 0.39 + 0.16 * z];
    case 5:
      return [0.52 * y, 0.5 - 0.12 * y * y];
    case 6:
      return [0.25 * z, 0.35 + 0.23 * y];
    case 7:
      return [0.13 + 0.14 * y, 0.31 + 0.09 * s(t * 3)];
    case 8:
      return [0.48 * x, 0.26 + 0.2 * z];
    default:
      return [0.42 * y, 0.19 + 0.07 * x];
  }
}
export function wind(k: number, t: number) {
  const x = s(t),
    y = c(t),
    z = s(2 * t);
  switch (k) {
    case 0:
      return [0.5 * x, 0.18 * y];
    case 1:
      return [-0.83 * x, 0.33 * z];
    case 2:
      return [0.26 * y, 0.64 * x];
    case 3:
      return [1.13 * y, 0.49 * z];
    case 4:
      return [0.74 * x, 0.74 * y];
    case 5:
      return [0.56 * z, 0.62 * y];
    case 6:
      return [1.24 * x, 0.26 * s(3 * t)];
    case 7:
      return [0.22 * z, 0.91 * x];
    case 8:
      return [0.88 * y, -0.68 * x];
    default:
      return [0.42 * c(2 * t), 0.36 * s(3 * t)];
  }
}
export function pose(a: number[], phase: number) {
  const t =
    phase +
    [
      0.48 * s(phase),
      0.22 * s(3 * phase),
      0.41 * c(phase),
      0.85 * s(phase + 1),
      0.26 * s(2 * phase) + 0.11 * c(5 * phase),
    ][a[6]];
  return { t, eye: camera(a[1], t), lamp: sun(a[4], t), cloud: wind(a[3], t) };
}
