import { subjects, fields } from "./subjects.ts";
export { subjects, fields };
export const programmes =
  `Open house|Open|Start anywhere. Collect an impression from each room and build a route of your own.|Look for the first change|Choose a second viewpoint|Return to your starting line|45|12|10
Night tour|Night|See the same subject in a darkened gallery. Each stop introduces a different source of light.|Locate the brightest edge|Trace the longest shadow|Wait for an afterimage|75|28|20
Drawing workshop|Sketch|Work from a single point of view, then trade studies at the end of the session.|Block in the largest shape|Draw the gaps between forms|Finish with one continuous line|120|48|14
Artist residency|Studio|Spend a day developing a small project. Bring a question and leave with a working study.|Collect a reference|Change one property|Present the result|360|115|9
Family trail|Play|Explore in pairs. Take turns leading the search and guessing what happens next.|Find a repeating shape|Mirror a movement|Make up a new rule|60|9|11
Photo walk|Frame|Make a sequence of three photographs. Start wide and move in until the subject dissolves into texture.|Frame the whole room|Find a point of tension|Crop to a single detail|90|32|16
Design seminar|Form|Read the space as a set of decisions about material, scale and use. Compare notes at a shared table.|Identify a constraint|Study a connection|Propose a variation|150|65|13
Listening session|Echo|Let sound set the pace. Alternate focused listening with short written observations.|Follow a distant sound|Listen for a repeated interval|Describe the silence between events|60|21|18
Moving image lab|Film|Plan a short sequence using one static shot, one travelling shot and one cut.|Set the opening frame|Test a camera path|Choose the final cut|180|72|12
Guided exhibition|Tour|Follow a host through three installations and bring one question to the closing discussion.|Read the object label|Compare two interpretations|Ask what changed|90|25|15`
    .split("\n")
    .map((line) => {
      const [name, tag, description, a, b, c, length, price, hour] = line.split("|");
      return {
        name,
        tag,
        description,
        actions: [a, b, c],
        minutes: +length,
        price: +price,
        hour: +hour,
      };
    });
export const looks = `Lagoon|Tidal mesh|081f30|dbffef|65efca|3b85ff
Ember|Solar filaments|230e18|ffedda|ff6539|ffbb48
Ivory|Folded paper|f2eddb|191d18|ce391d|7467cb
Iris|Glass orbit|130f29|f9f3ff|c4a3ff|54e5ff
Moss|Botanical spiral|e5ead8|162c27|15664a|a1b431
Volt|Signal paths|111412|f6f9e7|d0ff35|47a98b
Rouge|Silk ribbons|f5dfdf|41152b|ba0d38|ea7869
Cobalt|Survey lines|152dcc|fffbed|9ddafa|ffe957
Carbon|Star field|100f11|fff5e8|e7d3b3|ff6024
Pool|Optical lattice|e3f4f6|12274d|164ced|ca5093`
  .split("\n")
  .map((line) => {
    const [name, motion, bg, fg, accent, second] = line.split("|");
    return { name, motion, bg: "#" + bg, fg: "#" + fg, accent: "#" + accent, second: "#" + second };
  });
export const total = subjects.length * programmes.length * looks.length;
export const pad = (x: number) => String(x).padStart(2, "0");
export const intro = (id: number) => {
  const subject = Math.floor(id / 100),
    format = Math.floor(id / 10) % 10,
    style = id % 10;
  const topic = subjects[subject],
    program = programmes[format],
    look = looks[style];
  const slug = [topic.title, program.tag, look.name].join("-").toLowerCase();
  return { id, subject, format, style, topic, program, look, slug };
};
const keys = new Map<string, number>();
for (let i = 0; i < total; i++) keys.set(intro(i).slug, i);
export const lookup = (slug: string) => keys.get(slug);
export const path = (s: { slug: string; collection?: string }, solo = -1) =>
  "/" +
  (s.collection ?? "overture") +
  "/" +
  s.slug +
  "/" +
  (solo < 0 ? "" : "?solo=" + pad(solo + 1));
