import { subjects } from "../dispatch/subjects";
const additions = [
  [
    "Kites",
    "breakers",
    "wildlight",
    1,
    "A flying line draws the wind. The eye follows it from the sand up to a small patch of colour.",
    "Lift|Notice how the cloth strains first at the corners.",
    "Tether|Draw a line from the sail down to the hand holding it.",
    "Turn|Follow the tail through its long delay after a change of direction.",
    "Gust:Dutch delta kites,Upwind:coastal thermals,Reel House:braided lines,Whip:stunt flying,Tailspin:ribbon tails,Cumulus:lift studies,Zephyr:paper sails,Crosswind:beach festivals,Bowline:kite strings,High Arc:sky drawing",
  ],
  [
    "Gardens",
    "grove",
    "florica",
    0,
    "A path edits the garden. Each bend keeps the next patch of light out of view until you arrive.",
    "Boundary|Follow the line where the clipped hedge gives way to meadow.",
    "Path|Trace the pale gravel just past the first turn.",
    "Canopy|Look for the shape of the sky between two branches.",
    "Hedge Row:knot gardens,Spade:planting plans,Wicket:cottage borders,Hothouse:glass houses,Green Room:atrium plants,Haven Walk:garden paths,Sprig:edible borders,Ramble:woodland walks,Plot Club:allotments,Loft Fern:roof gardens",
  ],
  [
    "Book arts",
    "work",
    "playbill",
    3,
    "Start with one sheet. Folding it changes the order of the images and leaves a little room for the reader to get lost.",
    "Crease|Pick a strong vertical that could disappear into the gutter.",
    "Ink|Look for a patch of dark ink dense enough to show through a page.",
    "Edge|Follow the page edge around the closed book.",
    "Deckle Bay:handmade paper,Impress:dry embossing,Backstrip:cloth binding,Tiny Press:chapbooks,Marbler:marbled ends,Foldout:concertina books,Tight Back:spine design,Colophon:printer marks,Type High:wood type,Signature Club:folded sheets",
  ],
  [
    "Ice",
    "snow",
    "wildlight",
    0,
    "White ice holds blue shadows. A narrow crack can give you the first clue to the depth below.",
    "Face|Read the darkest blue as a measure of distance.",
    "Seam|Track the fracture from the middle of the sheet to its edge.",
    "Melt|Look for a dark reflection along the waterline.",
    "Brash:sea ice,Icefall:glacier walls,Serac:ice towers,Rime:frozen mist,Blue Vein:crevasses,Drift Line:pack ice,Spindrift Bay:icebergs,Silver Thaw:freezing rain,Needle Ice:frost patterns,North Shelf:polar photography",
  ],
  [
    "Pigments",
    "clay",
    "motif",
    1,
    "Grind a stone to dust and its colour softens. The same powder turns dark again under the first drop of oil.",
    "Grain|Find the smallest fleck that still holds its own colour.",
    "Wash|Compare the pale edge of the wash with the pool at its centre.",
    "Ground|Look for the bare surface beneath the pigment.",
    "Ochre Pit:earth colours,Verdigris:copper greens,Lapis Mill:stone blues,Kaolin:white clay,Raw Umber:umber washes,Safflower:botanical dyes,Charred:carbon blacks,Tint Book:paint samples,Iron Pool:rust reds,Pastel Room:chalk colours",
  ],
] as const;
export const fields = [
  ...subjects,
  ...additions.map(([field, photo, folder, group, brief, a, b, c, topics], i) => ({
    index: subjects.length + i,
    field,
    photo,
    folder,
    base: 240 * group,
    brief,
    ink: "#151515",
    paper: "#ffbb55",
    studies: [a, b, c].map((row) => {
      const [title, body] = row.split("|");
      return { title, body };
    }),
    topics: topics.split(",").map((row) => {
      const [name, subject] = row.split(":");
      return { name, subject };
    }),
  })),
];
