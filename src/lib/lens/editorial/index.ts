import { endings } from "./endings.ts";
import { briefs } from "./briefs.ts";
import { arcs } from "./arcs.ts";

export const groups = [
  "Camera journeys",
  "World transitions",
  "Frame sequences",
  "Product assemblies",
  "Motorsport",
  "Architecture",
  "Extreme scales",
  "Glass and refraction",
  "Light and atmosphere",
  "Particles",
  "Kinetic typography",
  "Infinite galleries",
  "Illustrated stories",
  "Layered landscapes",
  "Characters",
  "Terrain",
  "Physics",
  "Film titles",
  "Luxury collections",
  "Spatial navigation",
];

export interface Site {
  id: number;
  group: number;
  variant: number;
  slug: string;
  name: string;
  intro: string;
  colors: string[];
  sections: { title: string; body: string }[];
}

const hue = [
  212, 268, 14, 189, 3, 38, 86, 184, 25, 307, 50, 15, 350, 172, 28, 139, 202, 12, 39, 222,
];
// Each tint is a relative hue offset from the discipline's primary light.
const gels = [
  [14, 157, 33],
  [32, 315, 162],
  [190, 202, 20],
  [115, 14, 260],
  [10, 325, 186],
  [0, 30, 210],
  [96, 220, 71],
  [312, 352, 151],
  [236, 204, 13],
  [155, 23, 206],
  [278, 155, 58],
  [23, 44, 13],
  [80, 260, 193],
  [218, 62, 173],
  [0, 182, 144],
  [349, 302, 251],
  [115, 73, 305],
  [166, 145, 82],
  [280, 310, 34],
  [23, 173, 229],
  [330, 286, 15],
  [177, 33, 206],
  [45, 106, 3],
  [235, 283, 174],
  [14, 29, 57],
];
function tint(deg: number, sat: number, l: number) {
  const amp = sat * Math.min(l, 1 - l);
  return (
    "#" +
    [0, 8, 4]
      .map((offset) => {
        const k = (offset + deg / 30) % 12;
        return Math.round(255 * (l - amp * Math.max(-1, Math.min(k - 3, 9 - k, 1))))
          .toString(16)
          .padStart(2, "0");
      })
      .join("")
  );
}
function palette(group: number, variant: number) {
  const h = hue[group],
    [a, b, c] = gels[variant];
  return [
    tint(h + c, 0.28 + 0.06 * (variant % 5), 0.038 + 0.008 * (variant % 6)),
    tint(h + a, 0.4, 0.967),
    tint(h + a, 0.94, 0.63),
    tint(h + b, 0.8, 0.58),
    tint(h + c, 0.65, 0.72),
  ];
}
// Brackets mark the two motifs that reappear across the project's chapters.
function compose(line: string, id: number): Site {
  const group = Math.floor(id / 25),
    variant = id % 25;
  const [name, copy] = line.split("|");
  const motifs = Array.from(copy.matchAll(/\[([^\]]+)\]/g), (m) => m[1]);
  if (motifs.length !== 2) throw Error("Expected two motifs in " + name);
  const intro = copy.replaceAll("[", "").replaceAll("]", "");
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-$/, "");
  function phrase(str: string) {
    return str.replace(/@|~/g, (k) => motifs[k === "@" ? 0 : 1]);
  }
  const sections = [
    { title: name, body: intro },
    ...arcs[group].split("\n").map((row) => {
      const [title, body] = row.split("|");
      return { title: phrase(title), body: phrase(body) };
    }),
  ];
  sections[23].body = endings[id];
  if (sections.length !== 24) throw Error("Unexpected chapter count in " + name);
  return { id, group, variant, name, intro, slug, colors: palette(group, variant), sections };
}
export const sites = briefs.flatMap((lines) => lines.split("\n")).map(compose);
