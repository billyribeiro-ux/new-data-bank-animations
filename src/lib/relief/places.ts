// Fictional places, landmarks and travel notes. Each row corresponds to one terrain function.
const regions = [
  [
    "Glacier",
    "Listen for the sharp report of ice splitting in the morning sun.",
    "Frozen gate|Blue crevasse|Icefall|Terminal lake",
    "Vesper Ice|Pale Reach|White Lantern|Eira Passage|Mirror Tooth|Cobalt Run|Winter Horn|Crown Shelf|Silver Notch|Cold Meridian",
  ],
  [
    "Erg",
    "Wind redraws the tracks here before a traveller can look back.",
    "Ochre well|Singing dune|Slip face|Palm hollow",
    "Saffron Sea|Nacre Sands|Harun Drift|Dawn Caravan|Copper Veil|Lost Crescent|Cinder Oasis|Honey Ridge|Ember Gate|Kora Wells",
  ],
  [
    "Mesa",
    "The red wall is striped with the beds of a dozen vanished rivers.",
    "Dry wash|Painted slope|Capstone|River bend",
    "Owl Mesa|Brick Horizon|Ochre Bluff|Juniper Table|Red Arcade|Tall Shadow|Terra Alta|Coyote Bend|Stone Ladder|Garnet Steps",
  ],
  [
    "Karst",
    "Every isolated tower was once part of the same bed of limestone.",
    "Reed landing|Limestone arch|Twin pinnacles|Sinkhole pool",
    "Needle Bay|Jade Teeth|Crane Hollow|Silent Pagoda|Lotus Towers|Silk Channel|Misty Columns|Green Chamber|Bamboo Gate|Ivory Narrows",
  ],
  [
    "Caldera",
    "A dark ring of cooled lava holds a small and startlingly clear lake.",
    "Ash flats|Steam vent|Crater rim|Sulphur shore",
    "Orra Crater|Black Orchard|Smoky Ring|Tinder Crown|Fire Mouth|Coal Harbour|Basalt Rose|Pyre Island|Violet Ash|Burnt Copper",
  ],
  [
    "Basin",
    "All the streams pour into one hollow and disappear beneath the grass.",
    "Dry ford|Wind meadow|Rain pocket|Lower marsh",
    "Lumen Valley|Copper Hollow|Fox Basin|Amber Sink|Willow Fold|Otter Fen|Old Mill|Clover Reach|Pearl Valley|Southwind",
  ],
  [
    "Fjord",
    "Follow the cut of an ancient glacier to the deep water between the cliffs.",
    "Boat house|Hanging valley|Waterfall|Outer sound",
    "Northwake|Whale Sound|Lantern Fjord|Salt Tower|Otter Sound|Slate Gate|Cold Narrows|Kestrel Arm|Raven Depths|Herring Reach",
  ],
  [
    "Steppe",
    "The grass turns over in long waves well before the wind reaches the camp.",
    "Canvas camp|Feather grass|Herd path|Far well",
    "Gold Pasture|Wild Mare|Hawk Plain|Eastward|Lark Meadow|Grass Ocean|Tamarisk Run|Swift Hollow|Long Wind|Sage Plain",
  ],
  [
    "Basalt",
    "Count the sides of the columns where the old lava cooled into stone.",
    "Iron beach|Organ pipes|Hexagon court|Black strand",
    "Organ Shore|Iron Flutes|Flint Stacks|Coal Steps|Mallet Bay|Blue Anvil|Pillar Beach|Lava Choir|Hammer Wall|Forge Coast",
  ],
  [
    "Archipelago",
    "At low tide a string of pale sand connects five otherwise separate islands.",
    "Jetty|Sand link|Coral shelf|Outer island",
    "Soft Isles|Little Fleet|Pelican Key|Reef Lantern|Kite Atoll|Sea Buttons|Ivory Isles|White Shoal|Silver Strait|Tern Chain",
  ],
  [
    "Terraces",
    "Each flooded step carries a narrow slice of the sky.",
    "Stone sluice|Upper beds|Mirror steps|Spillway",
    "Pearl Stair|Rain Ladder|Sickle Hill|Rice Mirror|Folded Fields|Moon Rice|Paddy Row|Water Garden|Green Apron|Glass Acre",
  ],
  [
    "Badlands",
    "A maze of gullies opens into an amphitheatre of crumbling spires.",
    "Clay channel|Shale bridge|Sandstone fin|Dust bowl",
    "Scoria|Rose Gully|Bone Ridge|Clay Theatre|Jagged Mile|Fox Spine|Fossil Court|Sienna Scar|Painted Fork|Rust Chapel",
  ],
  [
    "Rift",
    "The shoulders of the valley have been drawing apart for ages.",
    "Fault scarp|Sloping block|Basement rock|Spring line",
    "Broken Arc|Two Walls|East Divide|Riven Lake|Tectonic Fold|Split Field|Flint Scar|Deep Seam|Open Stone|Fault Harbour",
  ],
  [
    "Salt shelf",
    "Brine pools leave pale bands along the old waterline.",
    "Mineral fan|Brine pool|Crystal lip|Salt mirror",
    "Milk Flats|Pink Shore|Chalk Plain|Saline Gate|Brine Star|White Current|Pale Desert|Pearl Pan|Crystal Sound|Snowless Bay",
  ],
  [
    "Icebergs",
    "The submerged ice lights up turquoise beneath each passing wave.",
    "Drift line|Ice keel|Seal ledge|Open lead",
    "Glass Fleet|Boreal Drift|Broken Floe|Berg Sound|White Islands|Sea Marble|Seal Channel|Iris Ice|Snow Convoy|Polar Reach",
  ],
  [
    "Jungle",
    "The last sunlight filters through three overlapping roofs of leaves.",
    "Root bridge|Fern wall|Upper canopy|River clearing",
    "Emerald Vein|Kapok Reach|Orchid Run|Glass Fern|Toucan Creek|Vine Hall|Lime Canopy|Rain Vault|Cacao Wild|Leaf Lantern",
  ],
  [
    "Spires",
    "Needles of rock cast a slow procession of shadows over the pass.",
    "Scree field|Stone needle|High saddle|Shadow gate",
    "Rookery|Nine Needles|Falcon Gate|Quartz Fingers|Lance Pass|Crown of Air|Arrow Hall|Bell Towers|Stone Forest|North Spire",
  ],
  [
    "Moraine",
    "Two ridges of loose stone trace the retreat of a glacier.",
    "Gravel spur|Boulder seam|Kettle lake|Old snout",
    "Boulder Lane|Granite Wake|Kettle Fold|Glacial Trace|North Cairn|Mica Ridge|Stone River|White Trail|Lake Thread|Lost Tongue",
  ],
  [
    "Delta",
    "The river fans into a dozen channels before it meets the sea.",
    "Silt bank|Reed bed|Heron bend|River mouth",
    "Copper Delta|Bird Foot|Blue Fan|Silt Garden|Egret Marsh|River Palm|Vein of Gold|Reed Harbour|Three Mouths|Heron Maze",
  ],
  [
    "Moon rock",
    "The sharp relief of the crater floor changes with the height of the sun.",
    "Landing plain|Ejecta field|Central peak|Far horizon",
    "Apogee|Orbital Drift|Umbra Field|Solstice Pit|Crescent Dust|Regolith|Sea of Bells|Dark Halo|Perigee|Tranquil Arc",
  ],
];
export const names = regions.map((r) => r[0]);
export const places = regions.flatMap(([region, description, stops, titles], kind) =>
  titles.split("|").map((name, j) => ({
    kind,
    seed: kind * 10 + j,
    region,
    name,
    description,
    stops: stops.split("|"),
  })),
);
