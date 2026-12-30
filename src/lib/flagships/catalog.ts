export const sectors = [
  "Motorsport",
  "Fashion",
  "Architecture",
  "Film",
  "Technology",
  "Studios",
  "Beauty",
  "Sport",
  "Travel",
  "Food",
  "Culture",
  "Experiments",
];
const metadata =
  `Track programme|drivers|250|race|Circuit|Short course,Grand prix,Night race|Session length|minutes|20|10
Atelier order|pieces|180|loom|Finish|Raw,Polished,Hand finished|Fittings|visits|1|1
Design brief|buildings|950|house|Drawing set|Concept,Planning,Construction|Floor area|m²|40|20
Screening licence|screens|320|tide|Venue|Classroom,Cinema,Exhibition|Run|days|1|1
System quote|units|420|work|Support|Self hosted,Assisted,Managed|Coverage|months|6|6
Project brief|deliverables|2200|rivet|Scope|Local,National,Worldwide|Production|weeks|2|1
Sample basket|sets|36|scent|Presentation|Unboxed,Gift wrap,Engraved case|Gift cards|cards|0|1
Training plan|athletes|55|snow|Coaching|Group,Small group,Individual|Sessions|visits|1|1
Stay planner|guests|160|dune|Board|Room only,Breakfast,Full board|Duration|nights|1|1
Tasting order|servings|18|grove|Extras|Standard,Pairing,Reserve pairing|Tastings|rounds|1|1
Visit planner|tickets|25|kiri|Access|Standard,Priority,Patron|Programme|days|1|1
Edition request|editions|120|clay|Production|Digital,Studio,Site specific|Iterations|passes|1|1`
    .split("\n")
    .map((x) => {
      const [workflow, unit, rate, photo, tier, opts, measure, dimension, min, step] = x.split("|");
      return {
        workflow,
        unit,
        rate: +rate,
        photo,
        tier,
        options: opts.split(","),
        measure,
        dimension,
        min: +min,
        step: +step,
      };
    });
