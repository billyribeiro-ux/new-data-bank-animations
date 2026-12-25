import { subjects } from "./subjects";
import { wrap } from "./score";

// A format defines the visitor's task, three creative directions, a physical
// constraint and the production notes attached to each part of their output.
const briefs = [
  [
    "Print shop",
    "Make a three-print series",
    "Paper",
    "Cotton|Newsprint|Vellum",
    "Sets",
    "1|40|1",
    "prints",
    "Use a single ink for|Overprint the shadow of|Leave bare paper around",
    "print order",
  ],
  [
    "Film studio",
    "Cut a title sequence",
    "Camera",
    "Static|Tracking|Handheld",
    "Seconds per shot",
    "2|12|1",
    "seconds",
    "Open wide on|Rack focus onto|Pull away from",
    "shot list",
  ],
  [
    "Design school",
    "Plan a drawing class",
    "Medium",
    "Charcoal|Ink|Pastel",
    "Minutes per exercise",
    "5|30|5",
    "minutes",
    "Draw a blind contour of|Make a negative study of|Sketch from memory using",
    "lesson plan",
  ],
  [
    "Gallery",
    "Curate a three-room exhibition",
    "Lighting",
    "Daylight|Spotlight|Diffused",
    "Works per room",
    "2|12|1",
    "works",
    "Frame the entrance with|Cover the far wall with|Reserve the exit for",
    "gallery guide",
  ],
  [
    "Field journal",
    "Set out on a visual research walk",
    "Record with",
    "Pencil|Camera|Collage",
    "Minutes per stop",
    "5|60|5",
    "minutes",
    "Record the outline of|Find a repeated detail in|Note what changes around",
    "field notes",
  ],
  [
    "Type foundry",
    "Build a type specimen",
    "Case",
    "Uppercase|Lowercase|Title case",
    "Base size",
    "12|64|2",
    "pt maximum",
    "Set the masthead with|Test the subheading with|Check the caption with",
    "type scale",
  ],
  [
    "Festival",
    "Programme an afternoon of talks",
    "Stage",
    "Courtyard|Studio|Hall",
    "Minutes per talk",
    "15|60|5",
    "minutes",
    "Begin with a lecture on|Host a roundtable about|Close with questions on",
    "running order",
  ],
  [
    "Textile mill",
    "Lay out a three-panel fabric repeat",
    "Fibre",
    "Linen|Cotton|Silk",
    "Panel width in cm",
    "10|120|5",
    "cm across",
    "Weave a ground inspired by|Add a stripe drawn from|Finish the border with",
    "weaving plan",
  ],
  [
    "Photo lab",
    "Design a roll of contact sheets",
    "Stock",
    "Mono|Daylight|Tungsten",
    "Frames per study",
    "2|12|1",
    "exposures",
    "Shoot a long exposure of|Bracket a close-up of|Capture the silhouette of",
    "exposure log",
  ],
  [
    "Architecture office",
    "Plan a temporary pavilion",
    "Structure",
    "Timber|Steel|Bamboo",
    "Bay depth in metres",
    "2|10|1",
    "m deep",
    "Build a threshold for|Open a skylight over|Create a sightline towards",
    "spatial brief",
  ],
  [
    "Editorial desk",
    "Map out a pocket magazine",
    "Binding",
    "Staple|Thread|Glue",
    "Pages per feature",
    "4|28|4",
    "pages",
    "Commission a photo essay on|Pair two voices on|Run an illustrated index of",
    "page plan",
  ],
  [
    "Dance company",
    "Write a movement score",
    "Formation",
    "Solo|Duet|Ensemble",
    "Counts per phrase",
    "4|32|4",
    "counts",
    "Start low and trace|Turn in the shape of|Freeze in a pose suggesting",
    "rehearsal card",
  ],
  [
    "Creative agency",
    "Direct a three-part campaign",
    "Placement",
    "Street|Social|Cinema",
    "Days per wave",
    "1|14|1",
    "days",
    "Tease a detail of|Reveal the full form of|Invite a response to",
    "launch plan",
  ],
  [
    "Ceramics",
    "Compose a run of studio objects",
    "Glaze",
    "Ash|Cobalt|Chalk",
    "Pieces per form",
    "1|30|1",
    "pieces",
    "Incise a line based on|Press a texture taken from|Brush a silhouette of",
    "batch sheet",
  ],
  [
    "Animation lab",
    "Time a motion triptych",
    "Easing",
    "Linear|Smooth|Spring",
    "Frames per beat",
    "12|96|12",
    "frames",
    "Fade in the shape of|Rotate the outline of|Dissolve the edges of",
    "frame sheet",
  ],
  [
    "Reading club",
    "Host a guided conversation",
    "Group",
    "Pairs|Table|Circle",
    "Minutes per round",
    "3|18|3",
    "minutes",
    "Share a memory tied to|Debate the meaning of|Write a question about",
    "discussion guide",
  ],
  [
    "Identity studio",
    "Assemble a launch kit",
    "Style",
    "Geometric|Organic|Modular",
    "Alternatives per asset",
    "1|8|1",
    "concepts",
    "Draft a symbol from|Extract a palette from|Design a pattern around",
    "identity brief",
  ],
  [
    "Light workshop",
    "Sequence a lighting installation",
    "Source",
    "Tube|Projector|LED",
    "Seconds per cue",
    "5|90|5",
    "seconds",
    "Wash the room in the colour of|Project a shadow of|Dim to a thin outline of",
    "cue sheet",
  ],
  [
    "Puzzle press",
    "Create a visual scavenger hunt",
    "Difficulty",
    "Open book|Timed|Memory",
    "Points per clue",
    "5|50|5",
    "points",
    "Find a shape that resembles|Name a colour shared with|Draw an icon that means",
    "challenge card",
  ],
  [
    "Residency",
    "Structure a studio retreat",
    "Site",
    "Loft|Cabin|Courtyard",
    "Days per phase",
    "1|10|1",
    "days",
    "Collect references for|Make a prototype around|Present a finished work on",
    "residency plan",
  ],
];
export const formats = briefs.map(
  ([name, task, option, values, label, limits, unit, actions, output], index) => {
    const [min, max, step] = limits.split("|").map(Number);
    return {
      index,
      name,
      task,
      option,
      values: values.split("|"),
      label,
      min,
      max,
      step,
      unit,
      actions: actions.split("|"),
      output,
    };
  },
);
export const catalog = subjects.flatMap((subject) =>
  formats.map((format) => {
    const id = subject.id * formats.length + format.index;
    const title = subject.title + " · " + format.name;
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/-$/, "");
    const palette = wrap(subject.id * 7 + format.index * 3 + subject.sector, 20);
    return { id, title, slug, subject, format, palette };
  }),
);
export type Book = (typeof catalog)[number];
export const bySlug = new Map(catalog.map((s) => [s.slug, s]));
export const address = (book: Book) => "/atlas/" + book.slug + "/";
export const size = 12;
export function labels({ format: f, subject: s }: Book) {
  return [
    "Cover",
    "Brief",
    ...s.motifs,
    "Sequence",
    f.option,
    f.label,
    "Credit",
    "Proof",
    "Download",
    "Colophon",
  ];
}
export const graphic = (id: number, i: number) => wrap((id * size + i) * 7351 + 31);
export const pad = (i: number) => String(i).padStart(2, "0");
export function plan(b: Book, order: number[], choice: number, n: number) {
  const f = b.format;
  const total = (f.index === 5 ? 2 : 3) * n + " " + f.unit;
  const lines = order.map((j, i) => {
    const motif = b.subject.motifs[j];
    const start = i * n,
      end = start + n;
    const clock = (t: number) => pad(13 + Math.floor(t / 60)) + ":" + pad(t % 60);
    const span = [
      n + " copies",
      start + "–" + end + " s",
      n + " min",
      "Room " + (i + 1) + " · " + n + " works",
      "+" + start + " min",
      Math.round(n * (2 - i * 0.5)) + " pt",
      clock(start) + "–" + clock(end),
      start + "–" + end + " cm",
      "№ " + (start + 1) + "–" + end,
      "Bay " + (i + 1) + " · " + n + " m",
      "pp. " + (start + 1) + "–" + end,
      "Beats " + (start + 1) + "–" + end,
      "Day " + (start + 1) + "–" + end,
      n + " objects",
      "f " + start + "–" + (end - 1),
      n + " min",
      n + " drafts",
      start + "–" + end + " s",
      n + " pts",
      "Day " + (start + 1) + "–" + end,
    ][f.index];
    const title =
      f.index !== 5
        ? motif
        : choice === 0
          ? motif.toUpperCase()
          : choice === 1
            ? motif.toLowerCase()
            : motif.replace(/\b[a-z]/g, (s) => s.toUpperCase());
    return { span, title, text: f.actions[i] + " " + title + "." };
  });
  return { total, lines, direction: f.option + " · " + f.values[choice] };
}
