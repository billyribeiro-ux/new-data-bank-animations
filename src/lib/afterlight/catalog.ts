import { inks, two } from "../motif/catalog";
export { inks, two };
const split = (s: string) => s.split("|");
const places = [
  [
    "Meridian",
    "The night drive",
    "Mile zero|Tail lights|Overpass|Hairpin|Antenna|Last exit",
    "Road|Lane width|Speed lines",
    "Night settles across the pass. Every bend keeps the last of the light.",
  ],
  [
    "Shoal",
    "Open water",
    "Breakwater|Swell|Sounding|Leeward|Foam|Home port",
    "Waterline|Swell height|Whitecaps",
    "Out past the breakwater, the horizon is a thin seam between two moving surfaces.",
  ],
  [
    "Alpine",
    "Summit traverse",
    "Saddle|Traverse|Cornice|Serac|Cirque|First ascent",
    "Ridgeline|Prominence|Snowfields",
    "A crossing from the blue hour into sun. The nearest ridge slips away first.",
  ],
  [
    "Timber",
    "The wild grove",
    "Needle|Clearing|Canopy|Spruce|Glen|Understory",
    "Treeline|Tree height|Branches",
    "Stand among the trunks and look towards the clearing. The forest has a hundred depths.",
  ],
  [
    "Metro",
    "A city awake",
    "Platform|Viaduct|Terrace|Atrium|Signal|Rooftop",
    "Skyline|Tower height|Windows",
    "A last train leaves the station. Floor by floor, the city lights a second sky.",
  ],
  [
    "Zenith",
    "Orbital ballet",
    "Apogee|Ecliptic|Umbra|Transit|Halo|Perigee",
    "Orbit|Inclination|Satellites",
    "From the dark side of the rings, the whole system moves in silence.",
  ],
];
const roots = split(
  "Vela|Sol|Cir|Alt|Ven|Oro|Lys|Altair|Ari|Tal|Nor|Els|And|Mar|Erid|Hal|Sel|Ciel|Pyr|Dun|Sil|Casp|Io|Val",
);
const ends = split("is|on|a|os|en|um|ia|as|ea|o");
export const worlds = places.map(([name, subject, families, terms, intro], r) => {
  const groups = split(families).flatMap((f) => ["I", "II", "III", "IV"].map((n) => f + " " + n));
  const labels = split(
    "Prologue|Dispatch|Bearing|Detail|Profile|Height|Texture|Sky|Colour|Sun angle|Weather|Depth|Camera|Flight|Phase|Focal length|Bank|Velocity|Atmosphere|Panorama|Field notes|Observer|Hide type|Still frame|Print|Shot list|Director|Next location|Next journey|Credits",
  );
  [labels[3], labels[5], labels[6]] = split(terms);
  const works = groups.flatMap((family, k) =>
    ends.map((_, v) => {
      const title = roots[(k + r * 5) % 24] + ends[(v + 3 * r) % 10];
      return { title, slug: title.toLowerCase(), family, k, v };
    }),
  );
  return { r, name, key: name.toLowerCase(), subject, groups, labels, works, intro };
});
const names = (n: number, s: string) => Array.from({ length: n }, (_, i) => s + " " + two(i + 1));
export const rigs = split(
  "Dolly|Boom|Orbit|Sway|Track|Dive|Ascend|Bank|Glide|Pendulum|Spiral|Hover",
);
export const weather = split("Fireflies|Rain|Snow|Ash|Comets|Sunbeams|Bokeh|Wind|Aurora|Dust");
export const titles = split(
  "Colour|Pitch|Sky|Haze|Detail|Sun|Flight|Phase|Camera|Weather|Dispatch",
);
export const keys = split("ink|pitch|sky|haze|detail|sun|flight|phase|rig|weather|story");
export const options = [
  inks.map((i) => i.name),
  names(20, "Angle"),
  names(20, "Hour"),
  names(20, "Mist"),
  names(32, "Density"),
  names(54, "Arc"),
  names(108, "Path"),
  names(18, "Offset"),
  rigs,
  weather,
  split("Arrival|Crossing|Distance|Return|Signal|Memory").flatMap((s) => names(10, s)),
];
export const product = (axes: string[][]) => axes.reduce((a, v) => a * BigInt(v.length), 1n);
export const perWork = product(options),
  pages = 240n * perWork;
export function index(d: number, a: number[]) {
  if (
    !Number.isInteger(d) ||
    d < 0 ||
    d >= 240 ||
    a.length !== options.length ||
    a.some((n, i) => !Number.isInteger(n) || n < 0 || n >= options[i].length)
  )
    throw RangeError("Invalid scene controls");
  return a.reduce((v, n, i) => v * BigInt(options[i].length) + BigInt(n), BigInt(d));
}
export function address(id: bigint) {
  if (id < 0n || id >= pages) throw RangeError("Invalid edition");
  const a: number[] = [];
  for (let i = options.length - 1; i >= 0; i--) {
    const n = BigInt(options[i].length);
    a[i] = Number(id % n);
    id /= n;
  }
  return a;
}
export function sample(r: number, d: number) {
  const n = d + 11 * r;
  return index(
    d,
    options.map(
      (o, i) =>
        (n * [7, 13, 3, 11, 5, 17, 47, 7, 5, 3, 19][i] +
          [4, 9, 4, 5, 16, 22, 6, 7, 1, 0, 13][i] +
          Math.floor(d / 12)) %
        o.length,
    ),
  );
}
export function read(r: number, d: number, q: URLSearchParams) {
  const a = address(sample(r, d));
  return index(
    d,
    keys.map((k, i) => {
      const v = q.get(k) ?? "";
      return /^\d{1,3}$/.test(v) && Number(v) < options[i].length ? Number(v) : a[i];
    }),
  );
}
export function edition(r: number, id: bigint) {
  const room = worlds[r],
    d = Number(id / perWork),
    work = room.works[d],
    a = address(id);
  return { r, d, id, room, work, a, title: room.name + " · " + work.title + " · " + (id + 1n) };
}
export type Site = ReturnType<typeof edition>;
export function link(r: number, id: bigint, s?: number) {
  const { a, room, work } = edition(r, id);
  return (
    "/afterlight/" +
    room.key +
    "/" +
    work.slug +
    "/?" +
    keys.map((k, i) => k + "=" + a[i]).join("&") +
    (s === undefined ? "" : "&section=" + (s + 1))
  );
}
