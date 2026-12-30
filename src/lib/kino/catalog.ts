import { topics as prior } from "../forma/catalog";
import { hash } from "../vista/catalog";
export { hash };
export const pad = (v: number) => String(v).padStart(3, "0");
const commissions = `Aeronautics|Trace the history of flight using the shadows the machines leave behind.|Altimeter,Windward Bell,Sky Clerk,Copper Wing,Cloud Tender,Day Rudder,Parachute Club,Lift Union,Silk Rudder,Airmail Works|survey flights,updrafts,early airmail,propellers,weather research,glider pilots,parachutes,aviation design,balloon races,post routes
Folk theatre|Treat the horizon as a stage. Give the smallest object the most important entrance.|Paper Mask,The Rag Moon,Fox Theatre,Parade Room,Wooden King,Lantern Row,Roving Tent,Saffron Door,Marionette Lane,Curtain Boat|mask makers,shadow plays,village theatre,street parades,wooden puppets,lantern festivals,touring players,backstage rituals,string puppets,river theatre
Wayfinding|Make a journey legible to someone who has never seen a map.|Sign Painter,North Arrow,Cairn Office,Street Atlas,White Blaze,Guide Rail,Trail Marker,Meridian Type,Blue Mile,Platform Ten|painted signs,compass roses,stone markers,street names,forest trails,rail maps,hiking guides,type on maps,mile markers,station signs
Conservation|Let an absence carry the first scene. Gradually return the missing colour.|Restoration Bay,Reed Nursery,Little Marsh,Clear Passage,Song Census,Hedge Line,Kelp Keepers,Blue Canopy,Lichen Room,Sand Nursery|restored shorelines,reed beds,wetlands,wildlife crossings,bird counts,hedgerows,kelp forests,tree cover,lichen surveys,dune grasses
Clockmaking|Show time passing without numbers. Try one slow arc against a rapid pulse.|Minute Train,Pendulum House,Brass Heart,Tiny Escapement,Sundial Yard,Quartz Bench,Second Spring,Face Workshop,Hand Setter,Time Cabinet|clock gears,pendulums,brass clocks,escapements,sundials,quartz clocks,mainsprings,dial painting,clock hands,clock cases
Night transit|Follow a city after the last commuters have gone home. Keep one window lit.|Owl Route,After Tram,Midnight Fare,Third Shift,Neon Ferry,Sleeper Nine,Late Bus,Moon Ticket,All Night Cab,Dawn Platform|night buses,streetcars,taxi rides,night workers,harbour crossings,sleeper trains,bus terminals,ticket offices,taxi drivers,first departures
Textile print|Find a pattern in the landscape and carry it across the fold of a page.|Selvedge Ink,Block Garden,Repeat Cloth,Indigo Rail,Paisley Works,Dye Basin,Pattern Loom,Border Print,Silk Proof,Twill Yard|printed cotton,block printing,repeat patterns,indigo cloth,paisley,dye works,loom patterns,printed borders,silk printing,twill
Stage lighting|Suggest the size of a room by what the light reaches and where it stops.|Single Spot,Gel Cabinet,Footlight Row,Balcony Lamp,Follow Beam,Lens Rack,Gobo Room,Cue Seven,House Lights,Frost Frame|spotlights,colour filters,footlights,balcony seats,follow spots,stage lenses,light patterns,lighting cues,theatre lights,diffusion
Book arts|Start with a blank margin and let the images find their own page breaks.|Spine Press,Gold Leaf Bindery,Folio Bench,Deckle Works,Marble Paper,Book Stitch,Type Case,Colophon Room,Blind Stamp,Endpaper Studio|book spines,gilding,folios,paper edges,marbling,book sewing,letterpress,colophons,embossing,endpapers
Expeditions|Leave the glorious arrival out of the picture. Stay with the work of getting there.|Rope Ledger,Camp Signal,Transit Log,Base Tent,Hut Keeper,Frost Route,Cliff Notes Club,Traverse Crew,Range Book,Ridge Letter|climbing ropes,field signals,surveying,base camps,mountain huts,glacier routes,cliff trails,traverses,field notebooks,mountain letters`;
export const topics = [
  ...prior.map(({ topic, field }) => ({ ...topic, field: field.field, brief: field.brief })),
  ...commissions.split("\n").flatMap((row) => {
    const [field, brief, names, subjects] = row.split("|");
    return names
      .split(",")
      .map((name, i) => ({ field, brief, name, subject: subjects.split(",")[i] }));
  }),
];
export const fields = [...new Set(topics.map((t) => t.field))];
const data = `The Divide|Leave a sliver of sky between the last ridge and the first hull.|Redshift,High Water,Thermal,The Watch,Flyway,Sunline,Solarium,Poppy Field,Drifter,Gate of Fire
Open Sea|Hold the horizon steady while everything that floats rises and falls.|Skysail,Windfall,Sea Glass,Landmark,Terns,Coastliner,Tidal Clock,Sea Holly,Moon Ray,Breakwater
Metroplex|Let the last train mark a line through a city of verticals.|Rush Hour,Night Port,Helium,Signal Hill,Roofbirds,Midtown,Daylight Dial,Sidewalk,Overpass,City Limits
Boreal|Cut between the needles of the near trees and the mist behind them.|Canopy Run,Lake House,Upstream,Fire Lookout,Pinewing,Timber Run,North Star,Wood Lily,Deep Green,Forest Door
Salt Flats|Give the heat half the frame. Make the distance shimmer.|Dry Air,Sandship,Dust Devil,Salt Tower,Long Shadow,Mirage,Noonday,Desert Rose,Heatwave,Caravan
Outer Orbit|Let an eclipse take longer than a breath. Leave the stars in motion.|Apogee,Starboard,Satellite,Antenna,Transit,Light Year,Perihelion,Nova Bloom,Solar Wind,Stargate
Rain Garden|Follow a raindrop past the eaves and into the reflected light.|Slow Rain,Afterstorm,Gathering,High Lantern,Paper Wing,Last Stop,Water Clock,June Shower,Still Pool,Threshold
Ice Sound|Look for the blue seam where the glacier meets the sea.|Polar Mail,Sounding,Cold Front,Whiteout,Snow Petrel,Icebound,Axial Tilt,Winter Bud,Below Zero,Frozen Arch
The Atrium|Keep the columns close to the lens. Let their shadows cross the subject.|Air Hall,Ship Room,Rotunda,Bell Tower,Free Flight,Grand Central,Pendulum,Orchid House,Glass Roof,Cloister
Deep Blue|Let a shaft of light reach down through the dark before the subject appears.|Nautilus,Shipwreck,Air Pocket,Beacon,Sea Angel,Undercurrent,Astrolabe,Anemone,Pelagic,Blue Hole
Ink Country|Paint the nearest reeds in a single stroke and let the rest dissolve.|Silkwind,Rice Barge,Paper Moon,Quiet Tower,Crane Dance,Valley Rail,Ink Circle,Wild Plum,Soft Landing,Stone Way
The Caldera|Find the first bright ember and follow it against the wind.|Firebrand,Black Sand,Cinder,Flare,Ash Wing,Iron Road,Corona,Fire Lily,Molten,Obsidian
Cloud Theatre|Keep the frame light enough for the shadows of clouds to be visible.|Airmail,Cloudwake,Daydream,Sun Spire,Feather,Silver Rail,Sundial,Cloudberry,Updraft,Heavenly
Circuit City|Break the skyline into a rhythm of light and dark. Leave one lamp blinking.|Circuit,Slipstream,Aerostat,Pulse Tower,Chrome Bird,Maglev,Oscillator,Filament,Neon Tide,Arcade
The Afterglow|Take a final look back as the sun slips behind the curtains of light.|Twilight,Late Ferry,Evening Star,Night Watch,Homeward,Nightfall,Blue Hour,Evening Primrose,Velvet,Dusk Passage`;
export const worlds = data.split("\n").map((r) => {
  const [name, note, titles] = r.split("|");
  return { name, note, titles: titles.split(",") };
});
export const gestures = [
  "A rig of taut cables carries a cabin through the air.",
  "A late gust fills the canvas above a dark keel.",
  "Hot air lifts the basket clear of the horizon.",
  "A rotating beam grazes the distant landscape.",
  "Long wings fold at the wrist on the return stroke.",
  "Light slips past the windows of an express.",
  "The planets keep time on tilted brass orbits.",
  "The petals follow the breeze a beat behind the stem.",
  "A wave runs from the tips of the fins to the tail.",
  "An inner ring turns against the stone.",
];
export const works = worlds.flatMap((w, j) =>
  w.titles.map((name, i) => ({ name, world: j, motif: i, line: gestures[i] })),
);
export const colors = `Ember ff4924 ffb063 fff0b0 280f22
Lagoon 087e87 9ddab5 fff4ae 051d34
Verdant 1a5a4c d2d67d fff1cb 0d2328
Mineral 233c78 77bad8 f7e9cf 10182e
Lantern a22750 ff9266 ffe697 290f2c
Porcelain 647b8d e6dbbf fffde5 19283b
Dusk 472875 d56685 ffd095 150f2b
Ochre d16323 ffc250 fff1ca 361a1a
Ultraviolet 412bba b884ff 9dfffa 100d32
Mist 809395 ecd7c3 fffbd8 202932
Rose c54176 f7b597 fff6d0 331032`
  .split("\n")
  .map((r) => {
    const [name, a, b, c, d] = r.split(" ");
    return { name, sky: "#" + a, haze: "#" + b, sun: "#" + c, ink: "#" + d };
  });