export const roles = {
  start: "Opening",
  intro: "Field note",
  format: "Programme",
  type: "Moving type",
  depth: "Perspective",
  phase: "Phase shift",
  layers: "Layer study",
  tone: "Two inks",
  tempo: "Tempo",
  trail: "Light trail",
  grid: "Edit the grid",
  mirror: "Reflection",
  scatter: "Disperse",
  focus: "Aperture",
  orbit: "Turntable",
  line: "Contour",
  draw: "Sketchbook",
  poster: "Print studio",
  list: "Your route",
  clock: "Running order",
  date: "Choose a date",
  party: "Group size",
  pass: "Choose a pass",
  quote: "Estimate",
  notes: "Notebook",
  brief: "Take it home",
  end: "Colophon",
  stop0: "First stop",
  stop1: "Second stop",
  stop2: "Third stop",
};
export type Role = keyof typeof roles;
export const effects: Role[] = [
  "depth",
  "phase",
  "layers",
  "tone",
  "tempo",
  "trail",
  "grid",
  "mirror",
  "scatter",
  "focus",
  "orbit",
  "line",
];
export const names = ["Entry", "Companion guide", "Collector print"];
export const defaultDials = [45, 36, 65, 40, 42, 48, 54, 60, 25, 78, 50, 56];
export const effectsCopy = [
  "Change the distance between the nearest and furthest marks.",
  "Offset the waves to see where the lines cross.",
  "Build the image a layer at a time.",
  "Move between the two printing inks.",
  "Slow the movement or let it accelerate.",
  "Lengthen the fading marks behind each gesture.",
  "Change the spacing of the sampling grid.",
  "Bring the second reflection into view.",
  "Break the surface into its individual parts.",
  "Open the circular mask to reveal the edges.",
  "Rotate the work around its centre.",
  "Set the weight of each stroke.",
];
export function edition(id: number) {
  if (!Number.isInteger(id) || id < 0 || id >= total) throw new RangeError("Unknown edition");
  const s = intro(id);
  return compose(s, id);
}
export function compose(s: ReturnType<typeof intro>, id: number) {
  const { topic, program, look } = s;
  // Mixed-radix unranking yields a different permutation of the twelve studies per site.
  let code = ((id + 13) * 31847) % 479001600;
  const pool = [...effects];
  const flow: Role[] = [];
  while (pool.length) {
    const n = pool.length;
    flow.push(pool.splice(code % n, 1)[0]);
    code = Math.floor(code / n);
  }
  const order = [0, 1, 2];
  if (s.format % 2) order.reverse();
  for (let i = 0; i < s.style % 3; i++) order.push(order.shift()!);
  const script: Role[] = [
    "start",
    ...(s.format % 2 ? (["format", "intro"] as const) : (["intro", "format"] as const)),
    "type",
  ];
  for (let i = 0; i < 3; i++)
    script.push(("stop" + order[i]) as Role, ...flow.slice(i * 4, i * 4 + 4));
  script.push(
    "draw",
    "poster",
    "list",
    "clock",
    "date",
    "party",
    "pass",
    "quote",
    "notes",
    "brief",
    "end",
  );
  const chapters = script.map((key, index) => {
    const j = key.startsWith("stop") ? Number(key.at(-1)) : -1;
    const title =
      j >= 0
        ? topic.field.stops[j]
        : key === "start"
          ? topic.title
          : key === "format"
            ? program.name
            : key === "intro"
              ? topic.field.name
              : key === "type"
                ? look.motion
                : roles[key];
    return { key, index, title, effect: effects.indexOf(key), stop: j };
  });
  return {
    ...s,
    chapters,
    order,
    seed: (id * 0.61803398875) % 1,
    heading: topic.title + " / " + program.tag + " / " + look.name,
  };
}
export type Edition = ReturnType<typeof edition>;
export type Exhibition = Omit<Edition, "chapters"> & {
  collection?: string;
  chapters: (Omit<Edition["chapters"][number], "key"> & { key: string })[];
};
export function initial() {
  return {
    party: 2,
    pass: 0,
    day: "",
    note: "",
    picks: [true, true, true],
    dials: [...defaultDials],
    strokes: [] as string[],
  };
}
export type Plan = ReturnType<typeof initial>;
export function restore(raw: string | null) {
  const a = initial();
  try {
    const v = JSON.parse(raw ?? "null");
    if (!v) return a;
    const integer = (x: number, max: number) => Number.isInteger(x) && x >= 0 && x <= max;
    if (integer(v.party, 12) && v.party >= 1) a.party = v.party;
    if (integer(v.pass, 2)) a.pass = v.pass;
    if (typeof v.note === "string") a.note = v.note.slice(0, 600);
    if (
      typeof v.day === "string" &&
      /^\d{4}-\d\d-\d\d$/.test(v.day) &&
      Number.isFinite(Date.parse(v.day)) &&
      new Date(v.day).toISOString().slice(0, 10) === v.day
    )
      a.day = v.day;
    if (
      Array.isArray(v.picks) &&
      v.picks.length === 3 &&
      v.picks.every((x: unknown) => typeof x === "boolean") &&
      v.picks.some(Boolean)
    )
      a.picks = v.picks;
    if (
      Array.isArray(v.dials) &&
      v.dials.length === effects.length &&
      v.dials.every((x: number) => integer(x, 100))
    )
      a.dials = v.dials;
    if (Array.isArray(v.strokes))
      a.strokes = v.strokes
        .filter((x: unknown) => typeof x === "string" && x.length < 6000 && /^[-0-9, ]+$/.test(x))
        .slice(0, 24);
  } catch {
    /* Storage is optional. */
  }
  return a;
}
export function brief(s: Exhibition, p: Plan) {
  const stops = s.order.filter((i) => p.picks[i]);
  const minutes = s.program.minutes / stops.length;
  return {
    edition: s.heading,
    program: s.program.name,
    day: p.day || "Flexible",
    people: p.party,
    pass: names[p.pass],
    estimateUSD: (s.program.price + [0, 8, 22][p.pass]) * p.party,
    route: stops.map((i, j) => {
      const t = s.program.hour * 60 + Math.floor(minutes * j);
      return {
        at: pad(Math.floor(t / 60)) + ":" + pad(t % 60),
        room: s.topic.field.stops[i],
        prompt: s.program.actions[s.order.indexOf(i)],
      };
    }),
    note: p.note,
    art: Object.fromEntries(effects.map((e, i) => [e, p.dials[i]])),
    notice: "Fictional programme. No reservation or payment.",
  };
}
