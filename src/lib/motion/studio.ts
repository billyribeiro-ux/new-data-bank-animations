// IDs are append-only. The order here is also the order in local bookmarks.
export const studioStart = 1056;
export const studioGroup = 24;
export const mixStride = 1699;
export const directions =
  "Riptide|Pendulum|Tornado|Raindrop|Seismic|Bounce|Scissor|Turbine|Undertow|Firefly".split("|");
const raw = [
  [
    "Billboard type",
    "Text strips",
    "Express|Crossing|Elevator|Strike|Boulevard|Switch|Sparks|Monument|Replay|Metro",
    "Run|Press|Slalom|Flip|Outline",
    "GO|BOTH|UP|HIT|STREET|SWAP|SPARK|LARGE|AGAIN|METRO",
  ],
  [
    "String letters",
    "Glyph rig",
    "Swing set|Chandelier|Trapeze|Arch|Mobile|Mirrorball|Music box|Kite|Sling|Canopy",
    "Hang|Twirl|Drop|Pump|Flutter",
    "SWING|LIGHT|SWAY|ARCH|MOBILE|DANCE|TUNE|WIND|THROW|SHADE",
  ],
  [
    "Moving essays",
    "Word layout",
    "Prologue|Spread|Appendix|Aside|Chapter|Footnote|Oblique|Couplet|Interlude|Epilogue",
    "Mark|Float|Expand|Exchange|Scroll",
    "Somewhere the morning is already blue|Every small decision leaves a different trace|We found the map inside a borrowed book|Windows open long before the train arrives|In the afternoon we walked until the road ran out|The last page still smells like the sea|A ladder of light touches the roof|An empty station holds the sound of rain|All the clocks in town are five minutes apart|There is a garden on the other side",
  ],
  [
    "Type orbits",
    "Text paths",
    "Wheel|Ellipse|Infinity|Crest|Saturn|Butterfly|Hourglass|Petals|Spokes|Oculus",
    "Circulate|Pulse|Bank|Floater|Corkscrew",
    "SPIN|ROUND|FOREVER|CROWN|RINGS|FLUTTER|TIME|BLOOM|TURN|SIGHT",
  ],
  [
    "Stacked lettering",
    "Ink depth",
    "Monolith|Cascade|Spectre|Spine|Dynamo|Valley|Telescope|Ringlet|Obelisk|Skyscraper",
    "Stretch|Pivot|Echo|Bend|Cascade",
    "RISE|FLOW|GHOST|BONE|ENERGY|LOW|ZOOM|TWIST|STONE|TOWER",
  ],
  [
    "Photo archive",
    "Image layout",
    "Frames|Postcards|Folio|Cabinet|Negatives|Album|Contacts|Spread|Reel|Triptych",
    "Deal|Throw|Slide|Turn|Lift",
  ],
  [
    "Lens system",
    "Photo optics",
    "Pinhole|Polygon|Oblong|Ticket|Porthole|Shard|Portal|Sunburst|Diamond|Spyglass",
    "Refract|Pan|Dolly|Shatter|Orbit",
  ],
  [
    "Vinyl shop",
    "Sleeve design",
    "Side A|Funk|Overtone|Waveform|Scratch|Mono|Dub|Island|Bass|Disco",
    "Eject|Crate|Shuffle|Unwind|Drift",
    "SIDE A|FUNK|TONE|WAVE|SCRATCH|MONO|DUB|ISLAND|BASS|DISCO",
  ],
  [
    "Package shelf",
    "Product type",
    "Citrus|Coffee|Tonic|Matcha|Cola|Grape|Soda|Mint|Cocoa|Water",
    "Roll|Levitate|Bow|Stack|Tilt",
    "ZEST|BREW|TONIC|LEAF|COLA|VINE|POP|MINT|CACAO|FLOW",
  ],
  [
    "Badge maker",
    "Letter seals",
    "Stamp|Label|Seal|Wreath|Prize|Ticket|Rally|Daisy|Medal|Sun",
    "Swing|Swap|Launch|Spin|Inflate",
    "FRESH|MADE|SEAL|LAUREL|GOLD|ENTRY|RALLY|DAISY|FIRST|SUN",
  ],
  [
    "Botanical ink",
    "Petal curves",
    "Poppy|Dahlia|Iris|Anemone|Fern|Lily|Lotus|Rose|Aster|Tulip",
    "Sprout|Sway|Curl|Bloom|Waltz",
  ],
  [
    "String lab",
    "Wave synthesis",
    "Harp|Zither|Rain|Moon|Ripple|Ridge|Twist|Curtain|Braid|Loom",
    "Sweep|Pluck|Shiver|Whip|Plait",
  ],
  [
    "Crystal growth",
    "D3 Polygon",
    "Obsidian|Agate|Pyrite|Amber|Quartz|Jasper|Ruby|Opal|Beryl|Onyx",
    "Cluster|Blow|Shard|Roll|Fission",
  ],
  [
    "Orrery",
    "Radial paths",
    "Comet|Solstice|Equinox|Node|Binary|Eclipse|Planet|Pulsar|Beacon|Flare",
    "Chase|Precess|Scatter|Tilt|Zoom",
  ],
  [
    "Gear train",
    "Cogs",
    "Brass|Steam|Relay|Pinion|Drive|Chain|Clock|Dial|Engine|Clutch",
    "Mesh|Crank|Lift|Fan|Slip",
  ],
  [
    "Block city",
    "Isometric",
    "Skyline|Harbour|Steps|Quarry|Terrace|Village|Citadel|Pier|Arcade|District",
    "Build|Quake|March|Bridge|Pop",
  ],
  [
    "Paper flight",
    "Folded planes",
    "Swift|Gull|Dove|Crane|Eagle|Finch|Tern|Falcon|Wren|Swan",
    "Flap|Glide|Swoop|Climb|Circle",
  ],
  [
    "Instruments",
    "Arc geometry",
    "Tachometer|Speed|Depth|Timer|Pressure|Speedway|Compass|Altitude|Flow|Fuel",
    "Calibrate|Swing|Redline|Sweep|Rev",
  ],
  [
    "Market maps",
    "D3 Hierarchy",
    "Industry|Energy|Science|Travel|Health|Media|Culture|Retail|Trade|Logistics",
    "Grow|Rotate|Rank|Pulse|Shift",
  ],
  [
    "Flow exchange",
    "D3 Chord",
    "Routes|Exports|Towns|Supply|Power|Traffic|Ports|Waterways|Trade|Network",
    "Relay|Diffuse|Balance|Surge|Reverse",
  ],
];
export const studios = raw.map(([name, tool, forms, actions, words]) => ({
  name,
  tool,
  forms: forms.split("|"),
  actions: actions.split("|"),
  words: words?.split("|"),
}));
export function decode(id: number) {
  const n = id - studioStart;
  return {
    family: Math.floor(n / 500),
    form: Math.floor(n / 50) % 10,
    action: Math.floor(n / 10) % 5,
    route: n % 10,
  };
}
export function encode(family: number, form: number, action: number, route: number) {
  return studioStart + family * 500 + form * 50 + action * 10 + route;
}
export const collection = studios.flatMap(({ name, tool, forms, actions, words }, family) =>
  forms.flatMap((design, form) =>
    actions.flatMap((verb, action) =>
      directions.map((direction, route) => ({
        id: encode(family, form, action, route),
        group: studioGroup + family,
        slot: route,
        title: design + " · " + verb,
        category: name,
        library: tool + " / " + direction,
        copy: words?.[form] ?? design,
        key: [name, design, verb, direction].join("-").toLowerCase().replaceAll(" ", "-"),
      })),
    ),
  ),
);
export function sameDesign(id: number, other: number) {
  if (id < studioStart) return other < studioStart && Math.floor(id / 8) === Math.floor(other / 8);
  return Math.floor((id - studioStart) / 50) === Math.floor((other - studioStart) / 50);
}
export function textLimit(group: number) {
  if (group === studioGroup + 2) return 90;
  return studios[group - studioGroup]?.words ? 14 : 0;
}
