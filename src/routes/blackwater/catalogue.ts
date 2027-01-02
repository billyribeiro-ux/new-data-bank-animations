export const titles = [
  "Frontispiece",
  "The bookplate",
  "Publisher’s note",
  "Pigment bath",
  "The pull",
  "Tide atlas",
  "Salt flats",
  "The headland",
  "Field notebook",
  "Paper mill",
  "Thread count",
  "The binding",
  "Spine proof",
  "Opening leaf",
  "Low water",
  "Soundings",
  "The return",
  "Three states",
  "Reading copy",
  "Collector’s copy",
  "Studio proof",
  "Compare",
  "Your inscription",
  "Ex libris",
  "Colophon",
];
export const editions = [
  {
    name: "Reading",
    color: "#283538",
    run: 400,
    cloth: "Sea-green buckram",
    detail: "An open spine and a soft uncoated sheet. Built to lie flat beside a chart.",
    extra: "Folded shore map",
  },
  {
    name: "Collector’s",
    color: "#6f3525",
    run: 80,
    cloth: "Oxide linen",
    detail:
      "Copper foil catches the ridge of each letter. A print slips into a pocket at the back.",
    extra: "Numbered pigment print",
  },
  {
    name: "Studio",
    color: "#181817",
    run: 12,
    cloth: "Carbon silk",
    detail:
      "The marbled trial sheet wraps around a hand-built case. Each current crosses the spine just once.",
    extra: "Original marbled sheet",
  },
];
export const leaves = [
  [
    "Low water",
    "I walked out where the ferry had been. There were two bicycles in the mud and a rope pulled tight between the posts. Only yesterday I had leaned over the gunwale and seen the whole sky there.",
    "03",
  ],
  [
    "Soundings",
    "My father kept a length of cord in the boat. A knot for each fathom, a piece of lead for the bottom. When the line went slack he would close his hand around the sea.",
    "27",
  ],
  [
    "The return",
    "Before the first light reached the cliff the steps were gone again. I drew the horizon across two pages. By the time the ink had dried the boats had come home.",
    "61",
  ],
];
export const num = (n: number) => String(n).padStart(2, "0");
