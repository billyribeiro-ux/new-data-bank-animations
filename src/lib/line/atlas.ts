// Fictional rail districts, their landmarks and a note from the observation car.
const districts = [
  "Harbour|Veyra Roste Canto Islet Marin Selka Orme Dovera Belport Kalen|Pilot House / Dry Dock / Signal Quay / North Pier|The cranes lower their arms as the last ferry clears the breakwater.",
  "Alpine|Iskar Monta Heiva Ullor Crags Keel Fjara Roen Sivra Alven|Ice Gate / Timber Hall / Cairn / High Pass|Snow stays in the cuts above the line long after it leaves the roofs.",
  "Metropolis|Astra Alteon Nexo Torra Axial Enno Radia Velin Ulmer Kyte|Grid East / Atrium / Clock Plaza / Skywalk|One office floor stays lit above a thousand empty desks.",
  "Delta|Miro Layne Zana Fenny Calda Veil Ansa Hara Llano Brine|Sluice / Heron Marsh / Tollhouse / Ferry End|The river divides beneath the sleepers and comes together beyond the signal box.",
  "Desert|Aru Selim Jebel Raku Narva Azra Elim Kass Ruma Talek|Ochre Cut / Cistern / Salt Kiln / Mirage|Heat unpins the far end of the rails from the ground.",
  "Old town|Pietra Rosso Lavra Cite Olten Sora Vicin Brava Istria Gard|Belfry / West Wall / Fountain / South Gate|The dial on the old square still runs three minutes fast.",
  "Foundry|Alloy Umber Vesta Ferran Ashen Ingot Morrow Tynne Brock Velde|Rolling Mill / Furnace / Casting Hall / Grit Yard|The shift changes in a ripple of light across the factory windows.",
  "Headland|Arden Nair Tris Skell Iona Enys Heath Orran Clee Holm|Cabin / Shingle / Beacon / Point|A narrow strip of sea appears between the cliffs at every bend.",
  "Gardens|Aoba Narae Suwa Kiyo Mori Aki Hino Midori Kado Senri|Plum Gate / Glasshouse / Pond / Arbor|Petals collect in the still air behind the station clock.",
  "Reservoir|Flume Basin Silo Aster Loch Meera Elda Dallow Brook Hythe|Intake / Blue Pool / Pump House / Spillway|The line of pale stone above the water marks the winter level.",
  "Steppe|Erda Kestra Hessa Ulma Zorin Orka Daska Belun Varro Temir|Post Road / Wind Farm / Granary / Outpost|A line of turbines keeps pace with the train for twenty miles.",
  "Volcano|Kiva Olva Tufa Riven Sable Hekla Risa Pumice Korra Elba|Basalt / Red Cut / Lava Field / Caldera|Dark rock gives way to a thin band of green below the rim.",
  "Canals|Lenna Nieve Stad Bors Cale Leyda Oude Maas Enna Vliet|Fish Hall / Lock Seven / Ropewalk / Customs|A ribbon of light twists with the wake of each barge.",
  "Forest|Boreal Larch Alden Senn Ashby Oriel Hemma Pike Thorn Aspen|Nursery / Red Fir / Sawmill / Lookout|Between the trunks a second train flashes by in the reflection.",
  "Plateau|Sierra Loma Alta Parra Roja Puna Cairra Terra Messa Nudo|Switchback / Mesa / Pasture / Bluff|The carriage tilts into a wide curve above the terraces.",
  "Capital|Vallor Parvis Leone Intra Ronde Arcis Calais Forum Beren Osten|Steps / Gallery / Parade / Assembly|The lamps along the avenue switch on from the centre out.",
  "Island|Ilao Aroha Motu Loto Atea Ranu Manoa Kea Nalo Ilani|Lagoon / Shell Bay / Palm Beach / Tide Pool|Every few minutes the horizon crosses from one side of the train to the other.",
  "Observatory|Kepler Calyx Lumen Eos Halo Mira Lyra Aphel Vega Altair|Axis / West Lens / Dome / Zenith|The shutters on the hill turn together to face a gap in the clouds.",
  "Shipyard|Winch Rivet Keeler Wharf Fleet Dryden Trawl Buoy Anchor Brigg|Gantry / Cable Works / Dock Nine / Slip|Look between the gantry legs for the red keel of a ship under repair.",
  "Glacier|Frost Nivra Aurl Icefall Kalev Lysa Jokul Rime Eira Aalto|Moraine / Ice Bridge / Melt Pool / Tongue|A blue seam opens where the ice folds over the ridge.",
  "Bay|Lido Rosa Palma Solis Acqua Gallo Siena Nerio Fano Porto|Baths / Arcade / Pavilion / Jetty|The striped awnings fold away as the shadows reach the water.",
  "Prairie|Clover Wheat Vale Amber Reed Clay Dust Hayle Field Milo|Grain Lift / Windmill / Crossing / Hay Barn|A brief gust draws a darker line across the field.",
  "Cliffside|Kestrel Rook Kitt Falcon Osprey Tern Corvo Swift Lark Kite|Low Arch / Seam / Quarry / Summit|The railway threads the last ledge left by the quarrymen.",
  "Spaceport|Deltae Ion Polaris Orbit Vela Aero Ceres Cosma Lux Orion|Hangar / Relay / Tower / Launch Pad|The radar sweeps across the tracks in the quiet between departures.",
];
export const regions = districts.map((x) => x.split("|")[0]);
export const cities = districts.flatMap((row, land) => {
  const [region, names, stops, story] = row.split("|");
  return names.split(" ").map((name, variant) => ({
    name,
    land,
    variant,
    region,
    stops: stops.split(" / "),
    story,
    slug: name.toLowerCase(),
  }));
});
export const routes =
  "Waterline|Outer Loop|Twin Arch|Valley Run|Crescent|High Road|Diagonal|Hairpin|Overland|Zigzag|Summit|Exchange|Low Road|Causeway|Across Town|Quarter Turn|Railway Cut|East Link|Relief Line|Long Curve".split(
    "|",
  );
