import { filmAddress } from "../filmAddress";
import { two, inks, product } from "../playbill/catalog";
export { two, inks, product };
const split = (s: string) => s.split("|");
const studies = [
  [
    "Apex",
    "Open-wheel racing",
    "Brake at the striped kerb and wait for the exit. The nose of the car turns in before the rear tyres find the line.",
    "Kerb|Downforce|Hairpin",
    "The alternating blocks mark the inside edge.|A broad wing sits just behind the rear tyres.|Follow the front wheels through the tightest bend.",
    "Carbon|Turbo|Sprint|Club|Touring|Formula",
  ],
  [
    "Spray",
    "Offshore racing",
    "Two floats cut through a ribbon of deep water. A fan of foam streams out of each wake as the hull crosses the gate.",
    "Buoys|Hull|Bow wave",
    "Bright markers guard the channel.|The narrow cabin bridges the two floats.|Watch the spray peel away on the outside of the turn.",
    "Delta|Reef|Bay|Sound|Ocean|Strait",
  ],
  [
    "Vector",
    "Aerobatic flight",
    "The lead jet draws a long arc across the airfield. Two wing tips carve thin parallel lines through the vapour.",
    "Airspace|Wing tips|Contrails",
    "Look down through the marked flight corridor.|Swept wings open out behind the canopy.|Twin vapour lines meet the curve of the flight path.",
    "Arrow|Glide|Strato|Wing|Mach|Squadron",
  ],
  [
    "Bolt",
    "Express rail",
    "A long train threads the illuminated spine of a new line. Each coach follows the curve set by the powered cab.",
    "Sleepers|Couplings|Headlights",
    "The ties cross both rails at right angles.|Find the flex between consecutive coaches.|A pair of lights picks out the next stretch of line.",
    "Local|Main|Coast|Metro|Valley|Summit",
  ],
  [
    "Frost",
    "Ice racing",
    "The sled falls into a banked ice chute. A thin wash of powder trails behind the runners through the turn.",
    "Ice wall|Runners|Crew",
    "Tall banks keep the sled inside the chute.|Parallel steel blades leave narrow tracks.|Helmets line up inside the fairing.",
    "Alpine|Nordic|Glacier|Tundra|Polar|Ridge",
  ],
  [
    "Burn",
    "Orbital sprint",
    "The shuttle banks into an orbital gate. The attitude jets pulse and a long plume stretches back into the dark.",
    "Orbit|Fins|Ignition",
    "A dashed arc traces the target orbit.|Small delta fins frame the engine bells.|Two bright exhaust cores grow into a single plume.",
    "Ion|Comet|Solar|Lunar|Orbit|Nova",
  ],
];
const locations = split(
  "Zero|Red|Iron|Night|Sonic|Ultra|White|Cold|Black|High|Blue|Twin|Deep|Polar|Final|Wild|Outer|Dark|Hot|Gold|Neon|Silver|Silent|Hyper",
);
const ends = split("Rush|Shift|Arc|Line|Pulse|Peak|Run|Dash|Loop|Drive");
export const worlds = studies.map(([name, subject, intro, parts, hints, types], r) => {
  const groups = split(types).flatMap((x) => ["I", "II", "III", "IV"].map((y) => x + " " + y));
  const works = groups.flatMap((family, k) =>
    ends.map((_, v) => {
      const title = locations[(k + r * 5) % 24] + " " + ends[(v + 3 * r) % 10];
      return { title, slug: title.toLowerCase().replace(" ", "-"), family, k, v };
    }),
  );
  const labels = split(
    "Launch|Discipline|Chassis|Section A|Section B|Section C|Livery|Width|Surface|Grain|Detail|Beacon|Velocity|Start|Lens|Stripe|Bank|Shade|Camera|Finish|Gate|Weather|Course|Trail|Tempo|Scale|Bearing|Snapshot|Takeoff|Midpoint|Finish line|Triptych|Credit|Telemetry|Motion lab|Next race|Next series|Directory",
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
  "Livery|Width|Surface|Grain|Detail|Beacon|Velocity|Start|Lens|Stripe|Bank|Shade|Camera|Finish|Gate|Weather|Course|Trail|Score",
);
export const keys = split(
  "ink|width|surface|grain|detail|beacon|velocity|start|lens|stripe|bank|shade|camera|finish|gate|weather|course|trail|score",
);
const range = (n: number, i: number) =>
  Array.from({ length: n }, (_, j) => titles[i] + " " + two(j + 1));
export const options = [
  inks.map((c) => c.name),
  ...[20, 20, 20, 32, 54, 108, 18, 12].map((n, i) => range(n, i + 1)),
  split("Acid|Blaze|Bone|Coral|Cobalt|Aqua|Lilac|Cherry|Lime|Ice"),
  range(12, 10),
  range(10, 11),
  split("Glide|Dive|Lift|Hover|Turn|Orbit|Crane|Track|Shift|Push|Drift|Flyby"),
  range(10, 13),
  split("Pylon|Dots|Flags|Bars|Tiles|Arrows|Crosses|Dashes|Grid|Pairs|Verge|Islands"),
  split("Snow|Drizzle|Leaves|Pollen|Sleet|Mist|Breeze|Flurry|Ash|Rain"),
  split("Chicane|Swoop|Crest|Switch|Corkscrew|Double|Slalom|Sweeper|Valley|Saddle|Hook|Zigzag"),
  split("Plasma|Strobe|Arc|Split|Comb|Rocket|Shadow|Flash|Ribbon|Laser"),
  range(60, 18),
];
export const { index, read, sample, link, edition, address, perWork, pages } = filmAddress(
  worlds,
  options,
  keys,
  [7, 13, 3, 11, 5, 17, 47, 7, 5, 3, 7, 9, 5, 7, 5, 3, 7, 9, 19],
  [5, 9, 4, 5, 16, 22, 6, 7, 1, 0, 1, 0, 4, 5, 1, 6, 2, 3, 13],
  "/overdrive/",
);
export type Site = ReturnType<typeof edition>;
// Interleave all 120 course and trail pairs within each numbered run group.
export const perSite = 2400000,
  plans = worlds.length * 240 * perSite;
export function plan(number: number) {
  if (!Number.isInteger(number) || number < 1 || number > plans) throw RangeError("Unknown run");
  const n = number - 1,
    r = Math.floor(n / (240 * perSite)),
    d = Math.floor(n / perSite) % 240;
  const a = address(sample(r, d));
  const group = Math.floor(n / 120);
  a[0] = Math.floor(group / 1000) % 20;
  a[1] = Math.floor(group / 50) % 20;
  a[9] = Math.floor(group / 5) % 10;
  a[15] = group % 5;
  a[16] = Math.floor(n / 10) % 12;
  a[17] = n % 10;
  return { r, d, id: index(d, a) };
}
export function runNumber(r: number, id: bigint) {
  const a = address(id);
  return (
    ((((((r * 240 + Number(id / perWork)) * 20 + a[0]) * 20 + a[1]) * 10 + a[9]) * 5 + a[15]) * 12 +
      a[16]) *
      10 +
    a[17] +
    1
  );
}
