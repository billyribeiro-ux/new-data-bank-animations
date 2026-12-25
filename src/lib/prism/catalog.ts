const list = (s: string) => s.split("|");
export const labels = list(
  "Frontispiece|Commission|Composition|Mark library|Flow study|Ink set|Stock|Dimensions|Proof size|Registration|Separation|Rhythm|Exposure|Caption|Imprint|Press run|Press sheet|Poster|Recipe|Colophon",
);
export const families = list(
  "Sunburst|Ripples|Stack|Cascade|Oscillator|Rosette|Circuit|Staircase|Disco|Arches|Whirlpool|Bubbles|Kites|Orrery|Bars|Weaving|Prisms|Phyllotaxis|City|Spectrum|Contours|Pendulum|Frames|Lighthouse",
);
const titles = `Corona Solstice Halo Aureole Glint Zenith Sol Dawn Helios Flare
Ripple Drop Tide Raft Buoy Mere Wharf Surf Swell Lagoon
Folio Fold Spine Index Margin Page Serif Leaf Rag Quire
Torrent Flux Drift Gale Rush Mist Rain Cloud Stream Haze
Signal Radio Wave Morse Echo Pulse Tone Dial Ping Relay
Petal Lotus Rose Briar Lily Bud Fern Iris Saffron Stem
Circuit Trace Loop Switch Wire Volt Spark Amp Chip Fuse
Stair Riser Step Summit Slope Base Ridge Cliff Peak Ramp
Disco Funk Boogie Vinyl Groove Bass Dance Twist Club Beat
Vault Arch Dome Span Portal Gate Lintel Beam Nave Column
Vortex Eddy Curl Coil Helix Whorl Gyre Turn Spin Spiral
Reef Pearl Coral Shell Foam Cove Shore Pool Shoal Brine
Kite Sail Wind Wing Glider Tail Lift Sky Flight Plume
Orbit Luna Comet Mars Nova Astro Solar Venus Star Void
Tempo Duet Canon Coda Aria Chord Rondo Solo Scale Choir
Braid Twill Loom Yarn Knot Felt Weft Net Weave Lace
Facet Opal Ruby Topaz Jade Onyx Quartz Beryl Stone Flint
Bloom Flora Seed Root Nectar Moss Pollen Vine Bark Pine
Metro Tram Road Lane Rail Ferry Taxi Park Town Bridge
Prism Hue Light Tint Shade Glass Lens Laser Ray Neon
Dune Sand Clay Salt Silt Mesa Dust Grit Ash Earth
Swing Waltz Jazz Jive Polka Salsa Tango Ballet Samba Hop
Focus Grain Flash Shutter Frame Shoot Print Film Reel Slide
Beacon Lantern Lamp Torch Moon Glow Ember Candle Fire Blaze`.split(/\s+/);
export const works = titles.map((name, d) => ({
  name,
  slug: name.toLowerCase(),
  variant: d % 10,
  family: families[Math.floor(d / 10)],
}));
export const marks = list(
  "Disc|Brick|Lozenge|Half moon|Blade|Triangle|Ring|Pear|Cross|Capsule|Chevron|Wedge|Gate|Drop|Bow|Hexagon|Star|Crescent|Bloom|Key",
);
export const fields = list(
  "Sine|Double wave|Wind|Vibration|Pinch|Lens|Strobe lines|Gravity|Stretch|Twirl|Fountain|Fold|Breeze|Shear|Sheaf|Flicker|Ripple|Spring|Coil|Twist",
);
export const inks = list(
  "Vermilion f6edda 121310 ff4724 164ce0|Cobalt 1634cf fffadf 85d4ff f99316|Graphite 1e201c f3edd8 e7ff44 f7522d|Tulip f4a2cb 301448 e92c15 ffec87|Dune e7d5b1 241e1c cb3816 365241|Lake 012c35 a8f8ba 16bdbe ffcc92|Mango ffad28 211024 f54515 704bcb|Violet 2b1553 e5caff ff7933 c6fb85|Dusk ef583a 201f23 ffc7dc fdf0be|Pear d4ed51 18290e 008358 f97831|Porcelain fef9ec 2923a6 634fff 91d6ff|Marine 0c263f f5dcc9 fe4e21 56c2ff|Peony f6dedb 3c1333 e42464 6921bf|Bark 41151d ffe3c2 ff6444 95d898|Ochre f8d14f 241812 0052a2 f85f7a|Silver cecfd5 212128 4740ff f5fa96|Turf 034338 ffe8cd 99d463 ff5432|Clay fad8af 2d191e e45126 8f71cf|Fog bfdbed 152431 005cad ff5935|Ultraviolet 3019a4 ffddd5 f585ad fdde55",
).map((s) => {
  const [name, ...p] = s.split(" ");
  return { name, p: p.map((c) => "#" + c) };
});
export const formats = list(
  "Folio 3 4|Square 1 1|Strip 1 3|Panorama 2 1|Album 5 4|Jacket 4 5|Postcard 3 2|Handbill 2 3|Cinema 16 9|Story 9 16|Broadside 7 10|Billboard 10 7|Screen 4 3|Window 9 10|Flag 5 2|Banner 2 5|Cover 5 7|Sleeve 7 5|Scroll 1 2|Wall 3 1",
).map((s) => {
  const [name, w, h] = s.split(" ");
  return { name, w: +w, h: +h };
});
export const briefs = list(
  "Open the season|Announce a show|Invite the city|Launch a journal|Celebrate a decade|Stage a benefit",
).flatMap((cue, j) =>
  list(
    "Print Fair|Night Swim|Poetry Club|Garden Walk|Jazz Week|Book Room|Lab Nights|Bike Rally|Food Fest|Open Film",
  ).map((event, k) => ({
    name: event + " / " + (j + 1),
    event,
    cue,
    venue: list(
      "Type Hall|Pier Nine|The Attic|Palm House|Studio B|Ink Yard|Annex|North Gate|Arcade|Depot",
    )[k],
    date: ["03 MAY", "18 JUN", "11 JUL", "21 AUG", "02 SEP", "14 OCT"][j],
  })),
);
export const perWork = 9600000,
  pages = works.length * perWork;
