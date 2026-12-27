// Each row defines a studio, printable commission, workshop controls and featured field.
export const studios = [
  [
    "Atlas",
    "Route design",
    "Draw a trail",
    "trail map",
    0,
    "A good route has a moment when the horizon goes missing. Leave a little room for the way back.",
    "Bends|How many times should the route change direction?|2|12",
    "Drift|Push the path away from the centre line.|5|95",
    "Stops|Mark the places where someone might stay a little longer.|2|9",
  ],
  [
    "Works",
    "Racing graphics",
    "Build a livery",
    "speed stripe",
    3,
    "At full speed the eye reads the stripe before the number. Stack narrow cuts against a wide block of colour.",
    "Stripes|Split the paint into parallel lanes.|3|22",
    "Rake|Lean the leading edge into the air.|0|60",
    "Weight|Choose how much paint to leave between the gaps.|10|96",
  ],
  [
    "Form",
    "Spatial design",
    "Plan a pavilion",
    "floor plan",
    1,
    "The first wall decides where the body turns. Leave a gap in the plan for a visitor to find the light.",
    "Bays|Divide the building into equal spans.|2|10",
    "Depth|Set the distance from the entrance to the back wall.|20|95",
    "Court|Open the middle of the building to the sky.|5|65",
  ],
  [
    "Signal",
    "Record label",
    "Cut a sleeve",
    "record sleeve",
    16,
    "The listening room is closed for the night. On the table, a sleeve holds the last trace of a set in a single spiral.",
    "Grooves|Set the number of turns on the sleeve.|4|35",
    "Flutter|Send a pulse across the vinyl.|1|24",
    "Phase|Slide the pulse along the groove.|0|360",
  ],
  [
    "Mode",
    "Runway",
    "Pleat the cloth",
    "textile print",
    2,
    "A fold walks half a beat behind the body. Let the first pleat catch the light and the last fall into shadow.",
    "Pleats|Gather the fabric in even folds.|4|26",
    "Sweep|Pull the hem to one side.|0|96",
    "Flare|Open the bottom of each fold.|5|95",
  ],
  [
    "Observatory",
    "Sky survey",
    "Chart an orbit",
    "orbital chart",
    15,
    "An orbit becomes visible only after you stack many nights together. Set the paths first and then drop the planets into place.",
    "Bodies|Draw a path for each body.|2|14",
    "Tilt|Turn each orbit away from the one before it.|0|90",
    "Eccentricity|Narrow the short axis of the paths.|5|88",
  ],
  [
    "Flora",
    "Botanical studio",
    "Grow a bloom",
    "flower study",
    18,
    "At the centre of the flower a small adjustment to one angle changes every petal that follows. Build a specimen from the inside out.",
    "Petals|Choose the number of petals in one ring.|4|32",
    "Reach|Stretch the tips away from the centre.|20|96",
    "Width|Let the petals overlap until the ground disappears.|4|64",
  ],
  [
    "Pictures",
    "Film production",
    "Frame a sequence",
    "storyboard",
    27,
    "The cut happens in the gap between two frames. Decide how much time to leave there and which side of the screen holds your subject.",
    "Shots|Set the length of the sequence.|2|9",
    "Horizon|Raise or lower the landscape in every frame.|10|90",
    "Travel|Move the subject across the sequence.|0|90",
  ],
  [
    "Type",
    "Type foundry",
    "Set a specimen",
    "type proof",
    13,
    "Read a word once for its sound and again for the shape it leaves on the page. Build a proof from the first initial.",
    "Lines|Stack the initial in an even column.|2|11",
    "Slant|Lean the letter towards its neighbour.|0|32",
    "Stretch|Pull the glyph wider across the measure.|20|95",
  ],
  [
    "Tide",
    "Ocean research",
    "Plot the swell",
    "wave chart",
    8,
    "The surface looks still when you stand far enough away. Move closer until you can count the crests and mark the smallest shifts.",
    "Sets|Stack the wave trains from bottom to top.|2|24",
    "Height|Lift the peaks above still water.|2|80",
    "Interval|Spread the crests apart.|15|86",
  ],
  [
    "Kiln",
    "Pottery",
    "Throw a vessel",
    "vessel profile",
    6,
    "Start with the foot. The clay must carry the shoulder and turn back in time to meet the rim.",
    "Foot|Set the width where the vessel meets the table.|12|80",
    "Shoulder|Push the wall out from inside the vessel.|5|94",
    "Mouth|Bring the rim in or leave it wide open.|8|86",
  ],
  [
    "Time",
    "Independent watches",
    "Set the dial",
    "dial drawing",
    21,
    "A dial has to give up the time at a glance. Cut the index first and leave enough air around the hands.",
    "Divisions|Engrave the outer minute track.|12|100",
    "Length|Draw the markers towards the centre.|2|62",
    "Hands|Choose the time shown on the dial in minutes after twelve.|0|719",
  ],
  [
    "Stage",
    "Stage lighting",
    "Focus the lights",
    "lighting plot",
    24,
    "Before the first entrance a cone of light marks an empty floor. Move two sources apart and watch the new colour where they cross.",
    "Fixtures|Hang the lamps along the top rail.|2|10",
    "Throw|Cross the beams on their way to the floor.|0|100",
    "Spread|Open the pool of light around each mark.|5|95",
  ],
  [
    "Relief",
    "Terrain studies",
    "Trace a summit",
    "contour print",
    7,
    "A ridge on paper is a collection of lines that almost meet. Change the distance between them to give the slope its weight.",
    "Levels|Choose the number of elevations to trace.|3|38",
    "Roughness|Break the ridge into smaller peaks.|0|48",
    "Offset|Move the summit away from the centre.|0|86",
  ],
].map(([title, label, cta, product, feature, intro, ...steps]) => ({
  title: String(title),
  label: String(label),
  cta: String(cta),
  product: String(product),
  feature: Number(feature),
  intro: String(intro),
  steps: steps.map((s) => {
    const [name, help, min, max] = String(s).split("|");
    return { name, help, min: Number(min), max: Number(max) };
  }),
}));
export const directions =
  `Dawn|fbd2a6|301f18|ff582a|First light|Leave the bottom edge dark. Put the first bright mark just above it.
Nitro|ddff35|12140e|fd5626|False start|Cut in just before the subject comes to rest.
Chalk|efece0|232724|fb4815|Dry ground|Leave a band of bare paper along the longest edge.
Echo|342355|ffd5fa|a48afa|Second voice|Repeat one contour a little further away.
Rouge|8e142a|fff3dd|f594a3|Velvet hour|Keep a little red in the deepest shadow.
Void|0d1021|dfedff|99c8ff|Night exposure|Let the small lights carry the picture.
Bud|ebffb6|0f402b|ff7659|Opening day|Begin with the tightest shape and unfold it slowly.
Cut|ff592d|171414|fffccd|Hard cut|Follow a crowded frame with one almost empty one.
Ink|181918|f2f1ec|b3fe51|Black letter|Leave enough white around the largest letter to read its silhouette.
Pool|b9f3ff|0c3451|ff6a50|Low water|Give the lower half of the image twice the weight.
Terra|f4bb8b|4d281f|bd3819|Warm stone|Hold the warmest part of the image against a cool margin.
Chrome|d7dbe5|12172c|4847fe|Reflected light|Find the second image in a polished edge.
Gel|280f35|ffde91|f853d0|Dress rehearsal|Cross two planes of light near the centre.
Pine|193b33|e9e5b7|8cff6d|Tree line|Let an irregular edge interrupt the straightest line.
Rose|ffd9ef|51173c|f33661|Last blush|Pull a single soft colour across the whole frame.
Deep|002cd4|fffbd3|80eaff|Blue hour|Keep the sharpest lines near the edge of the blue.
Mist|d7e9d8|162c26|ff4924|Soft focus|Let the far edge dissolve into the paper.
Heat|ffbc21|2b1a08|fa4510|High noon|Crop the shadow where it meets the edge.
Plum|451441|fcd5ff|c8fd6c|After dark|Give one small bright detail the entire stage.
Salt|fffef5|202529|0078ff|High key|Use the lightest tone for everything except the outline.`
    .split("\n")
    .map((row) => {
      const [name, paper, ink, accent, title, prompt] = row.split("|");
      return { name, paper: "#" + paper, ink: "#" + ink, accent: "#" + accent, title, prompt };
    });
