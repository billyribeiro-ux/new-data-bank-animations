import { fields as original } from "../vista/fields";
import { hash, pad } from "../vista/catalog";
export { hash, pad };
const extra =
  `Glass|A vessel keeps the shape of the breath that filled it. Look for the small difference between the outside wall and the air within.|Bubble|Track a single pocket of air across the wall.|Rim|Find the angle at which the edge becomes a line of light.|Foot|Turn the base towards you to see where the maker released the piece.|Vetro,Blower,Silica House,Frit Room,Canework,Anneal,Crystal Bay,Clear Cast,Cullet,Lampwork|blown glass,hot shops,sand casting,glass pigments,striped glass,slow cooling,cut crystal,clear vessels,reclaimed glass,glass beads
Wind|A flag makes air visible by holding one end still. The difference between the two ends is the story of the gust.|Edge|Trace the moving end to see where the current reverses.|Tension|Hold the root still and see the surface stretch.|Wake|Watch the last ripple travel beyond the fabric.|Trade Wind,Mistral,Leeward,Pinwheel,Gale House,Kite Hill,North Draft,Land Breeze,Vane Club,Zeppelin|sailing winds,valley gusts,wind shadows,toy turbines,storm clouds,paper gliders,jet streams,night air,weather vanes,airships
Dunes|A ridge holds two different gradients. The wind climbs the gentle face and drops its load on the other side.|Crest|Find the highest unbroken line.|Slip face|Turn until the steeper side falls into shade.|Ripple|See how the small ridges repeat the shape of the largest one.|Barchan,Sirocco,Salt Pan,Mirage Room,Sandglass,Erg,Star Dune,Shore Bank,Red Sand,Gypsum|crescent dunes,desert winds,salt flats,heat haze,grains of sand,sand seas,radial ridges,coastal dunes,iron sands,white dunes
Paper folding|One sheet can hold a whole building. Push the two ends together and the quiet creases become a roof.|Mountain|Trace the sharp peaks from one margin to the other.|Valley|Look between the slopes for narrow bands of shadow.|Hinge|Notice how far a small change in angle can move the tip.|Zigfold,Fold Line,Pleat Club,Cross Fold,Accordion,Pinch Point,Single Sheet,Paper Hill,Score Line,Flat Pack|pleated paper,crease maps,folded lamps,diagonal folds,expanding books,hinged corners,origami studies,paper reliefs,scored card,foldable furniture
Optics|A lens gives the same object many different edges. Turn it until a bright outline passes through the centre.|Axis|Find the one line that keeps its direction.|Fringe|Follow the narrow strip of colour on the outer edge.|Focus|Watch a wide patch contract to a point.|Caustic,Loupe,Biconvex,Aperture Club,Prismatic,Split Ray,Focus Room,Polar Cast,Focal Plane,Silver Lens|light patterns,magnifying lenses,positive lenses,aperture blades,dispersed colour,beam splitters,focusing screens,polarised light,image planes,reflecting optics`
    .split("\n")
    .map((line, index) => {
      const [field, brief, a, b, c, d, e, f, names, subjects] = line.split("|");
      return {
        field,
        brief,
        index: index + 35,
        topics: names.split(",").map((name, i) => ({ name, subject: subjects.split(",")[i] })),
        studies: [
          { title: a, body: b },
          { title: c, body: d },
          { title: e, body: f },
        ],
      };
    });
export const fields = [...original, ...extra],
  topics = fields.flatMap((field) => field.topics.map((topic) => ({ field, topic })));
