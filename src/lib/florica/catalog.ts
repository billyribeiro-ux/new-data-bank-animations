const list = (v: string) => v.split("|");
export const labels = list(
  "Plate|Commission|Garden plan|Pigment|Petal shape|Veins|Inclination|Opening|Foliage|Flower heart|Pollen|Arrangement|Lighting|Scale|Ink depth|Breeze|Colour proof|Press time|Dedication|Signature|Proof sheet|Art print|Studio record|Air study|Companion|Colophon",
);
export const families = list(
  "Star lily|Torch lily|Glass lily|Tiger lily|Lace poppy|Silk poppy|Field poppy|Ink poppy|Snow daisy|Sun daisy|Sea daisy|Reed daisy|Plume dahlia|Fire dahlia|Pearl dahlia|Dusk dahlia|Buttercup|Tea rose|Wild rose|Moss rose|Pinwheel|Aster|Chicory|Cornflower",
);
export const traits = list(
  "A pale line bisects each pointed petal.|The tips lean away from the stamens.|Backlight traces the long ribs.|Look for flecks beside the folds.|The lip gathers into a soft frill.|Fine creases fan out from the centre.|The petals overlap like crumpled paper.|Dark brush marks pool near the base.|Count the long outer rays.|The middle glows through the rays.|Watch the blunt tips separate.|A thin spine gives each ray its shape.|Successive whorls turn by half a petal.|The smallest petals catch the most light.|Each layer casts a narrow shadow.|The outer petals curl away from the heart.|The edges look dipped in gold.|A shallow cup holds the inner petals.|The central folds close over one another.|Thin seams follow the curved tips.|The petals twist around a common axis.|The narrow tips ripple together.|A few rays rise above the others.|The outer ring splits into fine points.",
);
const roots = list(
  "Lis|Mar|Sir|Tal|Ivr|Sol|Flor|Lum|Riv|Myr|Mel|Elv|Dov|Cer|Ros|Val|Sal|Bel|Cyr|Ald|Ner|Jas|Cor|Zin",
);
export const works = families.flatMap((family, kind) =>
  list("a|en|is|um|ea|ara|ine|etta|elle|ora").map((suffix, variant) => {
    const name = roots[kind] + suffix;
    return { name, slug: name.toLowerCase(), kind, family, variant };
  }),
);
export const two = (i: number) => String(i).padStart(2, "0");

export const inks = list(
  "Carmine e43753 440f2a ffe4bb|Apricot ff8b40 76202d fff1bb|Butter ffd44b 8d3e00 ffffea|Mulberry af3871 320d33 ffdcde|Indigo 6465cc 13134d e1ebff|Shell f69caa 722443 fff7e6|Orchid d071d3 491059 ffdfeb|Celadon 95d9b5 114544 f7ffba|Ember f0461f 66102a fff0ac|Chalk f3e9d8 786657 ffffff|Wisteria b392fb 421c74 fcf6ff|Lemon ebd250 786105 fffcc8|Peony ef598c 7a163e ffe7c2|Glacier 84bcdb 133c68 f4ffff|Russet ce633a 462321 ffe2ca|Honey e6a535 70212e ffffe4|Tea b4b963 2d422c f8ffc2|Claret b62533 36071d ffcdbc|Blush f4b9ad 862538 fffff2|Iris 7564ed 231543 fbe7ff",
).map((s) => {
  const [name, glow, base, high] = s.split(" ");
  return { name, glow: "#" + glow, base: "#" + base, high: "#" + high };
});
export const sequence = (n: number, label: string) =>
  Array.from({ length: n }, (_, i) => label + " " + (i + 1));
export const leaves = list("Willow|Fern|Olive|Laurel").flatMap((s) => sequence(8, s));
export const hearts = list("Saffron|Ivory|Umber|Copper|Pearl|Lime").flatMap((s) => sequence(9, s));
export const gardens = list(
  "Arcade|Pool|Grove|Hill|Terrace|Pond|Glade|Maze|Orchard|Brook|Meadow|Grotto|Gate|Cabin|Cliff|Dell|Court|Folly|Bank|Isle",
);
export const winds = list("Ripple|Lift|Turn|Eddy|Sweep|Flutter|Swing|Pulse|Drift").flatMap((s) =>
  sequence(12, s),
);
export const briefs = list("Letter|Folio|Invitation|Cover|Postcard|Poster").flatMap((media, j) =>
  list(
    "For a quiet morning|A summer wedding|For a new home|A night at the opera|At the first frost|In memory of spring|For an old friend|A midsummer feast|The winter garden|A Sunday in May",
  ).map((cue, k) => ({
    name: media + " " + two(k + 1),
    cue,
    media,
    run: [2, 8, 24, 50, 100, 250][j] + k,
  })),
);
export const options = [
  inks.map((x) => x.name),
  Array.from({ length: 20 }, (_, i) => i * 4 - 38 + "°"),
  gardens,
  sequence(20, "Scatter"),
  leaves,
  hearts,
  winds,
  briefs.map((x) => x.name),
];
export const keys = ["ink", "lean", "garden", "pollen", "leaf", "heart", "wind", "job"];
export const perWork = options.reduce((n, a) => n * a.length, 1),
  pages = perWork * works.length;
export function address(id: number) {
  const out: number[] = [];
  for (let i = options.length - 1; i >= 0; i--) {
    out[i] = id % options[i].length;
    id = Math.floor(id / options[i].length);
  }
  return out;
}
export const index = (d: number, v: number[]) =>
  v.reduce((id, n, i) => id * options[i].length + n, d);
export const sample = (d: number) =>
  index(d, [
    (d * 11 + Math.floor(d / 10)) % 20,
    (d * 7 + 12) % 20,
    (d * 13) % 20,
    (d * 17) % 20,
    (d * 11 + 5) % 32,
    (d * 19 + 13) % 54,
    (d * 31 + 7) % 108,
    (d * 23) % 60,
  ]);

export function edition(id: number) {
  const work = works[Math.floor(id / perWork)],
    [ink, lean, garden, pollen, leaf, heart, wind, job] = address(id),
    brief = briefs[job];
  return {
    id,
    work,
    ink,
    lean,
    garden,
    pollen,
    leaf,
    heart,
    wind,
    job,
    brief,
    title: work.name + " · " + gardens[garden] + " · " + (id + 1),
  };
}
export type Site = ReturnType<typeof edition>;
export function link(id: number, s?: number) {
  const v = address(id);
  return (
    "/florica/" +
    works[Math.floor(id / perWork)].slug +
    "/?" +
    keys.map((k, i) => k + "=" + v[i]).join("&") +
    (s === undefined ? "" : "&section=" + (s + 1))
  );
}
export function read(d: number, q: URLSearchParams) {
  const fallback = address(sample(d));
  return index(
    d,
    keys.map((key, i) => {
      const v = Number(q.get(key));
      return /^\d+$/.test(q.get(key) ?? "") &&
        Number.isInteger(v) &&
        v >= 0 &&
        v < options[i].length
        ? v
        : fallback[i];
    }),
  );
}
