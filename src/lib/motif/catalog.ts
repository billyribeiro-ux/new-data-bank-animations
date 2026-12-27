const list = (s: string) => s.split("|");
export const two = (n: number) => String(n).padStart(2, "0");
export const sequence = (n: number, name: string) =>
  Array.from({ length: n }, (_, i) => name + " " + (i + 1));
const names = list("Calibre|Argile|Lumen|Trame|Strata|Flux");
const subjects = list(
  "Mechanical watches|Studio ceramics|Pendant lighting|Tower studies|Terrain models|Kinetic sculpture",
);
const families = [
  "Diver|Pilot|Dress|Field|Regatta|Racer",
  "Jar|Flask|Vase|Bowl|Bottle|Urn",
  "Arc|Halo|Fins|Cage|Shell|Spire",
  "Atrium|Column|Bloc|Helix|Stack|Spine",
  "Caldera|Ridge|Delta|Basin|Dune|Peak",
  "Torus|Knot|Trefoil|Orbit|Coil|Braid",
].map(list);
const cues = [
  "Follow the seconds hand over the minute track.|Find the counterweight behind the pinion.|Watch the light catch the machined bezel.|Look for the small seconds dial.|The long markers divide the dial into quarters.|Trace the luminous hands as they cross.",
  "Follow the shoulder to the rim.|A narrow neck opens into a wide body.|Look for the shift from glaze to shadow.|The lip echoes the curve of the foot.|Follow a band around the belly.|Fine grooves break the reflection.",
  "Watch the arcs cross the central light.|Separate rings hold a single line of light.|Each fin interrupts the glow.|The suspension points form a cage.|The shade catches a pool of colour.|Follow the reflections down the spine.",
  "Trace the corners of the open floors.|The tower draws inward as it rises.|The base casts a long stepped shadow.|Each slab turns relative to the one below.|Find the gap between successive plates.|A line of columns follows the edge.",
  "Look for the hollow inside the crest.|The contour lines tighten near the summit.|Follow the channels between the ridges.|The centre falls below the rim.|Light sweeps across the repeating slopes.|The highest point cuts across the grid.",
  "Follow the tube around its axis.|Count the crossings at the centre.|Three lobes emerge as the form turns.|Each strand passes above the next.|Trace the outer edge back to its origin.|Watch the strands exchange places.",
].map(list);
const controls = list("Hand length|Shoulder|Spread|Floor gap|Relief|Tube width");
const details = list("Movement|Glaze|Diffuser|Facade|Contours|Crossings");
const materials = list("Bezel|Ribs|Filament|Slabs|Grid|Segments");
const root = list(
  "Ar|Bel|Cas|Dor|El|Fin|Gal|Hel|Ion|Jun|Kor|Lin|Mir|Nov|Or|Par|Quin|Ren|Sol|Tor|Ur|Val|Wen|Zer",
);
const endings = list("a|en|is|um|ea|o|ine|etta|elle|ora");
export const rooms = names.map((name, r) => {
  const labels = list(
    "Overture|Brief|Studio|Finish|Family|Detail|Pitch|Adjustment|Surface|Key light|Atmosphere|Alignment|Direction|Lens|Exposure|Tempo|Swatches|Capture|Caption|Credit|Proof|Poster|Project file|Reflection|Motion path|Companion|Next studio|Index",
  );
  labels[5] = details[r];
  labels[7] = controls[r];
  labels[8] = materials[r];
  const groups = Array.from(
    { length: 24 },
    (_, k) => families[r][Math.floor(k / 4)] + " " + ((k % 4) + 1),
  );
  const works = groups.flatMap((family, kind) =>
    endings.map((_, variant) => {
      const name = root[(kind + r * 5) % 24] + endings[(variant + r) % 10];
      return {
        name,
        slug: name.toLowerCase(),
        kind,
        variant,
        family,
        detail: cues[r][Math.floor(kind / 4)],
      };
    }),
  );
  return { name, key: name.toLowerCase(), subject: subjects[r], groups, labels, works, r };
});
export const inks = list(
  "Carmine e43753 440f2a ffe4bb|Apricot ff8b40 76202d fff1bb|Butter ffd44b 8d3e00 ffffea|Mulberry af3871 320d33 ffdcde|Indigo 6465cc 13134d e1ebff|Shell f69caa 722443 fff7e6|Orchid d071d3 491059 ffdfeb|Celadon 95d9b5 114544 f7ffba|Ember f0461f 66102a fff0ac|Chalk f3e9d8 786657 ffffff|Wisteria b392fb 421c74 fcf6ff|Lemon ebd250 786105 fffcc8|Peony ef598c 7a163e ffe7c2|Glacier 84bcdb 133c68 f4ffff|Russet ce633a 462321 ffe2ca|Honey e6a535 70212e ffffe4|Tea b4b963 2d422c f8ffc2|Claret b62533 36071d ffcdbc|Blush f4b9ad 862538 fffff2|Iris 7564ed 231543 fbe7ff",
).map((s) => {
  const [name, glow, base, high] = s.split(" ");
  return { name, glow: "#" + glow, base: "#" + base, high: "#" + high };
});