export const families = [
  "Knots",
  "Vessels",
  "Membranes",
  "Blooms",
  "Light paths",
  "Folds",
  "Shells",
  "Landforms",
  "Machines",
];
export const works = `Aureole|A luminous loop folds through its own centre three times.
Lasso|A second orbit pulls a loose coil into a five-pointed knot.
Cinch|A narrow crossing holds the two ends of a figure eight together.
Solstice|A braided ring rises and falls in four long arcs.
Rosette|Five lobes turn around an open centre.
Amphora|A generous shoulder narrows to a fluted neck.
Chalice|A thin stem opens into a shallow cup.
Bellows|An accordion wall gathers at the waist.
Crucible|A soft square grows out of a circular base.
Rippleware|Twisted ribs travel up the body of a pot.
Sail|Opposite corners of a sheet rise against each other.
Canopy|A suspended roof dips under the weight of its centre.
Cascade|A travelling ridge lifts an otherwise quiet plane.
Vortex|Concentric ripples draw the centre of a surface down.
Drape|Fine folds spread along the bottom edge of a curtain.
Dahlia|A crown of tightly packed petals opens as it turns.
Calix|A deep flower cup unfurls in tall, narrow lobes.
Poppy|Four soft petals bend independently around a dark eye.
Thistle|A sharp rim guards a cluster of short spines.
Lotus|An outer ring of petals curls back towards the stem.
Corkscrew|A thick line climbs through three turns of a spring.
Orbitals|A smaller circle tumbles along the edge of a larger one.
Transit|A line traces three oscillations across a hollow sphere.
Ribbon|A flat band makes half a turn and meets its reverse.
Waverider|A long sweep of light doubles back along the vertical axis.
Lantern|Sharp folds alternate with broad planes of light.
Concertina|A flat sheet compresses into a fan of alternating crests.
Chevron|Two diagonal folds meet along a moving ridge.
Pinwheel|Pleats radiate from a small turning hub.
Parasol|Eight curved panels meet at a single high point.
Nautilus|An expanding tube winds into a chambered spiral.
Conch|A rising spiral grows wider as it approaches the lip.
Cowrie|A rounded shell opens along a narrow seam.
Spindle|A pointed shell turns inside a helical ridge.
Scallop|Ribs fan out along the surface of a shallow bowl.
Caldera|A raised rim surrounds a sunken basin.
Glacier|Two uneven walls mark the course of a slow river of ice.
Delta|Sinuous channels branch across a sloping plain.
Mesa|A flat summit drops to a steep eroded edge.
Monsoon|Small impacts cross the rings left by earlier drops.
Flywheel|A toothed rim circles a recessed hub.
Turbine|Twelve blades twist away from a central shaft.
Auger|A broad helical plate screws through space.
Bearing|A chain of rounded segments runs around a continuous track.
Rotor|Three broad vanes flex as they sweep across the light.`
  .split("\n")
  .map((line, i) => {
    const [name, story] = line.split("|");
    return { name, story, family: families[Math.floor(i / 5)] };
  });
export const palettes = [
  ["Amber", "#151311", "#ffc05d", "#ee5036", "#fff9de"],
  ["Cobalt", "#090f22", "#5376ff", "#35caee", "#e1fbff"],
  ["Blush", "#2a101e", "#ff518b", "#ffae86", "#fff7df"],
  ["Iris", "#180f27", "#9880ff", "#fa66cf", "#f8eaff"],
  ["Mint", "#062523", "#2ee8aa", "#39bdf5", "#edffde"],
  ["Graphite", "#121519", "#8999a8", "#c3cdd5", "#ffffff"],
  ["Pearl", "#efece3", "#6445af", "#c34163", "#281b54"],
  ["Lime", "#16190e", "#c4fc49", "#2bd399", "#fffeca"],
  ["Copper", "#201314", "#fa8743", "#ac3e54", "#ffe3ac"],
  ["Ink", "#dce6ef", "#2544d6", "#288383", "#122053"],
].map(([name, bg, a, b, light], i) => ({
  name,
  bg,
  a,
  b,
  light,
  ink: i === 6 || i === 9 ? "#15151c" : "#fffaf0",
}));
export const lenses = [
  "Glide",
  "Tumble",
  "Drift",
  "Rise",
  "Roll",
  "Crane",
  "Track",
  "Swing",
  "Hover",
  "Dive",
];
export const finishes = ["Satin", "Wire", "Dust", "Bands", "Glass"];
export const modes = ["Atelier", "Journal", "Exhibit", "Screen", "Lab"];
export const roles = [
  "Opening",
  "Commission",
  "Synopsis",
  "Contact sheet",
  "Field study I",
  "Field study II",
  "Field study III",
  "Silhouette",
  "Pigments",
  "Camera",
  "Finish",
  "Sculpt",
  "Motion",
  "Director’s notes",
  "Export",
  "Credits",
];
export const block = 2500,
  perWork = block * topics.length,
  total = perWork * works.length;
