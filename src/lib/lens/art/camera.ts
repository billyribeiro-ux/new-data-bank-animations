export type Site = {
  id: number;
  group: number;
  variant: number;
  colors: readonly string[];
  name: string;
};
export type Frame = {
  p: number;
  t: number;
  x: number;
  y: number;
  velocity: number;
  width: number;
  height: number;
  quiet: boolean;
};
const { sin: s, cos: c, PI } = Math;
type Shot = [string, (u: number) => [number, number, number, number]];
// Azimuth and elevation in radians, radial multiplier and optical roll.
// Keep the view near the frontal hemisphere so dials and type stay readable.
export const shots: Shot[] = [
  ["Flyby", (u) => [0.63 * s(u), 0.22 * c(u), 1 - 0.18 * c(u), 0.07 * s(u)]],
  ["Ascending arc", (u) => [0.4 * c(2 * u), 0.48 * s(u), 1 + 0.12 * s(u), -0.08 * c(u)]],
  ["Hitchcock push", (u) => [0.16 * s(u), -0.05 * c(u), 1 + 0.31 * c(u), 0]],
  ["Low sweep", (u) => [0.71 * s(u), -0.31 + 0.1 * c(u), 1 - 0.13 * s(2 * u), 0.12 * c(u)]],
  ["Dutch crane", (u) => [0.12 * c(u), 0.45 * s(u), 1 + 0.1 * c(2 * u), 0.26 * s(u)]],
  ["Diver", (u) => [0.13 * s(u), 0.13 + 0.56 * c(u), 1 + 0.13 * c(u), -0.06 * c(u)]],
  ["Eight", (u) => [0.47 * s(u), 0.33 * s(2 * u), 1 - 0.13 * c(u), 0]],
  ["Slider", (u) => [0.5 * s(u), 0.08, 1 + 0.05 * c(2 * u), 0]],
  ["Top reveal", (u) => [-0.2 * c(u), 0.3 + 0.49 * c(u), 1 - 0.22 * s(u), 0.12 * s(2 * u)]],
  ["Spiral advance", (u) => [0.34 * c(u), 0.26 * s(u), 1 + 0.24 * c(u / 2), -0.16 * c(u / 2)]],
  ["Hover", (u) => [0.18 * s(u), 0.2 * s(3 * u), 1 + 0.09 * c(u), -0.07 * c(2 * u)]],
  ["Hero tilt", (u) => [0.31 * s(u), -0.41 + 0.34 * c(u), 1 + 0.16 * s(u), 0]],
  ["Carousel", (u) => [0.7 * c(u), 0.1 + 0.18 * s(3 * u), 1 + 0.1 * s(u), 0.05 * c(u)]],
  ["Pendulum", (u) => [0.56 * s(u), 0.42 * c(u) ** 2, 1 + 0.08 * c(2 * u), -0.17 * s(u)]],
  ["Cradle", (u) => [-0.35 * c(u), 0.13 * s(u), 1 + 0.13 * s(2 * u), 0.26 * c(u)]],
  ["Lateral dip", (u) => [0.56 * c(u), -0.39 * s(u) ** 2, 1 + 0.13 * c(u), 0]],
  ["Orbit and hold", (u) => [0.57 * s(u) ** 3, 0.19 * c(u), 1 + 0.14 * s(u), -0.04 * s(2 * u)]],
  ["Winding stair", (u) => [0.34 * c(3 * u), 0.44 * s(u), 1 + 0.14 * c(3 * u), 0.11 * s(u)]],
  ["Ribbon", (u) => [0.45 * s(u), 0.15 * c(4 * u), 1 + 0.05 * s(2 * u), 0.12 * s(2 * u)]],
  ["Overhead loop", (u) => [0.38 * c(u), 0.39 + 0.36 * s(u), 1 + 0.07 * c(u), 0.14 * c(2 * u)]],
  ["Traverse", (u) => [0.48 * s(u), -0.06 + 0.09 * s(u), 1 + 0.06 * c(3 * u), 0.04 * c(u)]],
  ["Corkscrew", (u) => [0.2 * s(2 * u), 0.15 * c(2 * u), 1 + 0.18 * c(u), 0.3 * s(u)]],
  ["Drift", (u) => [0.12 * c(u), 0.19 * s(u), 1 + 0.08 * s(u / 2), 0.15 * s(u / 2)]],
  ["Banking rise", (u) => [0.46 * c(u), 0.44 * s(u), 1 + 0.08 * s(3 * u), 0.22 * c(u)]],
  ["Ramp", (u) => [0.17 * s(u), 0.12 + 0.4 * s(u) ** 3, 1 + 0.17 * s(u) ** 3, 0]],
  ["Slingshot", (u) => [-0.67 * c(u), 0.22 * s(u), 1 - 0.25 * s(u) ** 4, 0.13 * c(u)]],
  ["Focus pull", (u) => [0.09 * s(u), 0.06 * c(2 * u), 1 - 0.25 * s(u), 0.02 * s(u)]],
  ["Wave", (u) => [0.22 * s(2 * u), 0.19 * s(u), 1 + 0.12 * s(4 * u), -0.1 * s(u)]],
  ["Double pass", (u) => [0.55 * s(2 * u), 0.38 * c(u), 1 + 0.09 * s(u), 0.11 * c(2 * u)]],
  ["Swing back", (u) => [0.37 * c(u), 0.29 * c(2 * u), 1 - 0.24 * c(u), 0.22 * s(u)]],
  ["Umbrella", (u) => [0.49 * c(u), 0.61 * s(u) ** 2, 1 + 0.07 * s(2 * u), 0.14 * s(u)]],
  ["Needle drop", (u) => [0.1 * c(u), 0.46 * c(u) ** 3, 1 + 0.14 * c(2 * u), -0.05 * s(u)]],
  ["Rebound", (u) => [0.33 * c(u), -0.28 * c(u) ** 2, 1 - 0.17 * c(u) ** 4, 0.04 * s(u)]],
  ["Glider", (u) => [0.3 * s(u), 0.22 + 0.24 * s(2 * u), 1 - 0.18 * s(u), 0.13 * c(u)]],
  ["Chase", (u) => [0.39 * s(3 * u), -0.16 + 0.15 * s(u), 1 - 0.16 * c(u) ** 2, 0.07 * c(u)]],
  ["Spring", (u) => [0.21 * s(4 * u), 0.2 * c(2 * u), 1 + 0.2 * c(u), 0.09 * c(3 * u)]],
  [
    "Handheld",
    (u) => [
      0.15 * s(u) + 0.05 * s(5 * u),
      0.13 * c(u) + 0.05 * s(3 * u),
      1 + 0.1 * s(u),
      0.04 * c(6 * u),
    ],
  ],
  ["Helix", (u) => [0.42 * s(u), 0.35 * c(u), 1 + 0.17 * c(3 * u), 0.16 * c(u)]],
  ["Slipstream", (u) => [0.54 * s(u), 0.23 * s(u + PI / 4), 1 + 0.1 * s(u * 3), -0.12 * s(u)]],
  ["Valley lift", (u) => [0.25 * s(u), 0.24 + 0.38 * c(2 * u), 1 + 0.16 * s(u) ** 2, 0.09 * c(u)]],
  ["Runway", (u) => [0.21 * s(u), -0.21 + 0.12 * c(u), 1 + 0.22 * s(2 * u), 0.02 * c(u)]],
  ["Porthole", (u) => [0.21 * c(2 * u), 0.18 * s(2 * u), 1 + 0.08 * s(u), 0]],
  ["Parabola", (u) => [0.49 * s(u), 0.36 * s(u) ** 2, 1 + 0.21 * c(u), -0.05 * s(u)]],
  ["Incline track", (u) => [0.33 * s(u), 0.44 * s(u), 1 - 0.12 * c(3 * u), 0.11 * c(u)]],
  ["Dive and roll", (u) => [0.23 * s(2 * u), 0.48 * c(u), 1 + 0.11 * c(u), -0.27 * s(u)]],
  ["Dolly out", (u) => [-0.18 * s(u), 0.31 * s(2 * u), 1 + 0.26 * s(u), -0.06 * s(3 * u)]],
  ["Butterfly", (u) => [0.3 * s(2 * u), 0.25 * c(3 * u), 1 + 0.13 * s(3 * u), -0.12 * c(u)]],
  ["Inspection", (u) => [0.38 * c(u) ** 3, 0.29 * s(u) ** 3, 1 - 0.16 * s(2 * u), 0]],
  ["Boom", (u) => [0.08 * s(u), 0.55 * s(u), 1 + 0.09 * c(2 * u), -0.04 * c(u)]],
  ["Skater", (u) => [-0.67 * c(u), -0.17 + 0.14 * s(3 * u), 1 + 0.07 * c(4 * u), 0.17 * c(u)]],
];
export const lensIndex = (s: Site) => (s.variant * 7 + s.group * 19) % shots.length;
export const cameraName = (s: Site) => shots[lensIndex(s)][0];
export function cameraPose(s: Site, f: Frame) {
  const u = f.p * 0.42 + (f.quiet ? 0 : f.t * 0.14) + s.variant * 1.11;
  const [a, b, r, k] = shots[lensIndex(s)][1](u);
  const w = f.quiet ? 0 : f.velocity;
  return {
    azimuth: a + (f.quiet ? 0 : f.x * 0.12),
    elevation: b + (f.quiet ? 0 : f.y * 0.1),
    distance: r - 0.06 * Math.abs(w),
    roll: k + w * 0.05,
  };
}
