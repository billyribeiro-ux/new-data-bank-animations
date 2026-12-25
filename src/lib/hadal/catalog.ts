const split = (v: string) => v.split("|");
export const labels = split(
  "First light|Mission|Dive site|Depth profile|Encounter|Anatomy|Pigment|Current|Shoal|Tracking|Searchlight|Magnification|Pulse study|Hydrograph|Observation|Time sample|Field note|Observer|Dive record|Photograph|Log export|Surface",
);
export const families = split(
  "Moon veil|Crystal bell|Lace medusa|Star bonnet|Ribbon ray|Cloud skate|Wing manta|Night kite|Glass fin|Tide runner|Sail dart|Sun wrasse|Sea lily|Ink plume|Crown fan|Ghost coral|Cinder squid|Lantern squid|Arrow squid|Velvet squid|Spiral shell|Pearl drift|Spine shell|Golden coil",
);
export const traits = split(
  "Watch the rim tighten as the veil opens.|Follow the ribs up to the clear dome.|A fringe of beads marks the edge of the bell.|Long threads follow the crown through the water.|Twin crests meet above a trailing whip.|Light travels from the spine to the wing tips.|Watch both wings fold into a shallow V.|A narrow tail steadies each turn.|The translucent tail bends behind the body.|Follow the line of scales toward the fork.|A tall fin rises above the back.|Look for rings of pigment close to the gill.|Each branch opens into a spray of fine hairs.|The plume leans with the current.|Luminous tips trace the outline of the crown.|Watch a pale forest breathe in unison.|Short arms gather beneath the mantle.|Tiny lamps run the length of each arm.|Fins ripple at the tip of the mantle.|The arms curl as the body contracts.|The youngest chamber sits at the rim.|A chain of pearls follows the outer whorl.|The ridges catch light as the shell turns.|Trace the coil inward to its oldest chamber.",
);
const roots = split(
  "Lun|Aur|Nel|Mir|Vel|Sor|Cal|Yar|Fin|Tak|Bel|Oph|Ari|Em|Sil|Niv|Oss|Kyr|Tal|Cor|Dun|Pel|Mar|Zer",
);
export const works = families.flatMap((family, kind) =>
  split("a|is|ora|en|ium|ae|on|eth|os|iel").map((suffix, variant) => {
    const name = roots[kind] + suffix;
    return { family, kind, name, slug: name.toLowerCase(), variant };
  }),
);
export const lights = split(
  "Lagoon 063959 33eadc f093ff|Cinder 30182e ff743e ffda89|Vesper 24194b b3a1ff 54ffef|Solar 513018 ffdb5a ff805c|Tide 003d51 31b9ff ddffeb|Moss 123933 91ff99 dfff53|Rose 3e183d fe8dcb fcce85|Opal 14354b ade7ff ff969a|Ice 193e53 70fafa e6eeff|Ultraviolet 261355 744fff fd62ff|Dusk 11215a 609aff f4efa2|Pearl 304359 f8e5d4 9fceff|Signal 201951 ff495e 64beff|Foam 084549 bdfecd 78bdff|Petrol 064153 3affbd ffa554|Saffron 312443 ffaa40 9588ff|Wine 340f2d eb377c fe9391|Sage 1c4144 a2d4ad ffe597|Indigo 1a145c 6679ff 46f5f9|Flare 321836 ffa17d b9f9ff",
).map((row) => {
  const [name, ocean, glow, tip] = row.split(" ");
  return { name, ocean: "#" + ocean, glow: "#" + glow, tip: "#" + tip };
});
export const numbered = (n: number, s: string) =>
  Array.from({ length: n }, (_, i) => s + " " + (i + 1));
export const currents = split("Flood|Ebb|Drift|Gyre|Upwell").flatMap((k) =>
  split("N|E|S|W").map((dir) => k + " " + dir),
);
export const sites = split(
  "Opal Bank|Ember Reef|Echo Point|Hollow Cape|Tern Rise|Keel Ridge|Beryl Bay|Glass Ford|Crystal Arc|Alto Shoal|Low Sound|Pilot Reef|Delta Wall|Cobalt Key|Twin Peaks|Halo Rift|Mica Banks|Moon Pool|Azure Cape|Tide Falls|Signal Cay|North Arch|Aster Shelf|Kelp Roads|Cloud Head|Kite Bank|Amber Rock|Salt Reach|Nacre Rise|Dark Peak|Silent Sea|Last Deep",
);
export const briefs = split("Survey|Watch|Census|Transect|Drift|Return").flatMap((task, j) =>
  split(
    "Outline the brightest edge|Find the longest trailing line|Track the smallest swimmer|Compare the two light tones|Follow a single pulse|Look for a repeating pattern|Watch the seabed silhouette|Frame the eye of the current|Trace a complete arc|Measure a pause in motion",
  ).map((cue, k) => ({
    name: task + " " + (k + 1),
    cue: cue + ".",
    hour: (j * 4 + k * 7) % 24,
    minutes: 12 + 3 * k + j * 2,
  })),
);
export const options = [
  lights.map((x) => x.name),
  numbered(20, "Form"),
  currents,
  numbered(20, "School"),
  sites,
  briefs.map((x) => x.name),
];
export const keys = ["light", "form", "flow", "school", "site", "mission"];
export const perWork = options.reduce((n, v) => n * v.length, 1),
  pages = perWork * works.length;
export const two = (n: number) => String(n).padStart(2, "0");
export function index(d: number, values: number[]) {
  return values.reduce((n, v, i) => n * options[i].length + v, d);
}
export function address(id: number) {
  const a: number[] = [];
  for (let i = options.length - 1; i >= 0; i--) {
    a[i] = id % options[i].length;
    id = Math.floor(id / options[i].length);
  }
  return a;
}
export function sample(d: number) {
  return index(d, [
    (d * 7 + Math.floor(d / 10)) % 20,
    (d * 11) % 20,
    (d * 17) % 20,
    (d * 13) % 20,
    (d * 19) % 32,
    (d * 23) % 60,
  ]);
}
export function edition(id: number) {
  const d = Math.floor(id / perWork),
    work = works[d],
    [light, form, flow, school, site, mission] = address(id),
    brief = briefs[mission],
    depth = 40 + site * 32 + form + brief.hour;
  return {
    id,
    work,
    light,
    form,
    flow,
    school,
    site,
    mission,
    depth,
    brief,
    title: work.name + " · " + sites[site] + " · " + (id + 1),
  };
}
export type Site = ReturnType<typeof edition>;
export function link(id: number, section?: number) {
  const a = address(id);
  return (
    "/hadal/" +
    works[Math.floor(id / perWork)].slug +
    "/?" +
    keys.map((k, i) => k + "=" + a[i]).join("&") +
    (section === undefined ? "" : "&section=" + (section + 1))
  );
}
export function read(d: number, q: URLSearchParams) {
  const fallback = address(sample(d));
  return index(
    d,
    keys.map((k, i) => {
      const v = Number(q.get(k));
      return q.has(k) && Number.isInteger(v) && v >= 0 && v < options[i].length ? v : fallback[i];
    }),
  );
}
