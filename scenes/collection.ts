import { briefs } from "./brands";
import { encode, studios } from "../src/lib/motion/studio";

const settings = [
  [
    "Print",
    "Create an edition",
    "The print room",
    "Ink",
    "Black|Vermilion|Cobalt",
    "Paper",
    "Linen|Ivory|Recycled",
    "Run",
    "12|24|48",
    "Print ticket",
    "Sheet",
    "Select the finishes for your edition. Proof the artwork on your chosen stock before the full run.",
  ],
  [
    "Festivals",
    "Plan my day",
    "The programme",
    "Day",
    "Friday|Saturday|Sunday",
    "Venue",
    "Main hall|Courtyard|Annex",
    "Guests",
    "1|2|3",
    "Festival pass",
    "Session",
    "Pick a day and collect the sessions you want to catch. Your schedule leaves time to move between spaces.",
  ],
  [
    "Travel",
    "Chart a route",
    "Field guide",
    "Season",
    "Spring|Summer|Autumn",
    "Pace",
    "Easy|Steady|Full day",
    "Travellers",
    "1|2|4",
    "Route guide",
    "Stop",
    "Put the places you want to see in your pocket. Choose a pace for the whole group.",
  ],
  [
    "Dining",
    "Build a menu",
    "At the table",
    "Sitting",
    "12:30|17:00|19:30",
    "Table",
    "Counter|Terrace|Inside",
    "Covers",
    "1|2|4",
    "Table card",
    "Course",
    "Put together a tasting menu to share. Take your table card with you as a personal plan.",
  ],
  [
    "Agencies",
    "Start a brief",
    "How we work",
    "Scope",
    "Pilot|Launch|Full rollout",
    "Deadline",
    "2 weeks|4 weeks|8 weeks",
    "Concepts",
    "1|2|3",
    "Studio brief",
    "Service",
    "Choose the work that matters for launch. A clear scope and review date give the team a starting point.",
  ],
  [
    "Shops",
    "Shop the range",
    "The collection",
    "Finish",
    "Natural|Limited|Signature",
    "Packing",
    "Standard|Gift|Reusable",
    "Quantity",
    "1|2|6",
    "Order list",
    "Item",
    "Build a small set. The list includes a quantity and indicative price for each piece.",
  ],
  [
    "Education",
    "Build a course",
    "The syllabus",
    "Track",
    "Beginner|Practice|Advanced",
    "Format",
    "Live|At home|Hybrid",
    "Weeks",
    "2|4|8",
    "Study plan",
    "Lesson",
    "Build your own sequence of practical sessions. Revisit the final exercise after you finish the course.",
  ],
  [
    "Nature",
    "Plan a survey",
    "Field notes",
    "Period",
    "Dawn|Midday|Dusk",
    "Method",
    "Sketch|Photo|Notes",
    "Visits",
    "1|3|5",
    "Field log",
    "Activity",
    "Take a fresh observation on every visit. Use the same method each time so you can compare records.",
  ],
  [
    "Architecture",
    "Plan a space",
    "Inside the plan",
    "Material",
    "Oak|Clay|Steel",
    "Daylight",
    "East|South|West",
    "Area in m²",
    "30|60|90",
    "Space brief",
    "Zone",
    "Divide the available floor space between the rooms you select. Use this first brief to discuss the layout.",
  ],
  [
    "Sport",
    "Plan match day",
    "Event line-up",
    "View",
    "Front|Centre|Upper",
    "Access",
    "Standard|Club|Box",
    "Seats",
    "1|2|4",
    "Match plan",
    "Event",
    "Pick your events and a place to watch. Your personal schedule includes arrival time before the first event.",
  ],
  [
    "Stays",
    "Design a stay",
    "Your retreat",
    "Arrival",
    "Friday|Saturday|Sunday",
    "Board",
    "Room only|Breakfast|Full board",
    "Nights",
    "1|2|5",
    "Stay summary",
    "Room",
    "Choose one room and settle on a rhythm for the weekend. See a sample rate before saving your plan.",
  ],
  [
    "Museums",
    "Curate a visit",
    "On view",
    "Start",
    "10:00|12:00|14:00",
    "Guide",
    "Solo|Family|Curator",
    "Minutes per room",
    "20|40|60",
    "Visit card",
    "Gallery",
    "Select the rooms you want to visit. Your timed route includes a short pause between galleries.",
  ],
  [
    "Analytics",
    "Build a report",
    "The dashboard",
    "Window",
    "Day|Week|Month",
    "View",
    "Totals|Change|Index",
    "Periods",
    "3|6|12",
    "Data report",
    "Metric",
    "Work with a sample dataset. Choose a time window and export your selected series as a spreadsheet-ready CSV.",
  ],
  [
    "Photography",
    "Make a selection",
    "Contact sheet",
    "Size",
    "20 × 30|40 × 60|60 × 90",
    "Paper finish",
    "Matte|Satin|Gloss",
    "Copies",
    "1|2|4",
    "Print list",
    "Frame",
    "Select the photographs for your wall. The print list records sizes in centimetres, paper and edition counts.",
  ],
];
export const sectors = settings.map(
  ([name, cta, story, l1, o1, l2, o2, l3, o3, result, unit, intro]) => ({
    name,
    cta,
    story,
    labels: [l1, l2, l3],
    choices: [o1, o2, o3].map((a) => a.split("|")),
    result,
    unit,
    intro,
  }),
);
const layouts = [
  "Billboard",
  "Inlay",
  "Split",
  "Monograph",
  "Vista",
  "Masthead",
  "Portal",
  "Ribbon",
  "Gallery",
  "Cover",
  "Folio",
  "Cutout",
];
const themes = [
  [0, 1, 4, 3, 6],
  [3, 9, 11, 14, 4],
  [16, 13, 11, 5, 12],
  [10, 8, 9, 3, 0],
  [4, 12, 18, 1, 6],
  [9, 3, 4, 14, 1],
  [2, 0, 11, 13, 17],
  [10, 16, 19, 11, 13],
  [15, 12, 18, 14, 6],
  [17, 4, 16, 0, 11],
  [10, 5, 13, 12, 16],
  [12, 14, 13, 3, 2],
  [18, 17, 19, 15, 11],
  [6, 5, 1, 4, 9],
];
// Hero treatments are selected per brand. Photography takes precedence where there is a matching local series.
const covers = [
  [0, 1, 4, 3, 9, 0, 11, 2, 4, 0, 9, 1],
  [11, 13, 12, 5, 4, 1, 16, 14, 2, 4, 6, 3],
  [13, 16, 12, 15, 10, 3, 8, 14, 11, 3, 10, 16],
  [0, 1, 9, 3, 4, 10, 9, 8, 3, 9, 8, 4],
  [4, 5, 18, 1, 6, 4, 12, 11, 0, 15, 2, 1],
  [12, 8, 7, 8, 9, 10, 9, 11, 14, 3, 11, 14],
  [13, 0, 5, 14, 2, 12, 19, 1, 10, 17, 4, 15],
  [11, 16, 10, 6, 13, 10, 11, 10, 13, 9, 16, 14],
  [15, 12, 2, 18, 6, 15, 15, 11, 14, 5, 15, 12],
  [17, 4, 3, 0, 17, 14, 11, 9, 0, 12, 4, 17],
  [11, 13, 12, 15, 10, 11, 15, 10, 16, 10, 6, 12],
  [12, 15, 16, 3, 11, 14, 6, 17, 5, 11, 12, 13],
  [18, 17, 19, 15, 10, 18, 17, 19, 15, 11, 18, 17],
  [6, 5, 1, 4, 9, 6, 15, 10, 6, 5, 1, 17],
];
const portraits = [
  ["work", "loom", "clay", "house"],
  ["work", "house", "race", "kiri"],
  [
    "snow",
    "tide",
    "dune",
    "snow",
    "grove",
    "house",
    "clay",
    "rivet",
    "tide",
    "house",
    "leaf",
    "tide",
  ],
  ["kiri", "kiri", "leaf", "kiri", "kiri", "leaf", "kiri", "leaf", "kiri", "leaf", "leaf", "kiri"],
  ["work", "race", "house", "loom"],
  [
    "work",
    "leaf",
    "work",
    "scent",
    "snow",
    "grove",
    "scent",
    "tide",
    "work",
    "clay",
    "loom",
    "rivet",
  ],
  ["snow", "work", "house", "clay"],
  [
    "tide",
    "grove",
    "leaf",
    "tide",
    "house",
    "grove",
    "tide",
    "leaf",
    "snow",
    "leaf",
    "tide",
    "work",
  ],
  ["house", "dune", "loom", "house"],
  [
    "race",
    "rivet",
    "breakers",
    "rivet",
    "race",
    "work",
    "breakers",
    "race",
    "tide",
    "snow",
    "work",
    "rivet",
  ],
  [
    "tide",
    "snow",
    "dune",
    "house",
    "grove",
    "breakers",
    "house",
    "leaf",
    "tide",
    "grove",
    "house",
    "dune",
  ],
  ["house", "clay", "work", "loom"],
  ["work", "house", "rivet", "race"],
  [
    "house",
    "tide",
    "snow",
    "race",
    "kiri",
    "scent",
    "house",
    "leaf",
    "dune",
    "loom",
    "house",
    "rivet",
  ],
];
export const tones = [
  ["#151617", "#f6f2eb", "#ff4a27"],
  ["#f1eee3", "#25201b", "#ae331b"],
  ["#10269c", "#fff9e1", "#a8f886"],
  ["#e8c5cc", "#3b132b", "#ba134b"],
  ["#13291e", "#f7efd8", "#e2fc53"],
  ["#ffd548", "#211b17", "#90340f"],
  ["#471925", "#ffecda", "#ff9777"],
  ["#16142b", "#e8dcfc", "#b996ff"],
  ["#f85b36", "#191210", "#3b1118"],
  ["#cef2dc", "#142923", "#116652"],
  ["#113541", "#ebf5f2", "#6ddcee"],
  ["#dad8fd", "#161243", "#5239cf"],
];
export const collections = briefs.flatMap((set, sector) =>
  set.split("\n").map((row, order) => {
    const [name, subject, premise, ...offers] = row.split("|");
    const id = sector * 12 + order;
    const slug = name.toLowerCase().replaceAll(" ", "-").replaceAll("é", "e");
    const d = sectors[sector],
      layout = (order * 5 + sector * 7) % 12;
    const theme = themes[sector];
    const images = portraits[sector],
      roll = images[order % images.length];
    const photos = [0, 1, 2, 3].map((i) => roll + ((i + order) % 4));
    const palette = (order * 7 + sector * 3 + Math.floor(sector / 2)) % 12;
    const [ink, color] = tones[palette];
    const form = (sector * 3 + order) % 10;
    const family = covers[sector][order];
    const photographic =
      sector === 2 ||
      sector === 10 ||
      sector === 13 ||
      (sector === 3 && [0, 1, 3, 4, 5, 7, 8, 11].includes(order));
    if (sector === 3 && [0, 1, 3, 4, 8, 11].includes(order))
      photos[0] = ["kiri1", "kiri0", "", "kiri3", "kiri0", "", "", "", "kiri3", "", "", "kiri3"][
        order
      ];
    if (sector === 10 && [3, 6, 9].includes(order)) photos[0] = order === 9 ? "grove0" : "house0";
    if (sector === 10 && order === 11) photos[0] = "dune0";
    if (sector === 2 && order === 2) photos[0] = "dune3";
    const art = Array.from({ length: 9 }, (_, i) =>
      encode(
        i === 0 || i === 8 ? family : theme[(order + i) % 5],
        (form + i * 3) % 10,
        (order + sector + i) % 5,
        (order * 3 + sector * 7 + i) % 10,
      ),
    );
    const cut = `${d.name} · ${layouts[layout]}` as const;
    const chapters = ["Welcome", d.story, ...offers, ...d.labels, d.result, "Index"];
    return {
      name,
      subject,
      premise,
      offers,
      id,
      slug,
      sector,
      order,
      layout,
      photos,
      photographic,
      palette,
      art,
      method: studios[family].name + " / " + layouts[layout],
      collection: d.name,
      cut,
      chapters,
      mark: ["✻", "⦿", "◧", "↗", "✹", "⊙", "△", "✶", "≋", "▰", "⌁", "✴"][layout],
      color,
      ink,
      image: "",
    };
  }),
);
export type Collection = (typeof collections)[number];
export function detail(site: Collection, i: number) {
  const n = site.sector,
    k = site.id,
    price = 15 + ((k * 7 + i * 11) % 75);
  return [
    ["One ink layer", "Copper plate", "Second pass"][i],
    ["10:30", "13:30", "18:00"][i],
    1 + (price % 12) + " km",
    "$" + (6 + (price % 19)),
    2 + i * 2 + " review days",
    "$" + price,
    30 + 15 * i + " min",
    "Station 0" + (i + 1),
    "Zone 0" + (i + 1),
    ["11:00", "14:00", "17:00"][i],
    "$" + (85 + site.order * 7 + 65 * i) + " / night",
    "Room " + (i + 1),
    price * 3 + " samples",
    "Frame 0" + (i + 1),
  ][n];
}
export function summary(site: Collection, selected: number[], choices: number[]) {
  const n = site.sector,
    d = sectors[n],
    params = d.choices.map((set, i) => set[choices[i]]);
  const count = Number(params[2]),
    len = selected.length;
  const total = selected.reduce((s, i) => s + (parseInt(detail(site, i).replace("$", "")) || 0), 0);
  const lines = selected.map((i) => site.offers[i] + " · " + detail(site, i));
  let report = "";
  switch (n) {
    case 0:
      report = count + " prints · " + count * len + " passes";
      break;
    case 1:
      report = len + " sessions · " + count * len + " admissions";
      break;
    case 2:
      report = total + " km · " + count + " travellers";
      break;
    case 3:
      report = "$" + count * total + " for the table";
      break;
    case 4:
      report = count * len + " concepts · " + params[1];
      break;
    case 5:
      report =
        "$" + (count * total * (1 + choices[0] * 0.25)).toFixed(2) + " · " + count * len + " items";
      break;
    case 6:
      report = total * count + " minutes of practice";
      break;
    case 7:
      report = count * len + " observation slots";
      break;
    case 8:
      report = (count / Math.max(1, len)).toFixed(1) + " m² per zone";
      break;
    case 9:
      report = count * len + " seats across " + len + " events";
      break;
    case 10:
      report = "$" + (total + choices[1] * 22) * count + " · " + count + " nights";
      break;
    case 11:
      report = count * len + 5 * (len - 1) + " min including walks";
      break;
    case 12:
      report = count * len + " data points";
      break;
    default:
      report = count * len + " prints · " + params[0] + " cm";
  }
  report = report.replace(
    /\b1 (sessions|admissions|travellers|concepts|items|observation slots|seats|events|nights|data points|prints)\b/g,
    (_, name: string) => "1 " + name.slice(0, -1),
  );
  const setting = params.map((s, i) => d.labels[i] + " · " + s);
  let content = [site.name + " / " + d.result, site.premise, ...lines, ...setting, report].join(
    "\n",
  );
  if (n === 12) {
    const records = Array.from({ length: count }, (_, j) =>
      [
        params[0] + " " + (j + 1),
        ...selected.map((i) => {
          const value = (t: number) =>
            80 + ((site.id * 13 + i * 8 + t * 7 + t * t * 2 + choices[0] * 5) % 60);
          return [value(j), value(j) - value(j - 1), Math.round((value(j) * 100) / value(0))][
            choices[1]
          ];
        }),
      ].join(","),
    );
    content = [
      ["Sample " + params[1], ...selected.map((i) => site.offers[i])].join(","),
      ...records,
    ].join("\n");
  } else if (n === 7) {
    for (let i = 1; i <= count; i++)
      content +=
        "\n\nVisit " +
        i +
        " / " +
        params[0] +
        "\nDate __________\nObservations _______________________";
  } else if (n === 11) {
    const start = Number(params[0].split(":")[0]) * 60;
    content +=
      "\n" +
      selected
        .map((i, j) => {
          const t = start + j * (count + 5);
          return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0") + " " + site.offers[i];
        })
        .join("\n");
  }
  return { lines, report, params, setting, content };
}
