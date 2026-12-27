import { fields } from "./fields";
import { studios, directions } from "./studios";
export { fields, studios, directions };
const topics = fields.flatMap((field) => field.topics.map((topic) => ({ field, topic })));
const names = new Map(
  topics.map(({ topic }, k) => [topic.name.toLowerCase().replaceAll(" ", "-"), k]),
);
export const total = topics.length * studios.length * directions.length;
export const pad = (i: number) => String(i).padStart(2, "0");
export function hash(n: number) {
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  n = Math.imul(n ^ (n >>> 15), 0x846ca68b);
  return (n ^ (n >>> 16)) >>> 0;
}
export function identify(t: number, m: number, d: number) {
  return (t * studios.length + m) * directions.length + d;
}
export function project(id: number) {
  if (!Number.isInteger(id) || id < 0 || id >= total) throw RangeError("Unknown Vista site");
  const d = id % directions.length,
    m = Math.floor(id / directions.length) % studios.length,
    t = Math.floor(id / (studios.length * directions.length));
  const { field, topic } = topics[t],
    studio = studios[m],
    theme = directions[d],
    name = [topic.name, theme.name, studio.title].join(" "),
    slug = name.replaceAll(" ", "-").toLowerCase();
  return {
    id,
    m,
    d,
    t,
    studio,
    theme,
    name,
    slug,
    field,
    topic,
    length: 28 + 2 * ((m + t + d) % 7),
    seed: hash(id + 1),
  };
}
export type Site = ReturnType<typeof project>;
export const features = studios.map((s, m) => project(identify(s.feature * 10, m, m)));
export function find(slug: string) {
  const parts = slug.split("-"),
    suffix = parts.pop(),
    adjective = parts.pop();
  const m = studios.findIndex((s) => s.title.toLowerCase() === suffix),
    d = directions.findIndex((p) => p.name.toLowerCase() === adjective),
    t = names.get(parts.join("-"));
  return t === undefined || m < 0 || d < 0 ? undefined : project(identify(t, m, d));
}
export const link = (s: Site, index = 0, solo = false) =>
  "#/" + s.slug + (solo ? "/solo" : "") + (solo || index ? "/" + pad(index + 1) : "");
export function parseRoute(path: string) {
  const match = /^#\/([a-z-]+)(?:(\/solo)?\/(\d\d))?$/.exec(path);
  if (!match) return;
  const site = find(match[1]),
    i = Number(match[3] ?? 1) - 1;
  if (site && i >= 0 && i < site.length) return { site, i, solo: !!match[2] };
}
export function art(s: Site, i = 0) {
  const f = s.field;
  if (f.photo !== "-" && (i % 4 === 0 || i % 7 === 1 || i % 9 === 2)) {
    return (
      "../images/" +
      f.photo +
      (f.photo === "coast" ? "" : (s.seed + i + Math.floor(i / 4)) % 4) +
      ".webp"
    );
  }
  const count = f.folder === "cinema" ? 200 : f.folder === "pleat" ? 210 : 240;
  return "../" + f.folder + "/" + (f.base + ((s.seed + i * 37) % count)) + ".webp";
}
export const titles = {
  cover: "Opening",
  brief: "Commission",
  panorama: "Panorama",
  letter: "Letter",
  compare: "Double exposure",
  study0: "First study",
  study1: "Second study",
  study2: "Third study",
  folio: "Contact sheet",
  crop: "Viewfinder",
  type: "Type in motion",
  line: "Line study",
  loop: "Carousel",
  diptych: "Diptych",
  stack: "Print stack",
  palette: "Colour proof",
  grid: "Tile wall",
  mirror: "Reflection",
  poster: "Broadside",
  strip: "Film strip",
  note: "Studio notes",
  index: "Picture index",
  focus: "Focus pull",
  hinge: "Fold",
  spin: "Turntable",
  depth: "Layers",
  ink: "Negative",
  shape: "Shape study",
  scrub: "Sequence",
  pair: "Opposites",
  detail: "Magnification",
  proof: "Proof",
  param0: "First setting",
  param1: "Second setting",
  param2: "Third setting",
  tone: "Paper and ink",
  frame: "Orientation",
  review: "Final adjustments",
  save: "Download",
  footer: "Credits",
};
export type Role = keyof typeof titles;
const required: Role[] = [
  "brief",
  "letter",
  "study0",
  "study1",
  "study2",
  "panorama",
  "compare",
  "folio",
  "crop",
  "type",
  "line",
  "loop",
  "palette",
  "note",
  "shape",
  "scrub",
  "poster",
  "stack",
];
const extra: Role[] = [
  "diptych",
  "grid",
  "mirror",
  "strip",
  "index",
  "focus",
  "hinge",
  "spin",
  "depth",
  "ink",
  "pair",
  "detail",
];
export function score(s: Site) {
  let seed = s.seed;
  function shuffle(arr: Role[]) {
    const a = arr.slice();
    for (let k = a.length - 1; k > 0; k--) {
      seed = hash(seed + 100);
      const j = seed % (k + 1);
      [a[k], a[j]] = [a[j], a[k]];
    }
    return a;
  }
  const middle = shuffle([...required.slice(2), ...shuffle(extra).slice(0, s.length - 28)]);
  let study = 0;
  const reel: Role[] = [
    "cover",
    ...(s.m % 2 ? (["letter", "brief"] as const) : (["brief", "letter"] as const)),
    ...middle.map((k) => (k.startsWith("study") ? (("study" + study++) as Role) : k)),
  ];
  const controls: Role[] = ["param0", "param1", "param2", "tone", "frame"];
  controls.forEach((key, j) =>
    reel.splice(4 + Math.floor((j * (middle.length - 1)) / 4) + j, 0, key),
  );
  return [...reel, "proof", "review", "save", "footer"] as Role[];
}
export function label(s: Site, k: Role) {
  if (k.startsWith("param")) return s.studio.steps[Number(k.at(-1))].name;
  if (k.startsWith("study")) return s.field.studies[Number(k.at(-1))].title;
  return titles[k];
}
export function fresh(s: Site) {
  return {
    values: s.studio.steps.map(
      ({ min, max }, j) =>
        min + Math.floor((max - min) * (0.15 + (0.7 * (hash(s.seed + j) % 1000)) / 1000)),
    ),
    tone: 0,
    rotation: 0,
    note: "",
  };
}
export type Plan = ReturnType<typeof fresh>;
export function restore(s: Site, data: string | null) {
  const plan = fresh(s);
  try {
    const p = JSON.parse(data || "null");
    if (
      Array.isArray(p?.values) &&
      p.values.length === 3 &&
      s.studio.steps.every(
        ({ min, max }, i) =>
          Number.isInteger(p.values[i]) && p.values[i] >= min && p.values[i] <= max,
      ) &&
      [0, 1, 2].includes(p.tone) &&
      [0, 90, 180, 270].includes(p.rotation) &&
      typeof p.note === "string"
    )
      return {
        ...plan,
        values: p.values as number[],
        rotation: Number(p.rotation),
        tone: Number(p.tone),
        note: String(p.note).slice(0, 600),
      };
  } catch {
    /* fall back to the original study */
  }
  return plan;
}
export function download(name: string, body: string, type: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([body], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
