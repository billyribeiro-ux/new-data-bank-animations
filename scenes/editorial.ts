// The order of spreads follows the reading order of each publication.
export const stories: Record<
  string,
  {
    title: string;
    location: string;
    invitation: string;
    family: string;
    paper: string;
    spreads: string;
    copy: string[][];
    photos: number[];
    options: string[][];
    order: number[];
    action: string;
  }
> = {
  kiri: {
    title: "Kiri",
    location: "Kyoto  /  Charcoal kitchen",
    invitation: "Tonight’s menu",
    family: "var(--serif)",
    paper: "#ffebce",
    spreads: "field disc full duo swatch count strip",
    copy: [
      ["Sea bream", "A few translucent slices, a shaving of yuzu and the quiet crunch of salt."],
      [
        "White miso",
        "Aubergine turns to custard over the coals. Toasted sesame catches in the glaze.",
      ],
      ["In the glass", "Choose a pairing for the two courses."],
      ["Eight seats", "Take a place at the cedar bar. The grill sits an arm’s length away."],
      ["Your table", "How many guests will share the counter?"],
      ["After dark", "Pick a sitting for your dinner plan. Allow two hours for the menu."],
    ],
    photos: [0, 1, 2, 1, 3, 0, 3],
    order: [3, 5, 6],
    options: [
      ["Sencha", "Plum soda", "Water"],
      ["1", "2", "3", "4"],
      ["17:30", "19:45", "22:00"],
    ],
    action: "Save dinner card",
  },
  dune: {
    title: "Dar Sol",
    location: "Ouarzazate  /  Morocco",
    invitation: "Step inside",
    family: "'Bodoni Moda',serif",
    paper: "#f8e2c4",
    spreads: "arch window strip full duo count arch",
    copy: [
      ["A quiet room", "Choose morning sun over the pool or a terrace facing the Atlas."],
      [
        "First light",
        "Warm bread arrives wrapped in linen. Break it open with honey, orange and mint tea.",
      ],
      [
        "Out to the dunes",
        "The sand cools quickly at sunset. We leave the courtyard an hour before dusk.",
      ],
      ["Water & clay", "At noon the water holds the pattern of every arch."],
      ["Stay awhile", "Each night includes breakfast on the roof."],
      ["Meet at the gate", "Choose how to arrive at the house."],
    ],
    photos: [0, 1, 2, 3, 0, 1, 2],
    order: [1, 5, 6],
    options: [
      ["Pool room", "Atlas suite"],
      ["1", "2", "3", "5"],
      ["Drive", "Rail pickup", "Airport"],
    ],
    action: "Save stay plan",
  },
  rivet: {
    title: "R/01",
    location: "Road series  /  Carbon + titanium",
    invitation: "Spec the bike",
    family: "'Barlow Condensed',sans-serif",
    paper: "#d6d8db",
    spreads: "machine disc split field strip swatch duo",
    copy: [
      ["46 / 33", "A compact crank for short attacks and a smaller inner ring for the long climb."],
      ["In the drops", "A shallow bend cuts the distance between the hoods and the drops."],
      ["The last pass", "Out of the saddle. The valley slips into shadow before the summit does."],
      ["Surface", "Start the build with a brushed, smoked or painted finish."],
      ["Geometry", "Pick a nominal frame size for your build sheet."],
      ["Rim depth", "Choose a shallow climbing profile or deeper rims for open roads."],
    ],
    photos: [0, 1, 2, 3, 0, 2, 1],
    order: [4, 5, 6],
    options: [
      ["Alloy", "Smoke", "Oxide"],
      ["50 cm", "54 cm", "56 cm", "58 cm"],
      ["32 mm", "44 mm", "60 mm"],
    ],
    action: "Export build",
  },
  breakers: {
    title: "BREAK",
    location: "Surf cinema  /  Ericeira  /  08—10 July",
    invitation: "See the films",
    family: "'Archivo Black',sans-serif",
    paper: "#ffea6d",
    spreads: "poster strip field window ticket count split",
    copy: [
      [
        "Lineup",
        "Friday · 19:00 / 34 min. From directly above, twelve surfers find a rhythm between sets.",
      ],
      ["Last sun", "Saturday · 20:00 / 52 min. A long walk home after the final wave of summer."],
      ["On the nose", "Sunday · 18:30 / 28 min. A study of balance on black and white film."],
      ["Pick a reel", "Choose a screening for your personal program."],
      ["Bring friends", "How many people are coming to the beach cinema?"],
      ["Stay late", "Add a gathering after the screening."],
    ],
    photos: [0, 1, 2, 3, 0, 1, 2],
    order: [4, 5, 6],
    options: [
      ["Lineup", "Last sun", "On the nose"],
      ["1", "2", "3", "4"],
      ["Bonfire", "Q&A", "Film only"],
    ],
    action: "Save program",
  },
  clay: {
    title: "Oma",
    location: "Stoneware  /  Collection Nº 06",
    invitation: "Browse pieces",
    family: "'Space Grotesk',sans-serif",
    paper: "#eee8d9",
    spreads: "object split disc window duo count strip",
    copy: [
      ["Loop", "A coil of cobalt stands on a narrow foot. The loop holds a single stem."],
      ["Stack", "Three nested bowls. Iron flecks appear in the glaze after the second firing."],
      ["Ochre", "Two small handles press into the shoulder of this wide terracotta vessel."],
      ["From the wheel", "Select the form you would like the studio to make."],
      ["The set", "One Stack includes three bowls. Vases are counted individually."],
      ["Finishing touch", "Plan the wrapping before you save the list."],
    ],
    photos: [0, 0, 1, 2, 3, 1, 2],
    order: [4, 5, 6],
    options: [
      ["Loop", "Stack", "Ochre"],
      ["1", "2", "3", "4"],
      ["Linen", "Kraft", "Unwrapped"],
    ],
    action: "Save object list",
  },
  loom: {
    title: "LOOM",
    location: "Paris  /  Vol. IV  /  In motion",
    invitation: "View the looks",
    family: "'Bodoni Moda',serif",
    paper: "#f2e8e0",
    spreads: "fashion full duo field strip swatch ticket",
    copy: [
      ["Vermilion", "One continuous pleat opens from the shoulder and wraps the body in motion."],
      ["Ink", "A single button gathers the jacket. The trouser nearly touches the floor."],
      ["Chalk", "Soft gathers at the throat hold the entire weight of the dress."],
      ["Lookbook", "Keep one silhouette for a private fitting."],
      ["The sample", "Choose a starting size. Each sample has an adjustable seam allowance."],
      ["The finish", "Set a preference for the stylist’s notes."],
    ],
    photos: [0, 1, 2, 3, 0, 2, 3],
    order: [4, 5, 6],
    options: [
      ["Vermilion", "Ink", "Chalk"],
      ["XS", "S", "M", "L", "XL"],
      ["Tonal", "Contrast", "Layered"],
    ],
    action: "Save fitting notes",
  },
  leaf: {
    title: "Yori",
    location: "Uji  /  Spring tea",
    invitation: "From leaf to cup",
    family: "var(--serif)",
    paper: "#e8efd6",
    spreads: "field window disc strip arch count duo",
    copy: [
      ["First flush", "Light catches the fine hairs along the edge of each new shoot."],
      ["Amber light", "Watch a thin stream of tea turn the inside of a pale cup gold."],
      ["On the tray", "A small side-handled pot leaves room for the leaves to open."],
      ["The leaves", "Pick a tea to create a brewing card."],
      ["Your pot", "Choose the volume of water for one infusion."],
      ["The steep", "A longer infusion brings out a more assertive finish."],
    ],
    photos: [0, 1, 2, 3, 0, 3, 2],
    order: [4, 5, 6],
    options: [
      ["Sencha", "Hojicha", "Gyokuro"],
      ["100 ml", "200 ml", "300 ml"],
      ["Light", "Balanced", "Strong"],
    ],
    action: "Save brew card",
  },
  grove: {
    title: "Grove",
    location: "Field station  /  Pacific Northwest",
    invitation: "Enter the forest",
    family: "'Space Grotesk',sans-serif",
    paper: "#eee8c9",
    spreads: "canopy swatch window full duo count disc",
    copy: [
      ["Shelf life", "Look for overlapping ledges of bracket fungi along fallen trunks."],
      [
        "Still eyes",
        "A barred owl sits low between branches. Look for its outline against the moss.",
      ],
      [
        "Silver thread",
        "Trace the bends of the river and the darker pockets of forest along its banks.",
      ],
      ["Field route", "Select one habitat for a short observation walk."],
      ["Slow down", "How long will you spend watching a single patch of forest?"],
      ["Field method", "Choose a way to record what you notice without disturbing the site."],
    ],
    photos: [0, 1, 2, 3, 0, 3, 1],
    order: [4, 5, 6],
    options: [
      ["Forest floor", "Canopy", "Riverbank"],
      ["10 min", "20 min", "45 min"],
      ["Sketch", "Sound notes", "Photo"],
    ],
    action: "Save field kit",
  },
};
