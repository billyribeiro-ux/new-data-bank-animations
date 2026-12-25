import { studioGroup, textLimit } from "./studio";
// Each row binds ten compositions to eight independent time functions.
// Order is stable because numeric IDs are used for local favorites.
export const suites = [
  [
    "Type cutting",
    "Canvas slices",
    "Stripes|Pillars|Checkers|Shards|Rays|Rings|Stairs|Kites|Honeycomb|Louvres",
    "Relay|Ripple|Fold|Flare|Venetian|Sway|Chase|Refraction",
    "SHIFT|SILO|PLAY|CRASH|SOLAR|HALO|CLIMB|AIR|HIVE|LINES",
  ],
  [
    "Glyph journeys",
    "Path sampling",
    "Bow|Steps|Saddle|Serpent|Loop|Crown|Corkscrew|Slope|Switchback|Wave",
    "Carousel|Vault|Gravity|Seesaw|Sling|Cascade|Elastic|Shadow",
    "BRIDGE|ASCEND|VALLEY|SNAKE|CIRCLE|ROYAL|SPIN|DIVE|RETURN|SWELL",
  ],
  [
    "Verse in motion",
    "Canvas type",
    "Sonnet|Columns|Stanzas|Spine|Cantilever|Compass|Footnotes|Haiku|Offset|Ladder",
    "Spotlight|Foldout|Erase|Typeset|Underline|Magnify|Flutter|March",
    "The river bends before the town wakes|Two windows face the same quiet courtyard|Each line begins where the last one rests|Hold the thread between two fingers|Wind reaches out beyond the edge|Every road comes back to salt water|Even the smallest marks can carry distance|A thin moon floats above the orchard|Ink gathers at the corner of the page|One step closer to the winter sun",
  ],
  [
    "Raster type",
    "Pixel sampling",
    "Pixels|Pins|Needles|Crosses|Bricks|Halftone|Diamonds|Braille|Slashes|Spangles",
    "Scatter|Current|Magnet|Shear|Flood|Vortex|Gravity|Scan",
    "BIT|PIER|PRICK|PLUS|WALL|DOT|GEM|READ|SLIT|STAR",
  ],
  [
    "Photo gates",
    "Image masks",
    "Slats|Aisles|Confetti|Iris|Dunes|Wedges|Bubbles|Stencils|Blades|Terraces",
    "Sweep|Drawbridge|Focus|Mirror|Peel|Crosswind|Parallax|Twist",
  ],
  [
    "Optical cuts",
    "Canvas optics",
    "Scanlines|Fluting|Fresco|Prism|Disk|Ridges|Glass|Loupe|Quilt|Shingles",
    "Echo|Invert|Whirl|Split|Glide|Zoom|Quake|Drift",
  ],
  [
    "Pen plotter",
    "Harmonics",
    "Rose|Astroid|Shell|Bowtie|Spirograph|Clover|Lissajous|Ripple|Plume|Heart",
    "Tracing|Braid|Draft|Weave|Compass|Engrave|Ribbon|Rosette",
  ],
  [
    "Surface study",
    "gl-matrix",
    "Torus|Barrel|Trefoil|Sail|Hourglass|Mobius|Vessel|Helix|Rippled plane|Lantern",
    "Roll|Pitch|Uncoil|Torsion|Concertina|Orbit|Inflate|Tumble",
  ],
  [
    "Flow fields",
    "Simplex noise",
    "Cyclone|Dipole|Breeze|Curl|Swirl|Ripple pool|Sine field|Sinks|Compass rose|Lattice",
    "Stream|Dashes|Needles|Filaments|Jets|Kites|Twins|Vanes",
  ],
  [
    "Isolines",
    "D3 contour",
    "Atolls|Cavern|Ripples|Caldera|Tides|Basins|Ribbons|Delta|Sundial|Fault",
    "Relief|Fresco|Thermal|Etch|Cutout|Radar|Lagoon|Terrace",
  ],
  [
    "Modular print",
    "Tile geometry",
    "Truchet|Bauhaus|Quarters|Weft|Daisy|Solstice|Semaphore|Domino|Memphis|Sunrise",
    "Wavelength|Dominos|Turntable|Flip|Expand|Kaleidoscope|Accordion|Alternator",
  ],
  [
    "Atlas in motion",
    "D3 Geo",
    "Globe|Equal Earth|Natural Earth|Azimuth|Stereogram|Plate carree|Gnomonic|Equal area|Mercator|Transverse",
    "Latitude|Meridian|Year wheel|Oblique|Bobbing|Tilt|Circumnavigate|Flyover",
  ],
].map(([name, tool, forms, verbs, copy]) => ({
  name,
  tool,
  forms: forms.split("|"),
  verbs: verbs.split("|"),
  copy: copy?.split("|"),
}));
export const firstEdition = 96;
export const perSuite = 80;
export const variety = (id: number) => Math.floor(((id - firstEdition) % perSuite) / 8);
export const volume = (id: number) => Math.floor((id - firstEdition) / perSuite);
export function limitText(group: number) {
  if (group >= studioGroup) return textLimit(group);
  if (group === 2 || group === 14) return 90;
  return group < 7 || (group >= 12 && group <= 15) ? 14 : 0;
}
export const editions = suites.flatMap(({ name, tool, forms, verbs, copy }, i) =>
  forms.flatMap((form, j) =>
    verbs.map((motion, slot) => {
      const title = form + " · " + motion;
      return {
        id: firstEdition + i * perSuite + j * 8 + slot,
        group: i + 12,
        slot,
        title,
        category: name,
        library: tool,
        copy: copy?.[j] ?? form,
        key: (form + "-" + motion).toLowerCase().replaceAll(" ", "-"),
      };
    }),
  ),
);
