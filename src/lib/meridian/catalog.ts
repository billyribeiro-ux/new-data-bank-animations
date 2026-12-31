import {
  programmes as original,
  looks as prior,
  roles as base,
  compose,
  path,
} from "../overture/catalog.ts";
import { subjects, themes } from "./themes.ts";
export { subjects, themes, path };
export const programmes = [
  ...original,
  ...`Field recording|Tape|Collect a sound map of the three rooms. Write down a cue for someone who cannot see the source.|Isolate a background texture|Find a repeating event|Describe the change in distance|80|24|10
Material school|Matter|Read each object through its surface. Build a reference sheet of edges, seams and signs of wear.|Name a surface|Find a visible join|Record a mark of use|120|55|12
Curator walk|Edit|Turn three viewpoints into a small exhibition of your own. Decide what comes first and what to leave unresolved.|Pick the first object|Choose a contrast|Give the ending a title|70|29|14
Prototype sprint|Build|Reimagine an object as a working model. Start with a single constraint and finish with a test.|Choose a constraint|Sketch the mechanism|Design a small test|180|68|9
Illustration class|Ink|Collect the lines that describe the subject. Work from silhouette to detail with one colour of ink.|Find the outline|Mark an internal rhythm|Add a single accent|95|43|11
After hours|Late|Watch the room change as a single lamp moves between exhibits. Compare the object to its shadow.|Find the longest shadow|Look through a reflection|Wait for the light to pass|75|38|21
Story circle|Tell|Tell a story in three voices. Choose a narrator, give them a question and decide what they take away.|Introduce a witness|Write a turning point|Choose a final image|90|15|17
Colour lab|Hue|Make a palette from the objects around you. Keep one neutral, a dominant colour and a small surprise.|Collect a neutral|Choose the dominant ink|Find a contrasting detail|100|46|13
Motion clinic|Move|Break a movement into preparation, action and rest. Set the timing with a sequence of drawings.|Draw the anticipation|Find the fastest moment|Hold the final pose|150|60|15
Print exchange|Press|Make a small print for another visitor. Choose the image, set its caption and add a personal mark.|Pick a motif|Test a short caption|Sign the final print|135|52|16`
    .split("\n")
    .map((line) => {
      const [name, tag, description, a, b, c, m, p, h] = line.split("|");
      return { name, tag, description, actions: [a, b, c], minutes: +m, price: +p, hour: +h };
    }),
];
export const looks = [
  ...prior,
  ...`Copper|Kinetic louvers|201210|ffebdc|ff783f|ffdb99
Glacier|Ice spires|d9f0ff|0b2440|1355bf|48a0cf
Orchid|Petal vortex|280d3c|ffeaff|ff60ba|c69fff
Soda|Bubble column|132c23|f2ffe0|c7fb49|53d9b6
Solar|Eclipse clock|ffeb99|281810|e14417|82243d
Onyx|Suspended chains|13151c|f5f1ff|9d97ff|848da7
Dune|Rolling ridges|f5e2bf|412214|b03312|da8e27
Plasma|Charged arcs|061c28|d8faff|43ffee|476bff
Peach|Folding fans|ffe2d0|380b19|cc2345|ff9a30
Ink|Halftone portrait|f5f2ec|101113|14357c|b03a26`
    .split("\n")
    .map((row) => {
      const [name, motion, bg, fg, accent, second] = row.split("|");
      return {
        name,
        motion,
        bg: "#" + bg,
        fg: "#" + fg,
        accent: "#" + accent,
        second: "#" + second,
      };
    }),
];
export const labs = [
  ["route", "Room map"],
  ["vanish", "Vanishing point"],
  ["crop", "Director’s crop"],
  ["horizon", "Moving horizon"],
  ["letter", "Type specimen"],
  ["pace", "Easing curves"],
  ["wheel", "Colour wheel"],
  ["duo", "Split screen"],
  ["weave", "Pattern loom"],
  ["stamp", "Maker’s seal"],
  ["light", "Light study"],
  ["balance", "Counterweight"],
  ["cards", "Contact sheet"],
  ["echo", "Echo chamber"],
  ["path", "Plotter"],
  ["fold", "Paper model"],
  ["frames", "Flipbook"],
  ["proof", "Proof sheet"],
].map(([code, title]) => ({ key: "lab-" + code, title }));
export const roles: Record<string, string> = {
  ...base,
  ...Object.fromEntries(labs.map((l) => [l.key, l.title])),
};
export const size = Object.keys(roles).length;
export const perSubject = looks.length * programmes.length,
  total = subjects.length * perSubject;
