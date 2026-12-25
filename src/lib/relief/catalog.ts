import { places } from "./places";
import { cuts, wrap } from "./motion";
// Four stops, four separate observations. Stop order changes with the journey.
const journeys = [
  "First Light|Start in the half-light and follow the advancing edge of the sun.|0123|Find the first lit edge|Track a shadow across the slope|Frame the warmest surface|Look back into the glare",
  "Watercourse|Follow traces of water from the high ground to the shore.|2103|Find a channel|Mark the line of erosion|Trace a water stain|Look for a reflection",
  "Migration|Look for a route that a travelling animal might take.|3012|Choose a place to land|Find a natural corridor|Search for cover|Locate the next resting place",
  "Contour|Read the relief as a stack of lines on a map.|0213|Trace the base|Find the steepest climb|Draw a shoulder line|Flatten the view into bands",
  "Shadow Play|Let the dark parts of the landscape take the lead.|3120|Mark the deepest black|Find a moving silhouette|Compare two edges|Count the last bands of shade",
  "Blue Hour|Watch the warm colours drain from the horizon.|2301|Record the last gold|Find a purple midtone|Pick out the coolest shadow|Wait for a point of light",
  "Far Field|Study the way distance changes apparent size.|1320|Choose a distant marker|Frame it against a nearer shape|Remove the foreground|Recover a sense of scale",
  "Close Ground|Begin with texture and build a larger view from details.|1023|Pick a single grain|Follow a seam|Find a repeated surface|Compare it to the whole",
  "Storm Front|Read the approaching weather in small disturbances.|0321|Check the distant sky|Watch the surface darken|Mark the leading edge|Leave a gap for the clearing",
  "After Rain|Find the brief changes that follow a passing shower.|1230|Follow a wet edge|Compare wet and dry colour|Find a pool of light|Choose the last place to dry",
  "Deep Time|Reconstruct the landscape in four geological chapters.|2013|Identify the oldest layer|Mark a break in the strata|Look for fresh debris|Draw the next stage of erosion",
  "Night Watch|Follow a single light through a dark landscape.|3201|Find a gap in the clouds|Align it with the skyline|Trace a faint reflection|Return to darkness",
  "Echo Valley|Imagine the way a sound might travel through this space.|1032|Choose a point of origin|Find a reflecting wall|Measure the imagined delay|Let the last echo fade",
  "Crosswind|Use the movement of air to connect the four stops.|1302|Mark the exposed edge|Follow a streak of cloud|Find a pocket of still air|Face into the gust",
  "Mirror Path|Collect pairs of shapes on either side of an invisible axis.|0231|Draw the dividing line|Choose a shape above it|Find its double below|Break the symmetry",
  "Lost Trail|Work backwards from a destination to find the way in.|3210|Fix the end point|Identify a hidden crossing|Follow an interrupted line|Locate the original entrance",
  "Rising Tide|Imagine the ground slowly disappearing beneath the water.|0132|Draw the current shore|Mark a second waterline|Find the first island|Choose the last dry point",
  "Quiet Mile|Build a route from the spaces between landmarks.|3021|Choose an empty patch|Add a narrow interval|Measure a stretch of stillness|Leave the final frame open",
  "Outer Limit|Follow the edge where one material gives way to another.|1203|Find a broken boundary|Trace its longest curve|Identify a sharp change|Let the line vanish",
  "Sky Survey|Look up and use the skyline as a measuring instrument.|2130|Draw the lowest cloud|Locate a patch of clear sky|Measure the arc of light|Match a shape to the ground",
  "Wild Colour|Search the terrain for a four-colour palette.|2031|Choose the largest colour|Find a quiet neighbour|Add a sharp contrast|Select a tiny accent",
  "Parallel Lines|Look for the same direction at different scales.|0312|Draw a straight line|Repeat it at the horizon|Find a counterline|Mark the vanishing point",
  "Below Deck|Take the view of an expedition arriving by water.|3102|Plot the first sighting|Frame the approach|Mark a possible landing|Turn back towards open water",
  "Stone Archive|Imagine collecting specimens from an unfamiliar world.|2310|Choose a weathered fragment|Describe the surface|Compare the grain|Return it to its setting",
  "Long Exposure|Hold a steady point while the surrounding scene changes.|0123|Select a fixed anchor|Track the nearest motion|Trace a distant blur|Compare the first and last view",
  "Split Horizon|Test the composition with high and low horizons.|1320|Set a high skyline|Lower it to the centre|Fill the frame with sky|Restore a sliver of ground",
  "Sun Dial|Build a clock from the shadows of four natural forms.|0213|Choose the pointer|Estimate the morning mark|Find the shortest shadow|Trace the evening arc",
  "Return Flight|Use an aerial perspective to reconstruct the route home.|3201|Look down on the departure point|Bank above a turn|Follow the widest opening|Approach the original mark",
  "Weather Window|Build a sequence from four changes in visibility.|1230|Start behind a veil|Reveal a dark foreground|Open a clear middle distance|Expose the far edge",
  "Last Light|Hold the final view until the sun drops behind the terrain.|0321|Find a warm surface|Frame the sun between two edges|Follow the shrinking light|Hold a final silhouette",
];
export const routes = journeys.map((row, i) => {
  const [name, brief, order, ...cues] = row.split("|");
  return { i, name, brief, order: [...order].map(Number), cues };
});
// Minimum, step and measure are in the units of one stop.
const assignments = [
  "Location scout|scouting card|Access|Foot|Rail|Boat|Minutes|10|5|min",
  "Film unit|shot list|Lens|24 mm|50 mm|85 mm|Takes|1|1|takes",
  "Field press|print plan|Paper|Linen|Cotton|Kraft|Copies|5|5|prints",
  "Photo walk|contact sheet|Process|Chrome|Mono|Infrared|Exposures|2|2|frames",
  "Trail journal|notebook|Binding|Thread|Ring|Fold|Spreads|1|1|spreads",
  "Design lab|colour study|Medium|Gouache|Ink|Chalk|Swatches|2|1|colours",
  "Expedition|field schedule|Camp|Tent|Cabin|Lodge|Hours|1|1|hours",
  "Panorama|stitch plan|Camera|Wide|Normal|Tele|Tiles|3|1|tiles",
  "Residency|studio plan|Discipline|Print|Sculpture|Drawing|Days|1|1|days",
  "Animation|exposure sheet|Action|Drift|Hold|Sweep|Frames|12|12|frames",
  "Cartography|map index|Projection|Plan|Oblique|Profile|Contours|5|5|lines",
  "Archive|collection log|Record|Slide|Negative|Digital|Entries|2|2|records",
  "Art school|lesson card|Setting|Studio|Outdoor|Mobile|Minutes|5|5|min",
  "Light design|cue list|Fixture|Spot|Wash|Beam|Seconds|5|5|sec",
  "Magazine|page plan|Format|Digest|Folio|Broadsheet|Pages|2|2|pages",
  "Postcard club|mailing run|Finish|Matte|Foil|Gloss|Cards|5|5|cards",
  "Observatory|watch schedule|Optics|Naked eye|Binoculars|Scope|Minutes|10|5|min",
  "Architecture|site brief|Structure|Shelter|Pavilion|Tower|Studies|1|1|studies",
  "Field notes|writing brief|Voice|First person|Report|Letter|Words|50|50|words",
  "Art walk|gallery plan|Display|Wall|Table|Projection|Works|1|1|works",
  "Textile house|sample book|Weave|Plain|Twill|Satin|Samples|2|1|samples",
  "Sound walk|listening log|Perspective|Near|Far|Ambient|Minutes|2|2|min",
  "Cinema club|running order|Pace|Still|Slow|Fast|Seconds|15|15|sec",
  "Route study|trail map|Marker|Flag|Stone|Sign|Markers|1|1|markers",
  "Model studio|maquette brief|Material|Clay|Balsa|Card|Layers|3|1|layers",
  "Press room|edition slip|Process|Etching|Relief|Screen|Impressions|10|10|prints",
  "Poetry walk|verse plan|Form|Free verse|Couplets|Quatrains|Lines|4|4|lines",
  "Poster house|poster order|Size|A3|A2|A1|Posters|5|5|posters",
  "Travel desk|itinerary|Group|Solo|Pair|Collective|Nights|1|1|nights",
  "Survey flight|flight log|View|Nadir|Oblique|Horizon|Passes|1|1|passes",
];
export const studios = assignments.map((line, i) => {
  const [name, output, label, x, y, z, unit, min, step, suffix] = line.split("|");
  return { i, name, output, label, options: [x, y, z], unit, min: +min, step: +step, suffix };
});
export const pages = places.length * routes.length * studios.length;
export const chapterNames = [
  "Arrival",
  "Route",
  "Light",
  "Stop I",
  "Stop II",
  "Stop III",
  "Stop IV",
  "Medium",
  "Scale",
  "Notebook",
  "Itinerary",
  "Poster",
  "Departure",
];
export const serial = (id: number) => String(id + 1).padStart(6, "0");
export function edition(id: number) {
  const place = places[Math.floor(id / 900)];
  const route = routes[Math.floor(id / 30) % 30];
  const studio = studios[id % 30];
  const title = place.name + " · " + route.name + " · " + studio.name;
  const slug = serial(id) + "-" + title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const grade = wrap(place.seed + place.kind * 3 + route.i + studio.i * 3, 10);
  const variant = (route.i * 7 + studio.i + place.seed) % 10;
  const marks = route.order.map((k, j) => ({ title: place.stops[k], cue: route.cues[j], k }));
  return { place, route, studio, id, title, slug, grade, variant, marks };
}
export type Edition = ReturnType<typeof edition>;
export const link = (id: number) => "/relief/" + edition(wrap(id, pages)).slug + "/";
// One terrain block has 500,000 possible addresses. Each region uses
// only 9,000 routes × 13 scenes and never repeats a default motion.
export function shot(id: number, i: number) {
  const block = Math.floor(id / 9000);
  return block * 500000 + ((((id % 9000) * 13 + i) * 174113 + 10252) % 500000);
}
export const wipe = (id: number, i: number) => wrap((id * 12 + i) * 3863 + 82, cuts);
export const swatches = [
  "Honey",
  "Indigo",
  "Sky",
  "Ember",
  "Aurora",
  "Rose",
  "Orchid",
  "Silver",
  "Brass",
  "Coral",
];
export function itinerary(site: Edition, option: number, n: number) {
  const { studio: s, marks } = site;
  const stops = marks.map((m, i) => {
    const start = n * i;
    const label =
      s.suffix === "pages" || s.suffix === "frames"
        ? start + 1 + "–" + (start + n) + " " + s.suffix
        : s.suffix === "min" || s.suffix === "sec"
          ? start + "–" + (start + n) + " " + s.suffix
          : n + " " + s.suffix;
    return { ...m, label };
  });
  return { choice: s.options[option], total: 4 * n + " " + s.suffix, stops };
}
