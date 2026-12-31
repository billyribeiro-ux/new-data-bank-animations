import { subjects, effects, formats, pad } from "../festival/catalog.ts";
import names from "./projects.ts";
export { effects, formats, pad };
export const count = 640;
export const studios = [
  "Observatory",
  "Amphitheatre",
  "Studio",
  "Runway",
  "Pavilion",
  "Foundry",
  "Arcade",
  "Cabinet",
  "Garden",
  "Planetarium",
];
export const scripts = [
  "Roman",
  "Slant",
  "Capitals",
  "Spaced",
  "Outline",
  "Shadow",
  "Inline",
  "Offset",
  "Fold",
  "Tilt",
];
export const wipes = ["Lens", "Curtain", "Slats", "Square", "Fan", "Diamond", "Iris", "Sweep"];
export const moves = [
  "Down",
  "East",
  "Rise",
  "West",
  "Spiral",
  "Corner",
  "Unroll",
  "Expand",
  "Tilt",
  "Twist",
];
export const reels = [
  ["Overture", "Show the two leads together before either takes the stage.", "Solar arcs"],
  ["Drift", "Trace the distance between the two silhouettes as they float apart.", "Streamlines"],
  [
    "Blueprint",
    "Use a measured grid to compare the outlines and the spaces between them.",
    "Registration",
  ],
  ["Tempo", "Pass the lead from one subject to the other on the beat.", "Metronome"],
  [
    "Eclipse",
    "Let one silhouette cross the other. Wait for the first sliver of light.",
    "Shadow bands",
  ],
  ["Type", "Choose a word to run behind the artwork like a moving billboard.", "Type loop"],
  ["Weather", "Watch a downpour change the distance between foreground and background.", "Rain"],
  ["Mirage", "Use the horizon as a hinge and fold the image onto itself.", "Waterline"],
  ["Afterglow", "Look for colour where the outlines fall out of alignment.", "Chromatic echo"],
  ["Encore", "Bring both subjects back into the frame and print the final pairing.", "Confetti"],
] as const;
const stories = [
  [
    "First light",
    "An opening shot",
    "Meet the pair",
    "Story map",
    "Choose a ground",
    "Pace the shot",
    "Credits",
    "Two entrances",
  ],
  [
    "Near field",
    "Echo timing",
    "Frame centre",
    "Scan rate",
    "Grid spacing",
    "Edge colour",
    "Cover line",
    "First proof",
  ],
  [
    "Surface",
    "Offset study",
    "Anatomy",
    "Wave pattern",
    "Material test",
    "Exposure",
    "Caption",
    "Sample sheet",
  ],
  [
    "Letterform",
    "Baseline",
    "Tracking",
    "Type effects",
    "Open spacing",
    "Ink test",
    "Title card",
    "Type proof",
  ],
  [
    "Rotation",
    "Tempo control",
    "Point of view",
    "Counterpoint",
    "Moving parts",
    "Light wheel",
    "Signature",
    "Motion proof",
  ],
  [
    "Far field",
    "Crossing time",
    "Surface test",
    "Depth effect",
    "Subject scale",
    "Far colour",
    "Postscript",
    "Second proof",
  ],
  [
    "Confluence",
    "Orbit centre",
    "Balance",
    "Signal study",
    "Texture",
    "Finish",
    "Edition mark",
    "Pair proof",
  ],
  [
    "Final artwork",
    "Rehearsal",
    "Scene index",
    "Production notes",
    "Shortlist",
    "Print room",
    "Export desk",
    "End titles",
  ],
];
const keys = [
  0, 1, 5, 4, 6, 3, 10, 2, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 2, 11, 4, 13, 6, 7, 0, 1, 2, 3, 4, 5, 14,
  7, 0, 1, 2, 11, 12, 5, 6, 7, 8, 1, 2, 3, 4, 5, 15, 7, 0, 1, 2, 11, 13, 5, 6, 7, 0, 1, 2, 11, 4, 0,
  6, 0,
];
function mix(x: string, y: string, f: number) {
  return (
    "#" +
    [1, 3, 5]
      .map((n) =>
        Math.round((1 - f) * parseInt(x.slice(n, n + 2), 16) + f * parseInt(y.slice(n, n + 2), 16))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}
export const palettes = Array.from({ length: 200 }, (_, i) => {
  const base = subjects.find((s) => s.inkId === Math.floor(i / 10))!.colors;
  const light = [
    "#fbb99a",
    "#817bff",
    "#233450",
    "#ff430d",
    "#87bd53",
    "#bc57ec",
    "#2d998e",
    "#ffd139",
    "#ed6792",
    "#4caaff",
  ][i % 10];
  return base.map((x, j) => mix(x, light, [0.28, 0.08, 0.14, 0.32, 0.19][j]));
});
const rows = names.split("\n").map((row) => row.split("|"));
export const categories = rows.map((row) => row[1]);
export function project(id: number) {
  if (!Number.isInteger(id) || id < 0 || id >= 2000) throw RangeError("Unknown project");
  const group = Math.floor(id / 10),
    studio = id % 10,
    left = subjects[group],
    column = Math.floor(left.i / 10);
  const right =
    subjects[group - left.i + studio * 10 + ((left.i + (studio === column ? 1 : 0)) % 10)];
  const [label, category, list] = rows[group];
  if (label !== left.name) throw Error("Unmatched lead " + label);
  const name = list.split(",")[studio],
    slug = name.toLowerCase().replaceAll(" ", "-"),
    ink = left.inkId * 10 + studio,
    colors = palettes[ink];
  const lead = { ...left, colors },
    partner = { ...right, colors: [colors[0], colors[4], colors[2], colors[1], colors[3]] };
  const skin = (left.skin + studio * 3) % 10,
    script = (Math.floor(group / 10) + studio + (left.i % 10)) % 10;
  const line = left.intro + " " + right.intro;
  return {
    id,
    slug,
    group,
    category,
    lead,
    partner,
    studio,
    name,
    ink,
    skin,
    script,
    colors,
    medium: left.medium,
    line,
  };
}
export type Project = ReturnType<typeof project>;
export const sites = Array.from({ length: 2000 }, (_, i) => project(i));
export const ids = new Map(sites.map((s) => [s.slug, s.id]));
export function link(s: Project, n = -1, solo = true) {
  return (
    "/duet/" +
    s.slug +
    "/" +
    (n < 0 ? "" : solo ? "?solo=" + String(n + 1).padStart(3, "0") : "?chapter=" + (n + 1))
  );
}
export function decode(arg: string | null) {
  return arg === null ? -1 : /^\d{3}$/.test(arg) && +arg <= 640 && +arg > 0 ? Number(arg) - 1 : -2;
}
export function scene(s: Project, n: number) {
  const reel = Math.floor(n / 64),
    shot = n % 64,
    act = Math.floor(shot / 8),
    step = shot % 8;
  const leader = (act + reel) % 2 ? s.partner : s.lead;
  const cue = act === 0 ? s.name : act === 7 ? reels[reel][0] : leader.marks[(act + reel - 1) % 6];
  const fx = keys[shot],
    cut = (s.skin + act + reel) % 8,
    move = (s.studio + reel) % 10;
  return { reel, act, step, shot, leader, cue, title: stories[act][step], fx, cut, move };
}
export function find(q: string, medium: string, group: string, style: string, stage: string) {
  const term = q.trim().toLowerCase();
  return sites.filter(
    (s) =>
      (!medium || medium === s.medium) &&
      (!group || group === s.category) &&
      (!style || formats[s.skin] === style) &&
      (!stage || studios[s.studio] === stage) &&
      [s.name, s.category, s.lead.theme, s.partner.theme, s.lead.name, s.partner.name, s.slug]
        .join(" ")
        .toLowerCase()
        .includes(term),
  );
}
export const csvHead =
  "Project,Medium,Reel,Position,Cue,Shot,Effect,Overlay,Mask,Movement,Solo,Full\n";
export function csv(s: Project, origin: string, reel = -1) {
  const start = reel < 0 ? 0 : 64 * reel;
  let body = "";
  for (let n = start; n < start + (reel < 0 ? 640 : 64); n++) {
    const h = scene(s, n);
    body +=
      [
        s.name,
        s.medium,
        reels[h.reel][0],
        n + 1,
        h.cue,
        h.title,
        effects[h.fx],
        reels[h.reel][2],
        wipes[h.cut],
        moves[h.move],
        origin + link(s, n),
        origin + link(s, n, false),
      ].join(",") + "\n";
  }
  return body;
}
export type Sample = {
  s: Project;
  w: number;
  t: number;
  p: number;
  x: number;
  y: number;
  level: number;
  finish: number;
  balance: number;
};
export type Renderer = { draw: (args: Sample) => void; dispose: () => void };