export const briefs = `Apex|Open-wheel prototype|We took the bodywork off our single-seater to see where the air goes. Follow a thread from the nose to the rear wing.|Wing incidence|Shakedown,Sprint session,Full race day|ed321c|bcadlj
Vektor|Endurance coupé|The long tail keeps the wake narrow. Watch the rear deck separate from the cockpit in one piece.|Tail lift|Night stint,Twin stint,Relay team|2460fa|lcdbak
Silt|Desert rally|Sand finds every exposed joint. A cage over the suspension buys us another hour on the dunes.|Suspension travel|Dune run,Navigation camp,Expedition|e4751d|acblef
Moto|Electric motorcycle|Two wheels frame a hollow spine. The cells sit low between the rider’s knees.|Fork rake|City loop,Coast road,Alpine ride|a0de25|dclajb
Spoke|Track bicycle|A single gear turns a narrow chainring. Even the gap between the rims and frame matters on the banking.|Crank phase|Fit session,Velodrome hour,Race preparation|ef3168|cjlafd
Torque|Radial engine|Nine pistons share a crankshaft. We left the casings open to expose the firing order.|Piston stroke|Bench visit,Engine lab,Workshop day|da471c|cbdlaj
Chicane|Circuit design|A good bend starts before the braking boards. Draw the entry wide and cut back against the kerb.|Bank angle|Club circuit,Test course,Grand layout|23b8aa|flcbka
Rim|Forged wheels|Material comes away in thin ribbons until the centre is light enough for the climb.|Spoke twist|Road set,Track set,Monoblock set|ce7c44|dglcbj
Turbine|Compressor study|The blades turn back on themselves to gather more air in a shorter housing.|Blade pitch|Demonstration,Sectioned model,Lab prototype|8358ea|cbkjda
Tarmac|Hill climb special|The splitter reaches out over the tarmac. We traded a clean silhouette for grip on an uphill hairpin.|Splitter reach|Practice ascent,Timed run,Climb weekend|16afdf|blcjda

Maison|Couture in motion|A silk panel hung from two pins changes shape every time the room breathes. The first fitting begins in the air.|Wind load|Silk study,Draped piece,Atelier fitting|b72839|ebacgl
Bias|Diagonal weaves|Turn the weave forty-five degrees and a stiff stripe falls like water around the body.|Bias angle|Swatch book,Bias scarf,Private cut|ea593d|agcebf
Fold|Pleated paper silk|Press a flat sheet into a concertina and it learns how to stretch without losing its edge.|Pleat depth|Collar,Cape,Runway piece|8761d9|cfglba
Loop|Jewellery in links|A gold loop is filed by hand before its neighbour closes around it. The seam is on the inside.|Link spacing|Wrist chain,Collar,Long chain|d7943b|lgdbac
Husk|Leather goods|A stiff hide curls around a softer lining. We left the handles long enough to carry a coat underneath.|Handle height|Pouch,Tote,Weekender|b95828|deaglc
Veil|Transparent layers|Two fine meshes turn into a moving pattern as the wearer changes direction.|Layer offset|Face veil,Shoulder veil,Full veil|547fc7|cjgbek
Lune|Pearl atelier|A strand of graded pearls falls into a different arc at every length.|Strand drop|Choker,Matinée,Opera|bc7e97|gcable
Chroma|Optical frames|Colour pools at the rim of a tinted lens. We cut the bridge last to keep the two halves in balance.|Bridge span|Clear lens,Sun lens,Custom tint|16706a|glecfd
Selvedge|Woven tapes|The loose ends turn back into the cloth. A small shift in tension changes the width of the finished edge.|Warp tension|Ribbon,Belt,Woven panel|3350d0|cagfbe
Dial|Mechanical timepieces|Look between the markers and the moving ring. A second hand crosses the gap sixty times a minute.|Bezel rotation|Steel,Brushed brass,Numbered edition|c17523|ldbceg

Monolith|Concrete pavilion|Three slabs cross a sunken courtyard. Lift the roof to see how a strip of light reaches the back wall.|Roof separation|Plan study,Scale model,Design review|b95230|lcadbe
Stair|Vertical circulation|A stair winds around empty air. The climb takes a full turn before the landing comes back into view.|Riser height|Private stair,Gallery stair,Public stair|30796b|lcbfad
Portico|Arcade restoration|A series of stone openings breaks the heat of a market street into alternating bands of shade.|Arch span|Measured survey,Repair plan,Full arcade|c97e42|adeclf
Grid|Modular housing|Stack a wet core against a dry room and move the balcony to the public edge. Each empty bay becomes a terrace.|Bay setback|Studio,Duplex,Family court|2553cc|dcfela
Eaves|Timber retreat|The roof starts close to the ground and opens to the lake. The view gets wider as the ceiling rises.|Roof pitch|Cabin,Guest wing,Compound|857635|elcagd
Span|Pedestrian bridge|Two anchor points carry a thin deck over the water. The tension cables trace the load back to shore.|Cable sag|Footpath,Cycle crossing,River walk|b13c32|flcdbj
Fenestra|Building envelopes|A second wall of aluminium fins turns daylight away from the desks and back towards the ceiling.|Louvre angle|Bay mockup,Facade study,Full elevation|1088b0|gceldb
Courtyard|Brick bathhouse|An open court keeps the bathing rooms apart. Join them again with a sheltered walk along the garden wall.|Court width|Cold room,Warm room,Bath complex|c5654b|alfdce
Oculus|Civic rotunda|The only window faces straight up. Its circle of light measures the day on the stone floor.|Aperture|Reading room,Assembly hall,Rotunda|a366af|cldbfe
Contour|Landscape studio|Cut along the slope and the ground turns into terraces. The steps stop just short of the flood line.|Terrace rise|Garden,Park,Watershed|75962b|efcalb

Aether|A glass migration|A flock of translucent leaves comes apart above a dark sea. Follow the last one until it rejoins the spiral.|Flock radius|Short film,Gallery cut,Installation|73dceb|bkjcla
Strata|Geological memory|Each layer holds a different season of ash. Pull them apart to read a mountain from the bottom up.|Fault displacement|Field reel,Long cut,Museum loop|f28d42|adcbjf
Umbra|Solar eclipse|The disc in front is almost the right size. A thin rim of light is all that escapes at totality.|Occultation|Preview,Full projection,Dome screening|f6a62e|cbkjla
Drift|Signals at sea|A constellation of drifting lights marks the position of a boat that has already gone.|Current strength|Quiet cut,Open water,Night crossing|64c5ef|bejclk
Reed|Wind across a marsh|The tallest stems catch the gust first. Listen for the wave reaching the sheltered bank.|Gust speed|Dawn study,Field film,Panoramic cut|afcc74|ejcabf
Parallax|A tunnel of frames|Each doorway is a little further off centre. By the time you arrive the corridor has turned inside out.|Vanishing point|Single loop,Double screen,Walkthrough|fa567b|lbckjd
Ember|After the fire|Warm fragments rise from a ring of black stone. The brightest ones disappear before they reach the treetops.|Convection|Spark,Slow burn,Afterlight|ff5924|jcbefa
Shoal|A school in flight|The silver backs turn together a moment before the whole school changes course.|School spread|Lagoon,Open sea,Abyss|13d7be|jbclae
Aeon|Time in orbit|Each orbit keeps a different clock. Their shadows meet for an instant and separate again.|Orbital tilt|One cycle,Sidereal cut,Planetarium|b6a1ff|clbjdk
Spore|Microscopic cinema|A capsule opens under the lens. Its dust carries the shape of the next generation.|Release radius|Micro short,Biology gallery,Room projection|d9ef52|dbjcga

Kernel|Modular computing|The stack opens like a sandwich. Follow the copper contacts from the board to the heat spreader.|Layer gap|Node,Workstation,Rack kit|4355fa|dclbaj
Relay|Satellite links|A dish turns just a few degrees to hold a passing satellite in its narrow beam.|Dish elevation|Ground unit,Relay pair,Station network|ef5525|lcjdbf
Raster|Imaging sensors|Each pixel starts with a tiny well. A moving row of light reads the surface one line at a time.|Scan depth|Sensor,Camera,Array|00b7a4|jcgkbd
Tactile|Input devices|Every cap rides on its own spring. A ripple of key travel reveals the shape of the layout.|Key travel|Macro pad,Compact board,Full deck|8159db|cjdglk
Stack|Cloud operations|Watch a burst of requests fan out across the workers. The last one in determines the wait.|Worker spread|Developer,Team,Cluster|147be9|ajcdbk
Rotor|Aerial mapping|Four rotors hold a lens above a marked point. A slow bank turns the point into a survey line.|Rotor tilt|Scout,Survey,Mapping fleet|d2f134|lbjcad
Vector|Spatial audio|Cones turn a signal into a moving column of air. The passive ring answers a little later.|Cone excursion|Desktop,Studio,Listening room|ec407f|cjlkba
Cache|Portable storage|A small aluminium shell protects a row of exposed contacts. Slide the sleeve back to dock the drive.|Sleeve offset|Pocket,Archive,Field kit|d4872a|dcglbk
Matrix|Robotic joints|Three linked axes turn a small rotation into a long reach. Mark a point the tool can return to.|Arm reach|Joint demo,Table arm,Lab system|e52f30|fcljbd
Beacon|Sensor network|Small stations report to a central mast. A widening ring makes the gaps in coverage visible.|Signal range|Single node,Home network,Campus|79b849|jcdakl

Prismatic|Independent design office|We split a word into strips of light and put it back together as a moving identity. Watch the letters pass through the lens.|Refraction|Identity,Digital launch,Full campaign|ef4732|kcbgaj
Offset|Print and type|Separate printing plates slide past registration. The new colours only exist where the edges overlap.|Registration|Poster,Edition,Exhibition|fc4a91|gckafe
Bracket|Digital products|A frame becomes a window and then a stack of views. We test the space between the screens first.|Panel depth|Prototype,Product site,Platform|6650ff|dlckab
Voxel|Spatial identities|Cubes gather around a single letter. Take away the face and the mark still holds together in space.|Grid displacement|Mark,Motion kit,Spatial system|b9da25|jkcldb
Typecast|Lettering studio|Stretch one stroke and the rest of the alphabet has to adjust. We draw from the counter outwards.|Letter width|Wordmark,Display face,Type family|306be0|kfcgal
Facet|Image direction|A single facet can split a surface into a hundred views. The art direction begins with the first cut.|Shard angle|Still life,Image series,Brand world|d76124|bcjgla
Banner|Campaign workshop|The strip has to read on both sides of the street. We wrap the headline around a moving corner.|Ribbon bend|Billboard,City set,Launch|d42332|ekbcgf
Marque|Symbol workshop|A slash inside a circle becomes a family of signs. Turn the slashes to change the weight of the mark.|Stroke slant|Symbol,Wayfinding,Guidelines|157956|fgckad
Moiré|Motion practice|Two fine sets of rules cross at a shallow angle. The third shape belongs to the eye.|Grid rotation|Loop,Title sequence,Broadcast kit|9957ec|cjkbfa
Folio|Editorial design|The spine stays still as the pages fan out. A narrow strip of colour carries the reader across chapters.|Page fan|Zine,Journal,Annual|bc583c|akcelg

Essence|Botanical perfume|An amber bottle holds a study of crushed leaves. Lift the cap to follow the green note through a resin base.|Cap lift|Tester,Eau de parfum,Refill set|b76428|egcdba
Nacre|Skin luminiser|Pearl pigment gathers along the lip of a shallow jar. Turn the lid to see the inner seal.|Lid rotation|Travel pot,Studio pot,Duo|d68a85|gcldeb
Ritual|Cleansing bars|The edge of each pressed bar rounds off with use. Stack the colours in the order you reach for them.|Bar spacing|Bar,Trio,Seasonal box|429578|egdclf
Satin|Lip colour|A twist of the sleeve brings a slanted cut of pigment above the brushed case.|Bullet height|Single,Pair,Colour wardrobe|ba2149|gcbdka
Dew|Facial serum|A glass drop hangs from the pipette. Move the tip away to watch the neck of the drop stretch.|Pipette lift|Sample,Daily bottle,Refill|308eb7|cjldea
Palm|Body wash|A pump floats above a wide shoulder. A short press folds the stem into the collar.|Pump travel|Hand wash,Body wash,Bath set|ca662e|dcejbg
Smudge|Powder pigments|Three wells share a single mirror. The hinge opens far enough to catch the light from a high window.|Compact hinge|Compact,Palette,Artist case|8254a6|gdcelf
Flora|Fragrance discovery|Petals unfold around a set of scent vials. Start at the centre and follow the lighter notes outwards.|Petal opening|Blotters,Vials,Discovery case|e25182|ecjgbd
Silica|Hand care|A soft tube ends in a hard key. Rolling it towards the cap pushes the last of the balm forward.|Tube compression|Pocket,Home,Pair|4c70a0|cdgela
Tonic|Hair oils|A line of tinted ampoules catches a different colour at every height.|Vial height|Miniature,Treatment kit,Salon case|a79031|glcebd

Pace|Track running|Start just behind the bend. The outside lane gives you a longer view of the straight.|Lane separation|Sprint,Middle distance,Relay|f4491c|lcjeba
Arc|Basketball camp|Release the ball at the top of the jump. The arc must clear the front of the ring before it can drop.|Shot height|Skills session,Shooting camp,Team clinic|ed6722|fjcblk
Serve|Tennis practice|The toss leaves the strings for a moment. The racket catches up as the shoulder comes through.|Racket angle|Rally,Serve lab,Match day|bed32a|cljefd
Crest|Surf school|A rail catches the face of the swell. Shift the board across the wave to find a clean line.|Board roll|Beach lesson,Reef lesson,Surf weekend|1286ba|elcfja
Summit|Climbing gym|Two small holds change a route more than the largest volume. Trace a sequence from the low start.|Wall overhang|Boulder pass,Route class,Training block|cf4637|fdclaj
Velvet|Velodrome club|On a banked curve the bicycle leans inside the painted line. A steep track keeps the rider high.|Track banking|Introduction,Time trial,Team pursuit|4e56c3|ljcbdk
Flight|Badminton club|A cone of feathers turns a hard strike into a steep drop. Follow the cork back towards the net.|Feather flare|Court hour,Coaching,Club night|1b9273|jceald
Paddle|Coastal rowing|Two blades enter together. The narrow hull keeps moving while the rower recovers.|Oar sweep|Harbour spin,Coastal row,Training day|289ec6|clejfb
Lineup|Football tactics|A passing lane opens when the far defender steps forward. Slide the middle line to close it.|Formation depth|Small side,Full pitch,Team session|56b95c|fcjlda
Powder|Freestyle skiing|The skis bend across the landing. Follow the tracks back up to the lip of the jump.|Ski spread|Park lap,Freeride,Alpine camp|6664ef|bejclg

Cove|Island guesthouse|Three low roofs sit above a tidal pool. The path back to the house disappears twice a day.|Tide height|Pool room,Clifftop suite,Island house|117b9e|ealcbf
Taiga|Forest cabins|The cabins turn away from the road towards a break in the trees. Count the pines between the windows.|Forest density|Hut,Family lodge,Forest house|447356|ecldaj
Caravan|Desert camps|A row of tents follows a shallow valley. The ridgeline of each roof points towards the evening star.|Tent height|Canvas room,Camp suite,Private camp|ce723c|ebclfg
Harbour|Sailing escapes|A late wind fills the sail as the harbour falls away. Heel the boat and watch the edge of the deck.|Heel angle|Bay sail,Island route,Private charter|184dc2|blceja
Peak|Mountain refuges|A cable carries the last guests above the snow line. The higher station comes into sight after the ridge.|Cabin passage|Bunk,Double,Guide package|e73922|lecajf
Canal|City weekends|A footbridge crosses three rows of narrow facades. Find a room under the tallest gable.|Roofline|Attic,Canal room,Townhouse|ba5148|edcalg
Lagoon|Overwater stays|Timber posts hold the rooms above an inlet. The longest boardwalk curves around the reef.|Walkway curve|Deck room,Reef villa,Grand villa|26a69a|efclba
Atlas|Rail journeys|The carriages follow the bend of a line through the hills. The dining car arrives at the view last.|Train position|Day seat,Sleeper,Observation suite|97713f|balcjd
Onsen|Hot spring inn|Steam gathers beneath an open roof. The bath is cut into three descending levels of stone.|Pool level|Bath pass,Room and bath,Private wing|798c5e|eacjgl
Polar|Northern observatory|A glass dome opens above the bed. From the lower ring the horizon stays dark enough to see the sky.|Dome opening|Sky pod,Observatory,Guided stay|725ecb|lcbejd

Press|Specialty coffee|A paper filter settles into a ridged cone. Watch the stream narrow as the brew collects below.|Pour height|Single origin,Roaster selection,Monthly box|965337|ecjdbl
Zest|Citrus sodas|A cross section of fruit shows the membrane around each segment. Peel the stack into a glass.|Slice spacing|Tasting pair,Six pack,Case|e47d0f|jcgebd
Malt|Small batch brewery|The label wraps the can in bands of barley gold. Lift the tab to meet a rising column of bubbles.|Tab angle|Can,Four pack,Mixed crate|bf8223|cgjelb
Olive|Mill and grove|A long neck keeps the pour narrow. Tilt the green bottle towards a shallow tasting plate.|Bottle tilt|Tasting tin,Harvest bottle,Reserve|6c8724|ecglda
Glaze|Pastry bench|A ribbon of icing turns around the centre of a warm ring. Cut through the glaze to find the filling.|Icing swirl|Single,Half dozen,Party tray|ed6291|jgcbea
Cacao|Chocolate workshop|Snap along the score lines to separate the dark squares. A little salt catches the light on top.|Tile separation|Bar,Flight,Gift box|ac4f35|dcgfeb
Miso|Noodle bar|Long strands gather in a warm bowl. A pair of chopsticks lifts the first mouthful above the broth.|Noodle lift|Light bowl,House special,Chef menu|c43421|cjeadl
Vine|Cellar visits|A thin stem carries a wide glass. The tasting starts by rotating the liquid towards the rim.|Wine level|Tasting,Cellar tour,Table dinner|8f2041|elcgbf
Roll|Sushi counter|A cylinder of rice surrounds a bright centre. Each slice moves forward on the cutting board.|Cut separation|Lunch set,Omakase,Counter booking|20968c|dcjefa
Steam|Tea house|The pot sits over a warm stone. Turn the spout towards the cup and follow the first pour.|Pot angle|Cup,Tea flight,Ceremony|4e8c62|calejb

Museum|Sculpture archive|Three suspended masses face an empty plinth. Walk around the work to find the angle where they touch.|Balance|Entry,Curator tour,Studio visit|ea4831|alcdbe
Tempo|Percussion hall|The bars get shorter towards the high register. A travelling pulse moves their shadows along the floor.|Bar resonance|Matinee,Evening,Season pass|cf48aa|cjkbde
Cinema|Analogue screenings|The film winds from one reel to the other. The size of the empty spool tells you how close the credits are.|Reel advance|Single show,Double bill,Festival pass|eb5122|bclkaj
Orbit|Dance company|A formation opens around an empty centre. The dancers on the outside have further to travel.|Formation radius|Rehearsal,Performance,Workshop|7363ec|jfclkb
Script|Poetry festival|A bundle of folded sheets becomes a reading stage. Each new line casts a shadow on the page beneath.|Folio opening|Reading,Day entry,Weekend pass|d34248|kcfale
Stage|Theatre season|Two curtains pull away from a shallow stage. The set is just deep enough to hide the next entrance.|Curtain opening|Balcony,Stalls,Opening night|bd214e|cbakld
Lens|Photography fair|A ring of blades closes around a point of light. The image grows sharper at the edges of the opening.|Iris diameter|Preview,Day pass,Collector day|3894cb|ecbflg
Sound|Listening gallery|A stylus moves inwards while the outer groove covers more ground. Trace the distance across a single side.|Stylus position|Listening slot,Album night,Membership|f0a82c|cljbka
Lantern|Light festival|Hanging lamps drift over the path. Each bulb draws a small pool of amber on the pavement.|Suspension length|Night walk,Guided walk,Group entry|ed5d37|bjcale
Tile|Ceramics biennial|A wall of glazed reliefs changes colour as the tiles turn towards the windows.|Tile pivot|Exhibition,Talk,Workshop|148b75|gclfed

Flux|Fluid experiments|A sheet of liquid folds around a travelling disturbance. Follow the crease until it meets its reflection.|Wave energy|Study,Large print,Lab residency|12d4bd|jclgfb
Knot|Topological studies|A closed line threads the same opening three times. Pull the inner curve out to see the crossing order.|Loop tension|Sketch,Wire model,Edition|be61ff|clfjdg
Fracture|Impact studies|The centre holds until the first shell breaks. A ring of fragments carries the shock outwards.|Burst radius|Fragment,Assembly,Installation|f95e28|jcdkbl
Mirror|Optical chamber|Two angled surfaces multiply a single strip of light. Find the point where the last reflection lines up.|Mirror angle|Light study,Model,Room build|73bfff|lckjdb
Morph|Soft geometry|A rounded cube pushes out through its own faces. The corners remain visible beneath the ripples.|Surface displacement|Mesh,Relief,Object|96ee53|cjlfag
Fibre|Particle loom|Individual threads remember a different phase of the same wave. Gather them into a single cable.|Strand spread|Sample,Wall piece,Commission|fd3f87|fjclbd
Gyro|Inertial sculpture|Three rings turn around separate axes. The centre stays still even when the frame changes direction.|Precession|Desk piece,Floor piece,Public work|ffa837|cljdka
Portal|Impossible corridor|The far opening returns to the near wall. A slow rotation makes the squares read as a single spiral.|Portal twist|Window,Tunnel,Immersive room|756aff|lbckjf
Mist|Particle weather|A column of fine droplets rises through a shifting field. The front edge breaks up before the centre.|Turbulence|Particle study,Projection,Environment|66d5ef|jbceal
Bloom|Artificial botany|A succession of narrow petals turns around the same stem. Each new layer starts inside the previous one.|Growth|Seed,Specimen,Garden|f74d54|cgfjla`;
const labels: Record<string, string> = {
  a: "Origin",
  b: "Motion study",
  c: "Tuning",
  d: "Assembly",
  e: "Field notes",
  f: "Sketchbook",
  g: "Finish",
  h: "Selection",
  i: "Compare",
  j: "Dynamics",
  k: "Title study",
  l: "Viewpoints",
  m: "Soundscape",
  n: "Details",
  o: "Specification",
  p: "Quantity",
  q: "Questions",
  r: "Summary",
  s: "Colophon",
  z: "Opening",
};
export const pad = (n: number) => String(n).padStart(2, "0");
export const sites = briefs.split("\n\n").flatMap((group, sector) =>
  group.split("\n").map((line, variant) => {
    const id = sector * 10 + variant;
    const [name, subject, copy, control, items, color, cues] = line.split("|");
    const slug = name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
    const offers = items.split(",");
    const spec = metadata[sector];
    const intro = Array.from(new Set(cues + "abcdgl"));
    const extra = Array.from("efjkm").filter(
      (x, i) => !intro.includes(x) && (variant + sector + i) % 3 !== 0,
    );
    const lead = Array.from(new Set([...intro, ...extra]));
    const keys = [
      "z",
      ...lead.slice(0, 5),
      "h0",
      ...lead.slice(5, 7),
      "h1",
      ...lead.slice(7),
      "h2",
      "i",
      "n",
      "o",
      "p",
      "q",
      "r",
      "s",
    ];
    const labelsBySite: Record<string, string> = {
      z: name,
      a: subject,
      c: control,
      h0: offers[0],
      h1: offers[1],
      h2: offers[2],
      o: spec.tier,
      p: spec.measure,
      n: [
        "Wind tunnel",
        "Pattern loom",
        "Plan editor",
        "Shot list",
        "Signal matrix",
        "Type test",
        "Swatch mixer",
        "Reaction test",
        "Departure",
        "Tasting notes",
        "Seat map",
        "Oscilloscope",
      ][sector],
      r: spec.workflow,
      s: "Visit " + name,
    };
    const chapters = keys.map((key, index) => ({
      key,
      index,
      title: labelsBySite[key] ?? labels[key],
    }));
    return {
      id,
      name,
      sector,
      variant,
      slug,
      subject,
      copy,
      control,
      offers,
      color: "#" + color,
      spec,
      chapters,
      industry: sectors[sector],
      dark: [3, 4, 11].includes(sector) || [1, 6, 9].includes(variant),
      layout: (sector * 3 + variant) % 10,
    };
  }),
);
export type Site = (typeof sites)[number];
export const bySlug = new Map(sites.map((s) => [s.slug, s]));
export const address = (s: Site, i = -1) =>
  "/flagships/" + s.slug + "/" + (i < 0 ? "" : pad(i + 1) + "/");
