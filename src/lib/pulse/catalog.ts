import {
  project,
  find,
  total as prior,
  hash,
  pad,
  fields,
  directions,
  studios,
  type Site,
} from "../vista/catalog";
export { hash, pad, fields, directions, studios };
export const families = [
  "Spatial",
  "Celestial",
  "Water",
  "Botanical",
  "Optical",
  "Architecture",
  "Particles",
  "Kinetic type",
  "Time",
  "Textile",
];
export const scores =
  `Halo|A knot turns in the light. Watch the far edge disappear behind the near one.
Meridian|Two sets of longitude lines twist against each other like a pair of hands wringing out a towel.
Stairwell|A rising stack of floors fans open around the central stair.
Helix|Two strands trade places. The short bars between them make the turn visible.
Gridfall|A sheet of light lifts at the corners and falls back through its own shadow.
Orrery|Each satellite completes a different number of revolutions before the system returns to its starting point.
Eclipse|An opaque disc slowly hides a bright one. The thinnest crescent carries the most light.
Meteor|A procession of fine marks crosses the sky at different depths.
Pulsar|Two beams sweep out from the centre. A bright point marks the source.
Nova|An expanding ring of sparks goes dark at the rim and begins again in the centre.
Undertow|Long lines of water travel in one direction while the crest moves in the other.
Raindrop|Small impacts send circles into each other. Watch where two edges overlap.
Current|Follow the little ribbons as they bend around an invisible obstacle.
Lagoon|Reflected strips of light grow longer as they move towards the shore.
Whirlpool|The surface turns faster near the opening. Count the arms slipping into it.
Sunflower|A spiral of seeds makes a second spiral appear in the spaces between them.
Anemone|A soft current brushes the ends of a bundle of filaments.
Orchid|Two crowns of petals open at different speeds and turn in opposite directions.
Sapling|Each branch carries a smaller copy of the last fork. The tips feel the breeze first.
Pollen|A cluster of seeds leaves the stem, then drifts back on the next breath.
Moire|Two sets of fine lines pass over each other. The broad bands move faster than the lines.
Iris|A ring of blades closes down to an opening the size of a pin.
Tunnel|Nested frames move past the viewer. Follow the most distant corner.
Prism|A thin ray meets the glass. Five coloured rays spread out on the other side.
Fresnel|A row of lenses samples a moving stripe and bends it into a fan.
Arcade|Light recedes through an arcade of tall arches. The vanishing point slides sideways.
Brut|A small city rises and settles in a wave, one roof behind another.
Scaffold|Diagonal braces connect the moving corners of a construction grid.
Facade|Windows come on in clusters and briefly describe a figure on the building.
Cantilever|A sequence of stacked slabs slides out over the edge of an imagined wall.
Flock|Points travel in small groups. Brief lines reveal the space each one shares with its neighbours.
Dust|A shaft of light catches particles at different distances from the eye.
Lattice|A ripple pushes a field of dots away from the centre, then lets it fall back into place.
Fountain|Gravity draws each spark through the same arch at a different angle.
Magnet|Curved paths join two moving poles. A bright bead follows each line.
Echo|One word leaves a stack of outlines behind it as it moves.
Carousel|Read the name one letter at a time as it travels around the rim.
Ticker|Lines of type pass each other like destination signs on two trains.
Elastic|The letters breathe one by one while the word holds its place.
Monogram|Repeated initials turn together. Look for the diagonal that forms between them.
Pendulum|A row of unequal pendulums briefly falls into step before separating again.
Escapement|Two toothed wheels turn in opposite directions. A coloured tooth keeps count.
Sweep|A long hand traces the edge of the dial while the short one marks a slower cycle.
Hourglass|Small grains pass through the waist of the glass and collect in a growing mound.
Chronicle|An interval opens in a row of ticks. Each mark feels the gap coming before it arrives.
Loom|Threads take turns passing over and under one another. Colour makes the crossing legible.
Pleats|The bright side of a moving fold widens as its dark side narrows.
Braid|Three strands exchange places. The crossing point travels down the length of the cord.
Fringe|The top edge stays pinned while the lower edge answers a gust.
Quilt|A patchwork turns one tile at a time until its diagonals point the other way.`
    .split("\n")
    .map((line, index) => {
      const [name, story] = line.split("|");
      return {
        index,
        name,
        slug: name.toLowerCase(),
        story,
        family: families[Math.floor(index / 5)],
      };
    });