const index = (names: string[]) => new Map(names.map((name, i) => [name.toLowerCase(), i]));
const projects = index(subjects.map((s) => s.title)),
  formats = index(programmes.map((s) => s.tag)),
  styles = index(looks.map((s) => s.name));
export function lookup(slug: string) {
  const parts = slug.split("-");
  if (parts.length !== 3) return;
  const i = projects.get(parts[0]),
    j = formats.get(parts[1]),
    k = styles.get(parts[2]);
  if (i === undefined || j === undefined || k === undefined) return;
  return i * perSubject + j * looks.length + k;
}
export function intro(id: number) {
  if (!Number.isInteger(id) || id < 0 || id >= total)
    throw new RangeError("Unknown Meridian edition");
  const subject = Math.floor(id / perSubject),
    format = Math.floor(id / looks.length) % programmes.length,
    style = id % looks.length;
  const topic = subjects[subject],
    program = programmes[format],
    look = looks[style];
  return {
    id,
    subject,
    format,
    style,
    topic,
    program,
    look,
    slug: [topic.title, program.tag, look.name].join("-").toLowerCase(),
    collection: "meridian",
  };
}
export function edition(id: number) {
  const s = intro(id),
    base = compose(s, id);
  const chapters: { key: string; title: string; effect: number; stop: number; index: number }[] =
    [];
  let group = -1;
  for (const c of base.chapters) {
    chapters.push({ ...c, index: chapters.length });
    if (c.stop >= 0) group++;
    if (c.effect >= 0 && group >= 0) {
      const offset = (c.index - 5) % 5;
      const start = [0, 1, 3, 4][offset],
        end = [1, 3, 4, 6][offset];
      for (let n = start; n < end; n++) {
        const lab = labs[group * 6 + ((n + s.format + group * s.style) % 6)];
        chapters.push({ ...lab, index: chapters.length, effect: -1, stop: -1 });
      }
    }
  }
  return { ...base, ...s, chapters };
}
export type Book = ReturnType<typeof edition>;
// Filter on the three axes before combining results. Never build a 120,000-card DOM.
const subjectNames = subjects.map((t) =>
  [t.title, t.field.name, t.detail, ...t.field.stops].join(" ").toLowerCase(),
);
const programNames = programmes.map((t) => (t.tag + " " + t.name).toLowerCase());
const styleNames = looks.map((t) => (t.name + " " + t.motion).toLowerCase());
export function find(
  q: string,
  field: number,
  format: number,
  look: number,
  saved: number[] | null,
) {
  const query = q.trim().toLowerCase(),
    key = lookup(query);
  const terms = query.split(/[ -]+/).filter(Boolean);
  const hits: number[] = [];
  function visit(id: number) {
    if (!Number.isInteger(id) || id < 0 || id >= total) return;
    const t = Math.floor(id / perSubject),
      f = Math.floor(id / looks.length) % programmes.length,
      l = id % looks.length;
    if (
      (field >= 0 && field !== subjects[t].sector) ||
      (format >= 0 && format !== f) ||
      (look >= 0 && look !== l) ||
      (key !== undefined && id !== key)
    )
      return;
    if (
      key === undefined &&
      terms.some(
        (w) =>
          !subjectNames[t].includes(w) &&
          !programNames[f].includes(w) &&
          !styleNames[l].includes(w),
      )
    )
      return;
    hits.push(id);
  }
  if (saved) saved.forEach(visit);
  else if (key !== undefined) visit(key);
  else for (let i = 0; i < total; i++) visit((i * 37117 + 10) % total);
  return hits;
}