export const picture = (s: Site) => "/flagships-art/" + s.slug + ".webp";
export const featured = [0, 30, 10, 20, 50, 40, 60, 70, 80, 90, 100, 110];
export function initial(s: Site) {
  return {
    offer: 0,
    tier: 0,
    count: 1,
    amount: s.spec.min,
    level: 50,
    finish: 0,
    yaw: 0,
    bits: [] as number[],
    shots: [] as number[],
    words: s.name,
    day: "",
    dial: 50,
    choice: "",
    note: "",
    drawing: [] as string[],
  };
}
export type Plan = ReturnType<typeof initial>;
export function restore(s: Site, raw: string | null) {
  const v = initial(s);
  try {
    const p = JSON.parse(raw ?? "null");
    if (!p) return v;
    for (const [key, min, max] of [
      ["offer", 0, 2],
      ["tier", 0, 2],
      ["count", 1, 12],
      ["amount", s.spec.min, s.spec.min + 9 * s.spec.step],
      ["level", 0, 100],
      ["dial", 0, 100],
      ["finish", 0, 3],
      ["yaw", -180, 180],
    ] as const)
      if (Number.isInteger(p[key]) && p[key] >= min && p[key] <= max) v[key] = p[key];
    const max = s.sector === 9 ? 6 : 24;
    if (Array.isArray(p.bits))
      v.bits = Array.from(
        new Set<number>(p.bits.filter((i: number) => Number.isInteger(i) && i >= 0 && i < max)),
      ).slice(0, s.sector === 10 ? 12 : max);
    if (Array.isArray(p.shots))
      v.shots = p.shots.filter((a: number) => [-60, 0, 45, 90].includes(a)).slice(-6);
    if (typeof p.words === "string") v.words = p.words.slice(0, 16);
    if (
      typeof p.day === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(p.day) &&
      Number.isFinite(Date.parse(p.day))
    )
      v.day = p.day;
    if (typeof p.choice === "string") v.choice = p.choice.slice(0, 150);
    if (typeof p.note === "string") v.note = p.note.slice(0, 500);
    if (Array.isArray(p.drawing))
      v.drawing = p.drawing
        .filter((x: unknown) => typeof x === "string" && x.length <= 6000 && /^[0-9, ]+$/.test(x))
        .slice(0, 30);
  } catch {
    /* Use a fresh brief if storage is corrupt. */
  }
  return v;
}
export const cost = (s: Site, p: Plan, offer = p.offer) =>
  Math.round(
    s.spec.rate *
      [1, 1.6, 2.45][offer] *
      [1, 1.2, 1.55][p.tier] *
      p.count *
      (1 +
        ((p.amount - s.spec.min) / s.spec.step) *
          [0.35, 0.15, 0.3, 0.18, 0.14, 0.28, 0.06, 1, 1, 1, 1, 0.45][s.sector]),
  );
export const usd = (v: number) => "$" + v.toLocaleString("en-US");
export const finishes = (s: Site) => [s.color, "#f3e7ca", "#76b4e5", "#393738"];
export function receipt(s: Site, p: Plan) {
  return {
    project: s.name,
    subject: s.subject,
    selection: s.offers[p.offer],
    option: s.spec.options[p.tier],
    quantity: p.count + " " + s.spec.unit,
    [s.spec.measure]: p.amount + " " + s.spec.dimension,
    [s.control]: p.level,
    finish: finishes(s)[p.finish],
    estimateUSD: cost(s, p),
    studio: p.choice,
    note: p.note,
    notice: "Local concept estimate. No payment or reservation.",
  };
}