export const stock =
  "Arrow|Comet|Twin deck|Railbus|Sleeper|Pullman|Freight|Vista|Shuttle|Tram|Bullet|Liner|Express|Metro|Century|Parcel|Day coach|Observation|Local|Rapid".split(
    "|",
  );
export const skies = [
  "Bonfire 242344 ff673c ffea98 cb2820",
  "Polar 0d2640 63cace fff7da 0d81ae",
  "Violet 301957 c585de fde5bd 8848bf",
  "Copper 432739 ff9154 f9f3ae d34b2a",
  "Nocturne 090931 3162ae e5f9ff 5661fc",
  "Vesper 380d45 f16d91 ffdaa4 c82f72",
  "Ochre 413837 e7a344 fffbc6 c85d17",
  "Lagoon 053842 40c6a1 f8e5bc 02aaba",
  "Slate 263453 b6c8d6 f6fbfd ae2f15",
  "Aurora 21194a 46dab6 e3fcbb 1581b5",
  "Orchid 46205f f382d5 fff4dc 9a05b8",
  "Cobalt 182155 6486ff c2f4ff e3422b",
  "Dawn 39405e ffa887 ffffda e9472a",
  "Saffron 493020 fcc83a ffeac3 e05322",
  "Plum 330f47 ae4f99 f9dab3 913b6b",
  "Olive 263935 bcc76a fff0ba b4462a",
  "Frost 152b56 9bd0fd f7faff 01a5b9",
  "Ember 460f2f e94027 ffb358 fc5428",
  "Jade 162e3e 44b2a3 ededcf cf5c40",
  "Afterglow 212355 ba776d ffc08c ad3843",
].map((x) => {
  const [name, ...p] = x.split(" ");
  return { name, p: p.map((y) => "#" + y) };
});
const briefs = [
  "Photographer|Frame a reflection without its source.|contact sheet",
  "Architect|Sketch the gap between two buildings.|elevation",
  "Birdwatcher|Look for a perch above the wires.|sighting",
  "Cartographer|Find the sharpest change of direction.|map",
  "Reporter|Write the first headline you see.|dispatch",
  "Painter|Match three colours in the shadow.|palette",
  "Historian|Record the oldest surface still in use.|archive",
  "Typographer|Find a sign painted by hand.|letter study",
  "Walker|Trace the narrowest path to the station.|walk",
  "Gardener|Look for a plant growing through stone.|plant study",
  "Engineer|Count the spans before the crossing.|span count",
  "Collector|Choose a small detail to remember.|keepsake",
  "Poet|Write one line for a departing stranger.|verse",
  "Animator|Spot an action that repeats at each stop.|loop",
  "Editor|Find a pair of views that belong together.|spread",
  "Naturalist|Locate a trace left by an animal.|field note",
  "Illustrator|Draw a silhouette in a single line.|drawing",
  "Designer|Match the station colours to the carriage.|swatch",
  "Commuter|Time the walk between two platforms.|transfer",
  "Visitor|Mark the first landmark you recognise.|postcard",
  "Astronomer|Find a dark patch of sky between lights.|sky chart",
  "Botanist|Compare the trees on either side of the line.|specimen",
  "Courier|Find the most direct route to the exit.|delivery",
  "Writer|Give a name to someone on the platform.|character",
  "Surveyor|Measure the horizon against the window frame.|section",
  "Conductor|Check the departure board against your watch.|log",
  "Sculptor|Notice the weight of a single support.|form study",
  "Filmmaker|Plan a tracking shot through the crowd.|storyboard",
  "Teacher|Pick a detail for a class to explore.|lesson",
  "Printer|Separate the view into light and dark.|proof",
  "Geologist|Trace the strata in a stone wall.|rock study",
  "Curator|Choose a pair of objects for a display.|exhibit",
  "Dancer|Count the steps between shadows.|movement",
  "Planner|Find the busiest crossing near the station.|survey",
  "Tailor|Pick out a repeating pattern in the scene.|pattern",
  "Traveller|Choose the view you would return for.|memory",
];
export const guides = briefs.map((x) => {
  const [name, cue, output] = x.split("|");
  return { name, cue, output };
});
export const labels =
  "Departure|Line map|Rolling stock|Timetable|Window seat|First stop|Second stop|Third stop|Terminus|Assignment|Postcard|Transfer|Passengers|Journal|Itinerary|Boarding pass|Travel print|Arrivals".split(
    "|",
  );
