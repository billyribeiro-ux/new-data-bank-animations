import { two, inks } from "../motif/catalog";
import { product } from "../afterlight/catalog";
export { two, inks, product };
const split = (s: string) => s.split("|");
const places = [
  [
    "Loop",
    "Independent jazz week",
    "Blue room|Late set|Crossfade|Brass band|Deep cut|First take",
    "Soundcheck|Headliner|Jam session",
    "Horns at sundown, drums after dark. A week of improvised music in rooms small enough to hear every breath.",
    "The Velvet Trio|Delta Club|Low Tide Orchestra",
    "Studio A",
    "Hear the same eight bars rebuilt three times.",
  ],
  [
    "Quire",
    "Independent book fair",
    "Folio|Proof|Spine|Paper|Letter|Margin",
    "Reading room|Book launch|Print workshop",
    "One long table, a hundred small presses. Come for the readings and leave with ink on your fingers.",
    "Fold Studio|Small Editions|North Press",
    "The Bindery",
    "Fold a single sheet into an eight-page publication.",
  ],
  [
    "Rally",
    "Grass court games",
    "Volley|Service|Baseline|Break point|Topspin|Return",
    "Practice court|Doubles match|Tie break",
    "An afternoon on the grass with open practice, mixed pairs and one final set under the lights.",
    "Eastside Club|Court Seven|River Team",
    "Centre Court",
    "Watch a slow serve turn into a sprint for the net.",
  ],
  [
    "Forma",
    "Furniture design show",
    "Plinth|Joinery|Cantilever|Inlay|Beam|Laminate",
    "Open studio|Design talk|Assembly",
    "From rough timber to finished chair. Meet the makers, pull up a seat and see how the joints fit together.",
    "Foundry No. 5|Saddle Works|Oak Office",
    "Assembly Hall",
    "Test a structure held together by a single wedge.",
  ],
  [
    "Spoke",
    "Urban cycling festival",
    "Cadence|Sprint|Chainring|Circuit|Pursuit|Track",
    "Bike check|Street race|Victory lap",
    "A closed street becomes a circuit. Ride the morning loop or follow the final sprint from the rail.",
    "High Gear|North Wheel|Track Union",
    "The Velodrome",
    "Follow the lead rider through the last bend.",
  ],
  [
    "Pivot",
    "Contemporary dance",
    "Orbit|Duet|Gesture|Figure|Turn|Lift",
    "Rehearsal|Premiere|Open floor",
    "Six companies share a floor. Follow a phrase from the rehearsal room through its first public performance.",
    "Stage Left|In Motion|Common Ground",
    "Black Box",
    "See a single gesture travel through a line of dancers.",
  ],
];
const names = split(
  "East|West|North|South|Field|Open|Outer|Inner|Night|Dawn|Moon|Day|Wild|Deep|City|New|Old|High|Low|Half|Red|Blue|Sun|Star",
);
const ends = split("Park|Hill|House|Line|Side|Way|Gate|Bay|Point|Town");
export const worlds = places.map(
  ([name, subject, families, terms, intro, artists, venue, feature], r) => {
    const groups = split(families).flatMap((f) => ["I", "II", "III", "IV"].map((n) => f + " " + n));
    const labels = split(
      "Opening|Manifesto|Host city|Venue|Dates|Programme|Morning|Noon|Night|Guest list|Spotlight|Behind the scenes|Session choice|Schedule|Party size|Pass type|Estimate|Name|Colourway|Type treatment|Print settings|Pace|Frame|Poster|Pass|Save plan|Section links|Motion lab|Next stop|Next event|Directory|Credits",
    );
    const sessions = split(terms),
      guests = split(artists);
    labels.splice(6, 3, ...sessions);
    const works = groups.flatMap((family, k) =>
      ends.map((_, v) => {
        const title = names[(k + r * 7) % 24] + " " + ends[(v + r * 3) % 10];
        return { title, slug: title.toLowerCase().replace(" ", "-"), family, k, v };
      }),
    );
    return {
      r,
      name,
      key: name.toLowerCase(),
      subject,
      groups,
      labels,
      works,
      intro,
      sessions,
      guests,
      venue,
      feature,
    };
  },
);
const range = (n: number, s: string) => Array.from({ length: n }, (_, i) => s + " " + two(i + 1));
export const styles = split("Grotesk|Condensed|Serif|Italic|Block|Mono|Display|Narrow|Bold|Book");
export const cuts = split("Band|Steps|Lens|Flag|Fan|Wheel|Stairs|Track|Vane|Rings|Marker|Wave");
export const titles = split(
  "Ink|Slant|Paper|Noise|Lines|Light|Drive|Start|Camera|Face|Pattern|Lettering|Date",
);
export const keys = split(
  "ink|slant|paper|noise|lines|light|drive|start|camera|face|pattern|letters|date",
);
export const options = [
  inks.map((c) => c.name),
  range(20, "Slant"),
  range(20, "Paper"),
  range(20, "Dust"),
  range(32, "Rows"),
  range(54, "Light"),
  range(108, "Drive"),
  range(18, "Origin"),
  range(12, "View"),
  styles,
  cuts,
  split("Roll|Step|Tilt|Wave|Arch|Pulse|Bounce|Slide|Cascade|Orbit"),
  Array.from(
    { length: 60 },
    (_, i) => two(1 + (i % 20)) + " " + ["May", "June", "July"][Math.floor(i / 20)] + " 2027",
  ),
];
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
        (n * [7, 13, 3, 11, 5, 17, 47, 7, 5, 3, 7, 9, 19][i] +
          [4, 9, 4, 5, 16, 22, 6, 7, 1, 0, 1, 0, 13][i] +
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
    "/playbill/" +
    room.key +
    "/" +
    work.slug +
    "/?" +
    keys.map((k, i) => k + "=" + a[i]).join("&") +
    (s === undefined ? "" : "&section=" + (s + 1))
  );
}
