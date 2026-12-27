import { filmAddress } from "../filmAddress";
import { two, inks, product } from "../playbill/catalog";
export { two, inks, product };
const split = (s: string) => s.split("|");
const studies = [
  [
    "Fells",
    "Alpine crossings",
    "First light falls across the far wall of the valley. Follow the ridge until the last snowfield disappears.",
    "Pass|Arete|Snowline",
    "A saddle opens between summits.|The ridge narrows to a blade.|Blue ice marks the shaded face.",
    "Col|Crag|Ridge|Cairn|Peak|Scree",
  ],
  [
    "Skerry",
    "Island passages",
    "A chain of black islands divides the strait. Cross at slack water and look back for the glint between headlands.",
    "Sound|Reef|Channel",
    "A long swell travels through the sound.|A thin stripe of foam betrays the reef.|The islands part around a thread of light.",
    "Cape|Isle|Sound|Point|Bay|Rock",
  ],
  [
    "Erg",
    "Desert migration",
    "Watch a dune move one grain at a time. Under the low sun, a slip face becomes a sharp line of shadow.",
    "Caravan|Windward|Slip face",
    "Old tracks fade across the salt flat.|Wind lifts grains from the crest.|Sand cascades into the shade.",
    "Dune|Flat|Wadi|Well|Salt|Arch",
  ],
  [
    "Taiga",
    "Boreal trails",
    "An island of spruce emerges from the fog. The nearest needles slide past while the far forest barely moves.",
    "Clearing|Canopy|Tree line",
    "A clearing catches a pocket of sun.|Needles gather into a single dark mass.|The trees thin to dots on the high slope.",
    "Grove|Pine|Glen|Fern|Larch|Path",
  ],
  [
    "Cinderfall",
    "Volcanic ranges",
    "An orange seam breaks through the high rim. Follow a shower of sparks down the flank and into the ash plain.",
    "Crater|Fissure|Embers",
    "An old cone cuts the skyline.|A wandering line reveals molten rock.|Heat lifts the last sparks into the plume.",
    "Cone|Rim|Vent|Flow|Ash|Lava",
  ],
  [
    "Boreal",
    "Northern lights",
    "Across the pack ice a green curtain begins to ripple. Follow the fold from the horizon to the stars.",
    "Oval|Curtain|Pack ice",
    "The first arc stretches along the horizon.|The green bands fold over each other.|A thin reflection cuts across the ice.",
    "Floe|Inlet|Shelf|Cape|Sound|Ice",
  ],
];
const locations = split(
  "Amber|Still|Raven|North|Elder|Twin|Hidden|Red|Pale|Lone|Dark|Oak|Long|White|Wolf|Deep|Sun|Stone|Soft|Blue|Echo|Grey|High|Last",
);
const ends = split("Reach|Run|Pass|Light|Way|Bend|Line|Veil|Lake|Rise");
export const worlds = studies.map(([name, subject, intro, parts, hints, types], r) => {
  const groups = split(types).flatMap((x) => ["I", "II", "III", "IV"].map((y) => x + " " + y));
  const works = groups.flatMap((family, k) =>
    ends.map((_, v) => {
      const title = locations[(k + r * 5) % 24] + " " + ends[(v + 3 * r) % 10];
      return { title, slug: title.toLowerCase().replace(" ", "-"), family, k, v };
    }),
  );
  const labels = split(
    "Prelude|Collection|Series|Section A|Section B|Section C|Palette|Summit|Sky|Texture|Strata|Azimuth|Wind|Hour|Lens|Sun|Slope|Depth|Drift|Haze|Clouds|Spindrift|Edge|Glow|Flight|Weather|Beacon|Orbit|Tempo|Scale|Bearing|Snapshot|Opening|Midpoint|Finale|Triptych|Credit|Shot list|Motion lab|Next trail|Next collection|Directory",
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
  "Palette|Summit|Sky|Texture|Strata|Azimuth|Wind|Hour|Lens|Sun|Slope|Depth|Drift|Haze|Clouds|Spindrift|Edge|Glow|Flight|Weather|Beacon|Orbit|Score",
);
export const keys = split(
  "ink|peak|sky|texture|strata|azimuth|wind|hour|lens|sun|slope|depth|drift|haze|clouds|spray|edge|glow|flight|weather|beacon|orbit|score",
);
export const options = [
  inks.map((x) => x.name),
  ...[20, 20, 20, 32, 54, 108, 18, 12, 10, 12, 10, 12, 10, 12, 10, 12, 10, 12, 10, 12, 10, 60].map(
    (n, i) => Array.from({ length: n }, (_, j) => titles[i + 1] + " " + two(j + 1)),
  ),
];
export const { index, read, sample, link, edition, address, perWork, pages } = filmAddress(
  worlds,
  options,
  keys,
  [7, 13, 3, 11, 5, 17, 47, 7, 5, 3, 7, 9, 5, 7, 5, 3, 7, 9, 5, 7, 7, 3, 19],
  [5, 9, 4, 5, 16, 22, 6, 7, 1, 0, 1, 0, 4, 5, 1, 6, 2, 3, 4, 7, 3, 2, 13],
  "/wildlight/",
);
export type Site = ReturnType<typeof edition>;
export const fields = [0, 1, 9, 15, 16, 17, 18, 19, 20, 21];
export const radices = [20, 20, 10, 5, 12, 10, 12, 10, 12, 10];
export const perSite = radices.reduce((s, x) => s * x, 1),
  plans = perSite * 1440;
function resolve(number: number, per: number, indices: number[], widths: number[]) {
  if (!Number.isSafeInteger(number) || number < 1 || number > 1440 * per)
    throw RangeError("Unknown expedition");
  let n = number - 1;
  const path = Math.floor(n / per),
    r = Math.floor(path / 240),
    d = path % 240;
  const a = address(sample(r, d));
  for (let i = indices.length - 1; i >= 0; i--) {
    a[indices[i]] = n % widths[i];
    n = Math.floor(n / widths[i]);
  }
  return { r, d, id: index(d, a) };
}
export const plan = (n: number) => resolve(n, perSite, fields, radices);
export function pieceNumber(r: number, id: bigint) {
  const a = address(id);
  return fields.reduce((n, j, i) => n * radices[i] + a[j], r * 240 + Number(id / perWork)) + 1;
}

export const perBook = 400,
  folios = 1440 * perBook;
export const folio = (n: number) => resolve(n, perBook, [0, 1], [20, 20]);
export const trackFields = [0, 1, 2, 3, 7],
  trackSizes = [20, 20, 16, 16, 18];
export const perPath = trackSizes.reduce((s, n) => s * n, 1),
  trails = 1440 * perPath;
export const trail = (n: number) => resolve(n, perPath, trackFields, trackSizes);