export const studios = list(
  "Hangar|Oasis|Slate|Ember|Mist|Dawn|Loft|Noir|Isle|Rose|Night|Fjord|Salt|Lake|Jade|Ash|Bay|Dust|Arch|Sand",
);
export const lights = list("North|Warm|Rim|Split|Top|Soft").flatMap((s) => sequence(9, s));
export const moves = list("Glide|Pulse|Rock|Crane|Drop|Arc|Sweep|Echo|Tilt").flatMap((s) =>
  sequence(12, s),
);
export const briefs = list("Window|Exhibit|Edition|Cover|Launch|Poster").flatMap((media, j) =>
  list(
    "Invite a closer look|Trace the silhouette|Lead with texture|Study negative space|Make a quiet entrance|Catch a reflection|Work in half light|Show the construction|Follow one edge|Find a balance",
  ).map((cue, k) => ({
    name: media + " " + two(k + 1),
    media,
    cue,
    run: [3, 8, 24, 40, 100, 250][j] + k,
  })),
);
export const keys = ["finish", "pitch", "set", "mist", "grain", "light", "move", "offset", "brief"];
export const options = [
  inks.map((s) => s.name),
  Array.from({ length: 20 }, (_, i) => i * 4 - 38 + "°"),
  studios,
  sequence(20, "Dust"),
  sequence(32, "Grade"),
  lights,
  moves,
  sequence(18, "Phase"),
  briefs.map((x) => x.name),
];
export const perWork = options.reduce((n, a) => n * a.length, 1),
  pages = perWork * 240;
export const index = (d: number, values: number[]) =>
  values.reduce((id, n, i) => id * options[i].length + n, d);
export function address(id: number) {
  const a: number[] = [];
  for (let i = options.length - 1; i >= 0; i--) {
    a[i] = id % options[i].length;
    id = Math.floor(id / options[i].length);
  }
  return a;
}
export function sample(r: number, d: number) {
  const n = d + 7 * r;
  return index(d, [
    (n * 13 + 2 + Math.floor(n / 10)) % 20,
    (n * 7 + 11) % 20,
    (n * 3) % 20,
    (n * 11) % 20,
    (n * 5 + 4) % 32,
    (n * 17 + 5) % 54,
    (n * 47) % 108,
    (n * 7) % 18,
    (n * 23) % 60,
  ]);
}
export function edition(r: number, id: number) {
  const room = rooms[r],
    work = room.works[Math.floor(id / perWork)],
    [finish, pitch, set, mist, grain, light, move, offset, job] = address(id),
    brief = briefs[job];
  return {
    r,
    id,
    room,
    work,
    finish,
    pitch,
    set,
    mist,
    grain,
    light,
    move,
    offset,
    brief,
    title: room.name + " · " + work.name + " · " + (id + 1),
  };
}
export type Site = ReturnType<typeof edition>;
export function link(r: number, id: number, s?: number) {
  const a = address(id),
    room = rooms[r];
  return (
    "/motif/" +
    room.key +
    "/" +
    room.works[Math.floor(id / perWork)].slug +
    "/?" +
    keys.map((k, i) => k + "=" + a[i]).join("&") +
    (s === undefined ? "" : "&section=" + (s + 1))
  );
}
export function read(r: number, d: number, q: URLSearchParams) {
  const fallback = address(sample(r, d));
  return index(
    d,
    keys.map((k, i) => {
      const raw = q.get(k) ?? "";
      return /^\d+$/.test(raw) && Number(raw) < options[i].length ? Number(raw) : fallback[i];
    }),
  );
}