export const total = scores.length * prior;
export type Edition = {
  base: Site;
  id: number;
  name: string;
  slug: string;
  lead: number;
  length: number;
  seed: number;
};
export function edition(id: number): Edition {
  if (!Number.isSafeInteger(id) || id < 0 || id >= total) throw RangeError("Invalid edition");
  return combine(project(Math.floor(id / 50)), id % 50);
}
export function combine(base: Site, lead: number): Edition {
  const id = base.id * 50 + lead,
    head = scores[lead];
  return {
    base,
    lead,
    id,
    seed: hash(id + 395),
    name: head.name + " · " + base.name,
    slug: head.slug + "-" + base.slug,
    length: 38 + 2 * ((lead + base.t + base.d + base.m) % 10),
  };
}
export const featured = scores.map((_, i) =>
  combine(
    project(((studios[i % 14].feature * 10 + Math.floor(i / 14)) * 14 + (i % 14)) * 20 + (i % 20)),
    i,
  ),
);
export const specials = [
  "cover",
  "introduction",
  "subject",
  "reading",
  "collection",
  "study-1",
  "study-2",
  "study-3",
  "ticker",
  "palette",
  "parameter-1",
  "parameter-2",
  "parameter-3",
  "proof",
  "speed",
  "notes",
  "export",
  "credits",
];
export const titles = [
  "Opening",
  "The commission",
  "Subject",
  "Field notes",
  "Contact sheet",
  "Study I",
  "Study II",
  "Study III",
  "Moving type",
  "Colour desk",
  "Parameter I",
  "Parameter II",
  "Parameter III",
  "Artist’s proof",
  "Motion desk",
  "Notebook",
  "Take home",
  "Credits",
];
// 0–49 are motion pieces, 50–67 are editorial and interactive sections.
export function program(s: Edition) {
  const pool = Array.from({ length: 50 }, (_, i) => i);
  pool[s.lead] = 0;
  pool[0] = s.lead;
  let n = s.seed;
  for (let i = 49; i > 1; i--) {
    n = hash(n + 779);
    const j = 1 + (n % i);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const out = pool.slice(0, s.length - specials.length);
  const intro = [
    [50, 51, 52],
    [50, 52, 53],
    [50, 51, 58],
    [50, 53, 51],
    [50, 54, 52],
    [50, 58, 52],
    [50, 52, 51],
  ][s.base.m % 7];
  const plan = [51, 52, 53, 54, 55, 60, 56, 61, 57, 62, 58, 59, 64, 63].filter(
    (k) => !intro.includes(k),
  );
  plan.forEach((k, i) =>
    out.splice(1 + Math.floor(((out.length - 1) * i) / (plan.length + 1)), 0, k),
  );
  return [...intro, ...out, 65, 66, 67];
}
export function title(s: Edition, k: number) {
  if (k < 50) return scores[k].name;
  if (k >= 60 && k <= 62) return s.base.studio.steps[k - 60].name;
  if (k >= 55 && k <= 57) return s.base.field.studies[k - 55].title;
  return titles[k - 50];
}
export const link = (s: Edition, i = 0, solo = false) =>
  "#/" + s.slug + (solo ? "/solo" : "") + (i || solo ? "/" + pad(i + 1) : "");
export function decode(url: string) {
  const match = /^#\/([a-z]+)-([a-z-]+)(?:(\/solo)?\/(\d\d))?$/.exec(url);
  if (!match) return;
  const lead = scores.findIndex((v) => v.slug === match[1]),
    base = find(match[2]);
  if (!base || lead < 0) return;
  const site = combine(base, lead),
    i = Number(match[4] ?? 1) - 1;
  if (i >= 0 && i < site.length) return { site, i, solo: !!match[3] };
}
export function sectionUrl(s: Edition, k: number) {
  const i = program(s).indexOf(k);
  return i < 0 ? "" : link(s, i, true);
}
export function playKey(s: Edition, k: number) {
  return k < 50 ? k : k === 50 || k === 64 ? s.lead : (s.lead + 7 * (k - 50) + s.base.m) % 50;
}
export function tones(s: Edition, tone: number) {
  const b = s.base.theme;
  const dark = ["#111214", "#f4f1e9", b.accent],
    bright = [b.paper, b.ink, b.accent],
    night = [b.ink, b.paper, b.accent];
  return [dark, bright, night, ["#15151c", "#b5caff", "#e3ff5d"]][tone] ?? dark;
}
export function row(values: (string | number)[]) {
  return values.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(",") + "\n";
}
export { project, prior };
