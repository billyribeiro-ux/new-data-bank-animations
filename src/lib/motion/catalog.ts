import { suites, editions, firstEdition } from "./editions";
import { studios, collection, studioStart } from "./studio";
const originals = [
  {
    name: "Moving headlines",
    tool: "Canvas 2D",
    titles:
      "Counterflow|Endless ticker|Vertical press|Split conveyor|Perspective rush|Folded banner|Rotary drum|Diagonal news",
    copy: "MOTION|OFF GRID|VERTIGO|DIVIDE|FASTER|FOLD|ROLL|DAILY",
  },
  {
    name: "Letter choreography",
    tool: "Anime.js · D3 ease",
    titles:
      "Centre spring|Falling blocks|Hinged letters|Tracking collapse|Flip clock|Elastic bounce|Spiral assembly|Typewriter",
    copy: "ELASTIC|DROP|HINGE|SPACE|SHIFT|BOUNCE|SPIN|TYPE ME",
  },
  {
    name: "Reading in motion",
    tool: "Motion · Canvas",
    titles:
      "Reading light|Line by line|Margin notes|Focus line|Poem elevator|Sweep marker|Word tunnel|Cut and paste",
    copy: "Light spills over the edge of an open book.|A city wakes one window at a time.|The tide leaves a silver line across the sand.|Look closely and the whole room begins to move.|After the storm we counted all the stars.|A little colour can change the entire sentence.|Follow the thread beyond the last word.|A letter arrives from the other side of summer.",
  },
  {
    name: "Type on a path",
    tool: "SVG path properties",
    titles:
      "Orbit track|Sine ribbon|Figure eight|Double helix|Cubic slide|Archway|Inward spiral|Perimeter run",
    copy: "ROUND TRIP|WAVELENGTH|INFINITE|BOTH SIDES|SLOW CURVE|ARCADE|CLOSER|ON THE EDGE",
  },
  {
    name: "Letter anatomy",
    tool: "OpenType.js",
    titles:
      "Outline chase|Node inspection|Ink tide|Halftone proof|Pixel dispersion|Negative space|Offset extrusion|Vector ripples",
    copy: "DRAW|POINT|INK|DOTS|DUST|VOID|DEEP|WARP",
  },
  {
    name: "Variable type",
    tool: "Roboto Flex · D3",
    titles:
      "Weight wave|Stretch rack|Slant shift|Ink ladder|Breathing type|Width exchange|Cascade grid|Soft mirror",
    copy: "FLEX|WIDE|LEAN|GRADE|AIR|TRADE|FORM|REFLECT",
  },
  {
    name: "Cinematic type",
    tool: "Canvas compositing",
    titles:
      "Film inside letters|Horizon cut|Lens of light|Title crawl|Letterbox|Passing shadow|Window title|Exposure fade",
    copy: "SEAS|ALPINE|NIGHT|DRIFT|SPEED|BLOOM|HOME|LOST",
  },
  {
    name: "Image transitions",
    tool: "Canvas masks",
    titles:
      "Venetian blinds|Ripple lens|Sliding tiles|Torn paper|Fan exposure|Film strip|Diamond net|Lenticular print",
    copy: "WATER|OASIS|PACE|CLAY|SILK|REEF|ICE|GREEN",
  },
  {
    name: "Drawing & shape",
    tool: "Vector paths",
    titles:
      "Liquid silhouette|Contour echo|Calligraphic loop|Pressure trail|Chalk orbit|Construction lines|Ink garden|Paper stars",
    copy: "MELT|ECHO|LOOP|RUSH|ORBIT|DRAW|GROW|STARS",
  },
  {
    name: "Spatial studies",
    tool: "3D projection",
    titles:
      "Tunnel flight|Wire globe|Rolling cube|Card carousel|Book fan|Gravity well|Twisted ladder|Vanishing point",
    copy: "FLIGHT|ATLAS|CUBE|SHOW|FAN|VOID|HELIX|AWAY",
  },
  {
    name: "Particle systems",
    tool: "D3 geometry",
    titles:
      "Magnetic swarm|Bubble collision|Delaunay silk|Voronoi glass|Starburst|Noise field|String pendulums|Flocking arrows",
    copy: "PULL|SOFT|NET|TILES|NOVA|FLOW|TIME|FLOCK",
  },
  {
    name: "Data stories",
    tool: "D3 interpolation",
    titles:
      "Rank race|Radial calendar|Stream ribbons|Dot matrix|Dial sweep|Slope chart|Polar radar|Ledger count",
    copy: "RANK|YEAR|TIDE|COUNT|RPM|CHANGE|RADAR|TOTAL",
  },
];
export const groups = [...originals, ...suites, ...studios];
export const studies = originals
  .flatMap(({ name, titles, tool, copy }, group) =>
    titles.split("|").map((title, slot) => {
      const id = group * 8 + slot;
      const library =
        group === 8
          ? [
              "Flubber",
              "Flubber",
              "Perfect Freehand",
              "Perfect Freehand",
              "Rough.js",
              "Rough.js",
              "Canvas 2D",
              "Canvas 2D",
            ][slot]
          : group === 10
            ? [
                "D3 force",
                "D3 force",
                "D3 Delaunay",
                "D3 Delaunay",
                "Canvas 2D",
                "Simplex noise",
                "Canvas 2D",
                "Canvas 2D",
              ][slot]
            : tool;
      return {
        id,
        group,
        slot,
        title,
        category: name,
        library,
        copy: copy.split("|")[slot],
        key: title.toLowerCase().replaceAll(" ", "-"),
      };
    }),
  )
  .concat(editions, collection);
export type Study = (typeof studies)[number];
export function serial(i: number) {
  return String(i + 1).padStart(2, "0");
}
const lookup = studies.map((item) =>
  [item.title, item.category, item.library, serial(item.id), item.key].join(" ").toLowerCase(),
);
export function match(item: Study, query: string) {
  if (!query) return true;
  const data = lookup[item.id];
  return query
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .every((part) => {
      if (part === "new") return item.id >= studioStart;
      if (part === "editions") return item.id >= firstEdition && item.id < studioStart;
      if (part.startsWith("#")) return item.id + 1 === Number(part.slice(1));
      if (part === "original") return item.id < firstEdition;
      return data.includes(part);
    });
}
export const stock = [
  ["#ff4e27", "#141310", "#ffecd9"],
  ["#102bd9", "#f5efd8", "#faaa85"],
  ["#f0e9d6", "#17231b", "#eb4224"],
  ["#24211f", "#e9fb83", "#eb7bb0"],
  ["#ecc3d4", "#341a44", "#f65022"],
  ["#ccf2df", "#074431", "#1a8ef4"],
  ["#251836", "#ffb878", "#fff4d0"],
  ["#f6d857", "#292319", "#e03d24"],
  ["#152833", "#d5f6fa", "#ff7852"],
  ["#d9d5ff", "#302c71", "#ee4f15"],
  ["#1a1a1a", "#f9f7ef", "#ff5935"],
  ["#224032", "#d9fb79", "#f7dacf"],
];
export function inks(s: Study, palette: number) {
  return stock[
    palette >= 0
      ? palette
      : (s.group * 5 + s.slot * 7 + (s.id >= 96 ? Math.floor((s.id - 96) / 8) * 5 : 0)) %
        stock.length
  ];
}