export const options = [
  marks,
  fields,
  inks.map((v) => v.name),
  formats.map((v) => v.name),
  briefs.map((v) => v.name),
];
export const keys = ["mark", "field", "ink", "format", "brief"];
export const two = (n: number) => String(n).padStart(2, "0");
export const index = (d: number, a: number[]) =>
  a.reduce((v, x, i) => v * options[i].length + x, d);
export const sample = (d: number) =>
  index(d, [
    (d * 3) % 20,
    (d * 7) % 20,
    (d * 11 + Math.floor(d / 10)) % 20,
    (d * 13) % 20,
    (d * 17) % 60,
  ]);
export function address(id: number) {
  return [
    Math.floor(id / 480000) % 20,
    Math.floor(id / 24000) % 20,
    Math.floor(id / 1200) % 20,
    Math.floor(id / 60) % 20,
    id % 60,
  ];
}
export function edition(id: number) {
  const d = Math.floor(id / perWork),
    work = works[d],
    [mark, field, ink, format, brief] = address(id);
  return {
    id,
    work,
    mark,
    field,
    ink,
    format,
    brief,
    title: work.name + " · " + briefs[brief].name + " · " + (id + 1),
  };
}
export type Site = ReturnType<typeof edition>;
export function link(id: number, section?: number) {
  const a = address(id);
  return (
    "/prism/" +
    works[Math.floor(id / perWork)].slug +
    "/?" +
    keys.map((k, i) => k + "=" + a[i]).join("&") +
    (section === undefined ? "" : "&section=" + (section + 1))
  );
}
export function read(d: number, q: URLSearchParams) {
  const fallback = address(sample(d));
  return index(
    d,
    keys.map((k, i) => {
      const v = Number(q.get(k));
      return q.has(k) && Number.isInteger(v) && v >= 0 && v < options[i].length ? v : fallback[i];
    }),
  );
}