export function pack(
  work: number,
  topic: number,
  palette: number,
  lens: number,
  finish: number,
  mode: number,
) {
  return ((((work * topics.length + topic) * 10 + palette) * 10 + lens) * 5 + finish) * 5 + mode;
}
// Spread the extra motion slots over the edition space without a large table.
// 45 million editions averaging 46.5 chapters, plus the remainder to reach 9× the prior chapter inventory.
export function lengthOf(id: number) {
  const rank = (id * 15731 + 9031) % total;
  return 42 + (rank % 10) + Number(rank < 10594224);
}
export function edition(id: number) {
  if (!Number.isInteger(id) || id < 0 || id >= total) throw RangeError("Invalid Forma ID");
  const work = Math.floor(id / perWork),
    topic = Math.floor(id / block) % topics.length,
    palette = Math.floor(id / 250) % 10,
    lens = Math.floor(id / 25) % 10,
    finish = Math.floor(id / 5) % 5,
    mode = id % 5;
  const subject = topics[topic];
  return {
    id,
    work,
    topic,
    palette,
    lens,
    finish,
    mode,
    length: lengthOf(id),
    seed: hash(id + 884),
    subject,
    name:
      works[work].name +
      " / " +
      subject.topic.name +
      " — " +
      [palettes[palette].name, lenses[lens], finishes[finish], modes[mode]].join(" "),
  };
}
export type Form = ReturnType<typeof edition>;
export const featured = works.map((_, i) =>
  edition(
    pack(
      i,
      (i * 73) % topics.length,
      (i * 7) % 10,
      (i * 3) % 10,
      (i + Math.floor(i / 5)) % 5,
      Math.floor(i / 2) % 5,
    ),
  ),
);
export function program(id: number) {
  const lead = Math.floor(id / perWork),
    count = lengthOf(id) - roles.length;
  const motion = Array.from({ length: 45 }, (_, k) => k);
  motion[lead] = 0;
  motion[0] = lead;
  let seed = hash(id + 45);
  for (let i = 44; i > 1; i--) {
    seed = hash(seed + 83);
    const ix = (seed % i) + 1;
    [motion[i], motion[ix]] = [motion[ix], motion[i]];
  }
  const inserts = [
    [46, 47, 49, 56, 50, 55, 51, 53, 54, 48, 52, 57],
    [47, 46, 49, 50, 51, 52, 48, 53, 55, 54, 56, 57],
    [48, 46, 47, 53, 49, 54, 50, 55, 51, 56, 57, 52],
    [46, 52, 54, 47, 49, 50, 57, 51, 56, 55, 53, 48],
    [47, 56, 46, 55, 54, 49, 50, 51, 53, 48, 57, 52],
  ][id % 5];
  const result = [45, motion[0]];
  let next = 1;
  for (let i = 0; i < inserts.length; i++) {
    result.push(inserts[i]);
    while (next < Math.floor(((i + 1) * count) / inserts.length)) result.push(motion[next++]);
  }
  result.push(58, 59, 60);
  return result;
}
export function title(s: Form, k: number) {
  return k < 45
    ? works[k].name
    : k >= 49 && k <= 51
      ? s.subject.field.studies[k - 49].title
      : roles[k - 45];
}
export function url(id: number, part = 0, solo = false) {
  return solo ? "#s" + (id * 64 + part) : "#f" + id + (part ? "-" + part : "");
}
export function decode(path: string) {
  const solo = path[1] === "s";
  if (solo) {
    const token = Number(path.slice(2));
    if (!Number.isInteger(token) || token < 0 || token >= total * 64 || path !== "#s" + token)
      return;
    const id = Math.floor(token / 64),
      i = token % 64;
    if (i < lengthOf(id)) return { id, i, solo: true };
    return;
  }
  const m = /^#f(0|[1-9]\d*)(?:-([1-9]\d*))?$/.exec(path);
  if (!m) return;
  const id = Number(m[1]),
    i = Number(m[2] || 0);
  if (id < total && i < lengthOf(id)) return { id, i, solo: false };
}