export const perCity = routes.length * stock.length * skies.length * guides.length;
export const pages = cities.length * perCity;
export const index = (city: number, line: number, train: number, light: number, guide: number) =>
  (((city * 20 + line) * 20 + train) * 20 + light) * 36 + guide;
export function address(id: number) {
  const city = Math.floor(id / perCity),
    line = Math.floor(id / 14400) % 20,
    train = Math.floor(id / 720) % 20,
    light = Math.floor(id / 36) % 20,
    guide = id % 36;
  return { city, line, train, light, guide };
}
export function link(id: number, s?: number) {
  const a = address(id);
  return (
    "/line/" +
    cities[a.city].slug +
    "/?route=" +
    a.line +
    "&train=" +
    a.train +
    "&sky=" +
    a.light +
    "&guide=" +
    a.guide +
    (s === undefined ? "" : "&section=" + (s + 1))
  );
}
export function read(d: number, q: URLSearchParams) {
  function v(k: string, n = 20) {
    const x = Number(q.get(k));
    return Number.isInteger(x) && x >= 0 && x < n ? x : 0;
  }
  return index(d, v("route"), v("train"), v("sky"), v("guide", 36));
}
export const sample = (d: number) =>
  index(
    d,
    (d * 7) % 20,
    (d * 11 + Math.floor(d / 10)) % 20,
    (d * 3 + Math.floor(d / 10) * 7) % 20,
    (d * 23) % 36,
  );
export function edition(id: number) {
  const a = address(id),
    city = cities[a.city],
    guide = guides[a.guide];
  const title = [city.name, routes[a.line], stock[a.train], skies[a.light].name, guide.name].join(
    " · ",
  );
  const start = 300 + ((a.line * 13 + a.train * 7 + a.light * 37 + a.guide * 5) % 890);
  const stops = Array.from({ length: 4 }, (_, j) => {
    const k = ((a.guide % 4) + (a.line % 2 ? 3 : 1) * j) % 4;
    const time = start + j * (9 + (a.line % 6)) + j * j * (1 + (a.train % 3));
    return {
      name: city.stops[k],
      time,
      x: 12 + j * 92,
      y: 48 + 25 * Math.sin(j * (1.2 + a.line * 0.05) + a.line * 0.6),
    };
  });
  return { ...a, id, place: city, brief: guide, title, start, stops };
}
export type Site = ReturnType<typeof edition>;
export const two = (n: number) => String(n).padStart(2, "0");
export const clock = (t: number) => two(Math.floor(t / 60) % 24) + ":" + two(t % 60);
export function ticket(
  e: Site,
  seat: number,
  stop: number,
  wait: number,
  people: number,
  note: string,
) {
  return {
    city: e.place.name,
    route: routes[e.line],
    train: stock[e.train],
    light: skies[e.light].name,
    traveller: e.brief.name,
    seat: ["Left window", "Aisle", "Right window"][seat],
    favourite: e.stops[stop].name,
    party: people,
    change: wait,
    stops: e.stops.map((p, j) => ({
      station: p.name,
      arrival: clock(p.time + (j > 1 ? wait : 0)),
    })),
    note: note.trim() || e.brief.cue,
  };
}