export const cameras = [
  "Dolly",
  "Sweep",
  "Dive",
  "Crane",
  "Track",
  "Glide",
  "Orbit",
  "Handheld",
  "Rise",
  "Push",
];
export const cuts = [
  "Iris",
  "Curtain",
  "Fan",
  "Prism",
  "Wings",
  "Scope",
  "Tide",
  "Blinds",
  "Gate",
  "Splice",
];
export const formats = ["Cinema", "Print", "Column", "Panorama", "Ledger", "Poster"];
export const roles = [
  "Premiere",
  "Commission",
  "Synopsis",
  "Location scout",
  "Contact sheet",
  "Letterpress",
  "Pigments",
  "Viewfinder",
  "Transitions",
  "Drawing desk",
  "Projection",
  "Journal",
  "Downloads",
  "Colophon",
  "End credits",
];
export const weather = [
  "Sparks",
  "Shower",
  "Snow",
  "Streaks",
  "Leaves",
  "Shooting stars",
  "Fireflies",
  "Haar",
  "Dust",
  "Petals",
];
export const size = 180,
  perTopic = colors.length * cameras.length * weather.length * cuts.length * formats.length,
  perWork = topics.length * perTopic,
  total = perWork * works.length;
export function pack(
  work: number,
  topic: number,
  color: number,
  camera: number,
  air: number,
  cut: number,
  format: number,
) {
  return (
    (((((work * topics.length + topic) * colors.length + color) * cameras.length + camera) *
      weather.length +
      air) *
      cuts.length +
      cut) *
      formats.length +
    format
  );
}
export function edition(id: number) {
  if (!Number.isSafeInteger(id) || id < 0 || id >= total) throw RangeError("Invalid Kino ID");
  const work = Math.floor(id / perWork),
    topic = Math.floor(id / perTopic) % topics.length,
    color = Math.floor(id / 6000) % 11,
    camera = Math.floor(id / 600) % 10,
    air = Math.floor(id / 60) % 10,
    cut = Math.floor(id / 6) % 10,
    format = id % 6,
    client = topics[topic];
  return {
    id,
    work,
    topic,
    color,
    camera,
    air,
    cut,
    format,
    client,
    name: [
      works[work].name,
      client.name,
      colors[color].name,
      cameras[camera],
      weather[air],
      cuts[cut],
      formats[format],
    ].join(" · "),
  };
}
export type Site = ReturnType<typeof edition>;
export const featured = works.map((_, i) =>
  edition(
    pack(
      i,
      i === 0 ? 400 : (i * 137) % topics.length,
      (i * 7) % 11,
      (i * 3) % 10,
      (i + Math.floor(i / 10)) % 10,
      (i * 7) % 10,
      (i + Math.floor(i / 6)) % 6,
    ),
  ),
);
export function program(id: number) {
  const s = edition(id),
    first = Math.floor(s.work / 10);
  const pending = worlds.map((_, i) => i).filter((i) => i !== first);
  const order = [first];
  let rank = id % perWork;
  // Mixed radix digits select one permutation of the remaining fourteen acts.
  while (pending.length) {
    const at = rank % pending.length;
    rank = Math.floor(rank / pending.length);
    order.push(pending.splice(at, 1)[0]);
  }
  const list = [150];
  const inserts = [
    [151, 152],
    [153],
    [154],
    [155],
    [156],
    [157],
    [158],
    [159],
    [160],
    [161],
    [],
    [],
    [],
    [],
    [162, 163, 164],
  ];
  for (const [j, w] of order.entries()) {
    let pool = Array.from({ length: 10 }, (_, i) => w * 10 + i);
    if (!j) list.push(...pool.splice(s.work % 10, 1));
    list.push(165 + w);
    let seed = hash((id % perWork) + w * perWork);
    while (pool.length) {
      seed = hash(seed + 1);
      list.push(...pool.splice(seed % pool.length, 1));
    }
    list.push(...inserts[j]);
  }
  return list;
}
export function title(k: number) {
  return k < 150 ? works[k].name : k < 165 ? roles[k - 150] : worlds[k - 165].name;
}
export function url(id: number, i = 0, solo = false) {
  return solo ? "#s" + (id * size + i) : "#k" + id + (i ? "-" + i : "");
}
export function decode(path: string) {
  const m = /^#([ks])(0|[1-9]\d*)(?:-([1-9]\d*))?$/.exec(path);
  if (!m) return;
  const solo = m[1] === "s",
    v = Number(m[2]),
    id = solo ? Math.floor(v / size) : v,
    i = solo ? v % size : Number(m[3] ?? 0);
  if (id < total && i < size && (!solo || !m[3])) return { id, i, solo };
}
