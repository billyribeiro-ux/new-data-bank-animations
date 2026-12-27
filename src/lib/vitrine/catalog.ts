import { filmAddress } from "../filmAddress";
import { two, inks, product } from "../playbill/catalog";
export { two, inks, product };
const split = (s: string) => s.split("|");
const studies = [
  [
    "Brio",
    "Precision cut stones",
    "A floating crystal turns under a long strip of light. Count the facets as the crown passes through its own shadow.",
    "Crown|Girdle|Pavilion",
    "The table captures the first glint.|Two stepped rings meet at a fine edge.|A pointed base gathers the colour into a pool.",
    "Round|Cushion|Rose|Oval|Pear|Shield",
  ],
  [
    "Halo",
    "Sculpted rings",
    "A ribbon of metal curves back on itself. Follow the polished edge as it passes under the band.",
    "Shank|Shoulder|Bevel",
    "The underside picks up the dark side of the studio.|The profile swells as the band turns.|Fine reflections trace the polished rim.",
    "Dome|Reed|Orbit|Signet|Band|Wave",
  ],
  [
    "Strand",
    "Baroque pearls",
    "A strand hangs in a loose spiral. Beads emerge from behind their neighbours as the strand unwinds.",
    "Nacre|Thread|Clasp",
    "A point of light rolls across each pearl.|The thread rises between the beads.|A larger pearl marks the join.",
    "Single|Double|Rope|Cascade|Choker|Collar",
  ],
  [
    "Dial",
    "Mechanical pendants",
    "Small metal vanes orbit a bright core. Look through the gaps between the two layers.",
    "Rotor|Index|Hub",
    "Each blade tapers towards the centre.|The outer tips form a moving scale.|A domed cap holds the assembly together.",
    "Radial|Rotor|Sun|Pinion|Orbit|Solar",
  ],
  [
    "Plume",
    "Pleated fans",
    "A series of folded blades opens into a fan. Thin planes of colour alternate with deep shadow.",
    "Ribs|Leaves|Pivot",
    "The radiating supports meet at a pin.|Each folded leaf catches the light at a different angle.|The pin anchors the changing spread.",
    "Wing|Shell|Veil|Palm|Lace|Reed",
  ],
  [
    "Fold",
    "Twisted metal ribbons",
    "A continuous strip twists in space. Follow one edge until it becomes the other.",
    "Spine|Twist|Seam",
    "An invisible curve holds the ribbon aloft.|The polished face rolls into shadow.|A half turn closes the strip.",
    "Helix|Loop|Knot|Cuff|Twirl|Scroll",
  ],
];
const locations = split(
  "Opal|Jade|Sand|Blue|Pink|Pure|Wild|Moon|Pearl|Rose|Dark|Gold|Snow|Grey|Amber|Sea|Silk|Dawn|Soft|Pale|Plum|Sun|Ice|Mauve",
);
const ends = split("Mist|Glow|Spire|Light|Arc|Tide|Bloom|Drop|Facet|Veil");
export const worlds = studies.map(([name, subject, intro, parts, hints, types], r) => {
  const groups = split(types).flatMap((x) => ["I", "II", "III", "IV"].map((y) => x + " " + y));
  const works = groups.flatMap((family, k) =>
    ends.map((_, v) => {
      const title = locations[(k + r * 5) % 24] + " " + ends[(v + 3 * r) % 10];
      return { title, slug: title.toLowerCase().replace(" ", "-"), family, k, v };
    }),
  );
  const labels = split(
    "Prelude|Collection|Series|Section A|Section B|Section C|Colour|Profile|Studio|Grain|Detail|Key light|Spin|Start|Lens|Metal|Incline|Shade|Camera|Gloss|Backdrop|Dust|Cut|Polish|Mount|Beam|Tempo|Scale|Bearing|Snapshot|Opening|Midpoint|Finale|Triptych|Credit|Shot list|Motion lab|Next piece|Next collection|Directory",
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
  "Colour|Profile|Studio|Grain|Detail|Key light|Spin|Start|Lens|Metal|Incline|Shade|Camera|Gloss|Backdrop|Dust|Cut|Polish|Mount|Beam|Score",
);
export const keys = split(
  "ink|profile|studio|grain|detail|key|spin|start|lens|metal|incline|shade|camera|gloss|backdrop|dust|cut|polish|mount|beam|score",
);
const range = (n: number, i: number) =>
  Array.from({ length: n }, (_, j) => titles[i] + " " + two(j + 1));
export const options = [
  inks.map((c) => c.name),
  ...[20, 20, 20, 32, 54, 108, 18, 12].map((n, i) => range(n, i + 1)),
  split("Brass|Silver|Gold|Copper|Steel|Pewter|Rose|Zinc|Bronze|Tin"),
  range(12, 10),
  range(10, 11),
  split("Glide|Dive|Lift|Hover|Turn|Orbit|Crane|Track|Shift|Push|Drift|Flyby"),
  range(10, 13),
  range(12, 14),
  range(10, 15),
  range(12, 16),
  range(10, 17),
  split("Hoop|Ripple|Crescent|Echo|Nested|Twin|Orbit|Ribbon|Loop|Halo|Lunar|Crown"),
  split("Skylight|Fan|Blade|Spot|Wash|Arch|Slot|Cone|Flare|Window"),
  range(60, 20),
];
export const { index, read, sample, link, edition, address, perWork, pages } = filmAddress(
  worlds,
  options,
  keys,
  [7, 13, 3, 11, 5, 17, 47, 7, 5, 3, 7, 9, 5, 7, 5, 3, 7, 9, 5, 7, 19],
  [5, 9, 4, 5, 16, 22, 6, 7, 1, 0, 1, 0, 4, 5, 1, 6, 2, 3, 4, 7, 13],
  "/vitrine/",
);
export type Site = ReturnType<typeof edition>;
export const fields = [0, 1, 9, 15, 16, 17, 18, 19];
export const radices = [20, 20, 10, 5, 12, 10, 12, 10];
export const perSite = radices.reduce((v, n) => v * n, 1),
  plans = worlds.length * 240 * perSite;
function resolve(number: number, per: number, indices: number[], widths: number[]) {
  if (!Number.isSafeInteger(number) || number < 1 || number > 1440 * per)
    throw RangeError("Unknown piece");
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
// The packed editions vary palette, proportions, metal and cut.
export const perBook = 16200,
  folios = 1440 * perBook;
export const folio = (n: number) => resolve(n, perBook, [0, 1, 9, 16], [20, 15, 9, 6]);
