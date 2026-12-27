import { filmAddress } from "../filmAddress";
import { two, inks, product } from "../playbill/catalog";
export { two, inks, product };
const split = (s: string) => s.split("|");
const studies = [
  [
    "Cove",
    "Coastal houses",
    "A staggered row of beach houses faces a tidal pool. Leave the road and follow the sand to the water.",
    "Tide pool|Sun decks|Beach huts",
    "Ripples break up the blue edge of the site.|Broad roofs shelter the doors from the afternoon sun.|A string of coloured cabins marks the shoreline.",
    "Dune|Lagoon|Cliff|Reef|Bay|Shell",
  ],
  [
    "Pines",
    "Forest retreats",
    "Cabins share a clearing at the end of a narrow trail. Each roof lifts away to reveal a patch of timber floor.",
    "Trail|Canopy|Cabins",
    "Look for the path between the trees.|Three tiers of branches build a crown.|The smaller lodges sit back from the clearing.",
    "Cedar|Larch|Oak|Spruce|Elm|Birch",
  ],
  [
    "Depot",
    "Rail terminals",
    "A train crosses the site between twin platforms. The shed roof floats above the station concourse.",
    "Tracks|Platform|Carriages",
    "Cross ties set the rhythm of the line.|A low wall separates the waiting area from the track.|Follow the lit windows across the platform.",
    "Express|Local|Junction|Transfer|Arrival|Signal",
  ],
  [
    "Stack",
    "Urban skylines",
    "A pocket of towers steps up from a paved square. Watch the skyline break into terraces as the view turns.",
    "Plaza|Terraces|Roofs",
    "The street opens up at the foot of the towers.|Offset upper floors leave a ledge in the sun.|Small service rooms punctuate the roofline.",
    "Court|Lane|Avenue|Loft|Park|Vista",
  ],
  [
    "Quay",
    "Working harbours",
    "A cargo crane sweeps over a line of freight boxes. The wharf ends abruptly at the edge of the channel.",
    "Channel|Containers|Gantry",
    "A wake follows the boat through the channel.|Read the stacks by their stripes of colour.|The jib turns to bring a load over the water.",
    "Dock|Ferry|Wharf|Lock|Cargo|Pier",
  ],
  [
    "Rotor",
    "Wind farms",
    "Three blades trace circles above a low service station. A group of turbines turns in the same wind.",
    "Meadow|Masts|Blades",
    "Open grass separates the service pad from the towers.|The narrow columns lift each hub into clear air.|The three blades stay equally spaced through the turn.",
    "Gale|Breeze|Windward|Gust|Thermal|Valley",
  ],
];
const locations = split(
  "Port|Cape|West|North|South|Red|New|East|Upper|Lower|Fort|Green|Point|Saint|Great|Far|Lake|Mount|Old|White|Long|Little|Tall|Grand",
);
const ends = split("Ash|Moss|Bell|Stone|Vale|End|Cross|Field|Glen|Hill");
export const worlds = studies.map(([name, subject, intro, parts, hints, types], r) => {
  const groups = split(types).flatMap((x) => ["I", "II", "III", "IV"].map((y) => x + " " + y));
  const works = groups.flatMap((family, k) =>
    ends.map((_, v) => {
      const title = locations[(k + r * 5) % 24] + " " + ends[(v + 3 * r) % 10];
      return { title, slug: title.toLowerCase().replace(" ", "-"), family, k, v };
    }),
  );
  const labels = split(
    "Arrival|District|Footprint|Section A|Section B|Section C|Accent|Rise|Paper|Texture|Detail|Sun|Current|Start|Lens|Cladding|Alignment|Shade|Camera|Fabric|Street|Weather|Tempo|Scale|Bearing|Snapshot|Morning|Noon|Evening|Board|Credit|Schedule|Motion lab|Next site|Next district|Directory",
  );
  labels.splice(3, 3, ...split(parts));
  return {
    name,
    key: name.toLowerCase(),
    subject,
    intro,
    hints: split(hints),
    r,
    groups,
    labels,
    works,
  };
});

export const titles = split(
  "Tint|Rise|Paper|Grain|Detail|Sun|Flow|Start|Lens|Cladding|Alignment|Shade|Camera|Fabric|Street|Weather|Score",
);
export const keys = split(
  "tint|rise|paper|grain|detail|sun|flow|start|lens|wall|align|shade|camera|fabric|street|weather|score",
);
const range = (n: number, i: number) =>
  Array.from({ length: n }, (_, j) => titles[i] + " " + two(j + 1));
export const options = [
  inks.map((c) => c.name),
  ...[20, 20, 20, 32, 54, 108, 18, 12].map((n, i) => range(n, i + 1)),
  split("Chalk|Brick|Cedar|Glass|Ochre|Coral|Slate|Mint|Sand|Blue"),
  range(12, 10),
  range(10, 11),
  split("Glide|Dive|Lift|Hover|Turn|Orbit|Crane|Track|Shift|Push|Drift|Flyby"),
  range(10, 13),
  split("Stripe|Dots|Lanes|Bars|Tiles|Tracks|Bricks|Dashes|Grid|Pairs|Verge|Islands"),
  split("Snow|Drizzle|Leaves|Pollen|Sleet|Mist|Breeze|Flurry|Ash|Rain"),
  range(60, 16),
];
export const { index, read, sample, link, edition, address, perWork, pages } = filmAddress(
  worlds,
  options,
  keys,
  [7, 13, 3, 11, 5, 17, 47, 7, 5, 3, 7, 9, 5, 7, 5, 3, 19],
  [5, 9, 4, 5, 16, 22, 6, 7, 1, 0, 1, 0, 4, 5, 1, 6, 13],
  "/cutaway/",
);
export type Site = ReturnType<typeof edition>;
export const perSite = 20000,
  plans = worlds.length * 240 * perSite;
export function plan(number: number) {
  if (!Number.isInteger(number) || number < 1 || number > plans) throw RangeError("Unknown plan");
  const n = number - 1,
    r = Math.floor(n / (240 * perSite)),
    d = Math.floor(n / perSite) % 240;
  const a = address(sample(r, d));
  a[0] = Math.floor(n / 1000) % 20;
  a[1] = Math.floor(n / 50) % 20;
  a[9] = Math.floor(n / 5) % 10;
  a[15] = n % 5;
  return { r, d, id: index(d, a) };
}
