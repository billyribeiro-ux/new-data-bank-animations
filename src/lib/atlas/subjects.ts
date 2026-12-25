// Topics are editorial briefs. Each line contains a title and three motifs in story order.
const volumes = [
  [
    "Ocean",
    "Follow a line from the shore to open water",
    "Edge|Current|Depth",
    `Tide Line|Foam edge|Rip tide|Deep blue
Coral City|Reef wall|Fan coral|Night bloom
Kelp Forest|Holdfast|Green canopy|Sun column
High Water|Harbour steps|Flood mark|Moon pull
Pacific Drift|Floating seed|Glass buoy|Island shore
Blue Cave|Rock arch|Reflected light|Sea floor
Lighthouse|Granite base|Spiral stair|Beacon
Salt Flats|Brine pools|Crystal ridge|White horizon
Breaker|Offshore wind|Glass wall|White wash
Soundings|Chart line|Lead weight|Sea trench`,
  ],
  [
    "Space",
    "Move between scales too large to hold in a single frame",
    "Signal|Orbit|Beyond",
    `Lunar Dust|Mare|Crater rim|Terminator
Solar Wind|Sunspot|Plasma loop|Aurora
Red Planet|Basalt|Polar cap|Sand storm
Ring System|Ice grain|Orbital plane|Shepherd moon
Night Dome|Horizon|Star trail|Milky Way
Dark Matter|Gravity|Galaxy spin|Cosmic web
Transit|First contact|Silhouette|Last light
Comet Tail|Ice nucleus|Dust plume|Return path
Double Star|Primary|Companion|Shared centre
Observatory|Mirror|Dome slit|Deep field`,
  ],
  [
    "Architecture",
    "Read the building through the way it carries light",
    "Threshold|Room|Skyline",
    `Soft Concrete|Board lines|Cantilever|Light well
Red Brick|Running bond|Window arch|Chimney
Open Court|Gateway|Pool|Colonnade
Glass House|Steel frame|Corner joint|Reflections
Vault Lines|Spring point|Rib|Keystone
Timber Bay|Post|Brace|Roof truss
Blue Tile|Glaze|Repeating wall|Water channel
Museum Steps|Landing|Balustrade|Upper hall
Roof Garden|Parapet|Tree canopy|City edge
Night Office|Lift lobby|Lit window|Quiet floor`,
  ],
  [
    "Botany",
    "Find a whole landscape inside a handful of plants",
    "Root|Structure|Flower",
    `Fern Atlas|Fiddlehead|Frond|Spore
Orchid House|Air root|Labellum|Petal
Pine Study|Bark|Needle|Cone
Moss Island|Cushion|Green carpet|Capsule
Olive Grove|Twisted trunk|Silver leaf|Fruit
Lotus Lake|Floating pad|Pink cup|Seed pod
Garden Wall|Runner|Ivy leaf|Flower head
Wild Grass|Blade|Joint|Seed plume
Palm Shade|Trunk rings|Fan leaf|Shadow
Seed Library|Envelope|Husk|First shoot`,
  ],
  [
    "Food",
    "Trace an ingredient through the gestures of a kitchen",
    "Source|Technique|Table",
    `Rye Oven|Starter|Scored loaf|Dark crust
Citrus Table|Peel|Cut fruit|Pressed juice
Tea Steam|Loose leaf|Infusion|Warm cup
Udon Room|Flour|Hand cut|Broth
Bean Roast|Green bean|Roast drum|Crema
Fresh Pasta|Egg yolk|Thin sheet|Folded shape
Cacao Pod|Nib|Tempered bar|Clean break
Vine Tomato|Green stem|Seed pocket|Red sauce
Spice Route|Whole seed|Stone mill|Bright powder
Stone Fruit|Blossom|Orchard|Summer tart`,
  ],
  [
    "Material",
    "Consider what remains visible after a surface is finished",
    "Grain|Process|Finish",
    `Molten Glass|Furnace|Gather|Thin rim
Raw Clay|Wedged ball|Thrown wall|Glaze
Folded Steel|Cold sheet|Press brake|Edge
Ink Wash|Pigment|Wet paper|Dry edge
Paper Mill|Fibre|Screen|Deckle
Fired Enamel|Powder|Heat|Gloss
Cork Bark|Ridge|Sheet|Stopper
Oak Grain|Growth ring|Quarter cut|Wax
Blue Denim|Indigo|Twill|Faded seam
Cast Bronze|Wax model|Mould|Patina`,
  ],
  [
    "Transport",
    "Watch the small parts that make a long journey possible",
    "Departure|Motion|Arrival",
    `Sleeper Train|Platform|Cabin light|Dawn station
Cable Car|Pulley|High wire|Peak terminal
Metro Loop|Fare gate|Tunnel|Interchange
Paper Plane|Crease|Lift|Landing
Road Bike|Chainring|Spoke|Slipstream
Ferry Wake|Mooring|Bow wave|Harbour
Street Tram|Bell|Overhead wire|Curve
Airfield|Taxiway|Runway|Cloud break
Cargo Port|Container|Gantry|Open sea
Last Bus|Route number|Rainy glass|Depot`,
  ],
  [
    "Sport",
    "Break a familiar movement into three deliberate beats",
    "Set|Release|Finish",
    `Race Lane|Blocks|Stride|Tape
Green Court|Ball toss|Sweet spot|Baseline
Surf Line|Swell|Bottom turn|Spray
Half Pipe|Drop|Lip|Air
High Bar|Grip|Rotation|Dismount
Free Throw|Stance|Arc|Net
Sail Race|Start flag|Tack|Buoy
Climb Wall|Chalk|Reach|Top hold
Track Oval|Banking|Pursuit|Bell lap
Pool Tile|Dive|Turn|Touch`,
  ],
  [
    "Sound culture",
    "Look at the objects and rooms that shape a listening experience",
    "Source|Resonance|Room",
    `Tape Loop|Reel|Head|Splice
Needle Drop|Record sleeve|Groove|Label
Open Piano|Key|Hammer|String
Night Radio|Antenna|Tuning dial|Signal
Concert Hall|Balcony|Stage|Reflector
Horn Section|Valve|Coil|Bell
Drum Skin|Rim|Stick|Vibration
Field Mic|Wind shield|Cable|Recorder
Mix Desk|Input|Fader|Level meter
Pipe Organ|Pedal|Wind chest|Pipe`,
  ],
  [
    "Type",
    "Look closely at the marks that turn blank space into language",
    "Stroke|Measure|Page",
    `Bold Face|Stem|Counter|Weight
Italic Hand|Slope|Loop|Swash
Daily News|Masthead|Column|Caption
Shop Front|Stencil|Sign board|Painted name
Metal Type|Punch|Matrix|Type case
Road Signs|Arrow|Letter spacing|Route shield
Pocket Book|Margin|Folio|Running head
Pixel Grid|Bit|Glyph|Screen
Studio Seal|Monogram|Border|Impression
Handbill|Headline|Rule|Small print`,
  ],
  [
    "Weather",
    "Catch a change in the air before the light shifts again",
    "Stillness|Front|Aftermath",
    `First Rain|Cloud shelf|Drop|Pavement
Sea Fog|Cold layer|Low cloud|Soft edge
Heat Haze|Dry grass|Shimmer|Sunset
Ice Storm|Bare branch|Clear shell|Thaw
Snow Day|First flake|Drift|Footprint
Dust Wind|Gust|Red curtain|Settled sand
After Thunder|Flash|Cloud gap|Wet road
Cloud Bank|Cumulus|Tower|Anvil
Dew Point|Cool glass|Bead|Running drop
Trade Winds|Palm fan|Bent stem|Clear sky`,
  ],
  [
    "Terrain",
    "Change your point of view from a single stone to the horizon",
    "Ground|Relief|Distance",
    `Crater Lake|Pumice|Rim|Blue basin
Delta Map|Silt|Channel|River mouth
Ice Field|Crevasse|Moraine|Glacier toe
Dune Crest|Ripple|Slip face|Erg
Lava Flow|Fissure|Red river|Basalt
Canyon Wall|Layer|Cliff|River bend
High Plain|Tuft|Stone track|Plateau
Sea Stack|Rock pool|Pillar|Headland
Salt Dome|Mineral|Fold|Hill
Ridge Walk|Scree|Saddle|Summit`,
  ],
  [
    "Fashion",
    "Follow a garment from a flat pattern into motion",
    "Pattern|Construction|Silhouette",
    `Pleat Study|Fold line|Press|Swing
Rain Coat|Hood|Taped seam|Hem
Tailor Room|Chalk|Lapel|Button
Knit Loop|Yarn|Rib|Cuff
Running Shoe|Mesh|Lace|Sole
Silk Scarf|Print|Rolled edge|Knot
Leather Bag|Hide|Stitch|Strap
Wide Brim|Felt|Block|Ribbon
Work Jacket|Twill|Pocket|Collar
Stage Dress|Dart|Panel|Train`,
  ],
  [
    "Photography",
    "Follow a frame from the first decision to the final print",
    "Viewfinder|Exposure|Print",
    `Blue Hour|Last sun|Street light|Skyline
Film Strip|Leader|Frame|Contact sheet
Still Room|Backdrop|Side light|Shadow
Night Drive|Windscreen|Headlights|Long trail
Dark Room|Negative|Enlarger|Print tray
Close Focus|Lens|Droplet|Bokeh
Pinhole|Aperture|Inversion|Paper
Portrait Day|Key light|Catchlight|Profile
Mirror City|Facade|Window|Double image
Slow Shutter|Tripod|Waterfall|Mist`,
  ],
  [
    "Machines",
    "Open the casing and follow a chain of moving parts",
    "Source|Linkage|Output",
    `Watch Works|Spring|Escapement|Second hand
Water Mill|Race|Wheel|Millstone
Wind Farm|Blade|Rotor|Generator
Film Projector|Lamp|Gate|Lens
Bicycle Hub|Axle|Bearing|Flange
Steam Pump|Boiler|Piston|Rod
Loom Shuttle|Warp|Shuttle|Cloth
Lift Shaft|Cable|Counterweight|Cab
Print Roller|Ink plate|Cylinder|Sheet
Toy Robot|Winding key|Gear box|Step`,
  ],
  [
    "Light",
    "Pay attention to the point where light meets a surface",
    "Beam|Surface|Reflection",
    `Prism Room|White light|Glass edge|Spectrum
Lantern Walk|Wick|Paper shade|Glow
Window Noon|Sun|Blind|Stripe
Laser Line|Source|Mirror|Dot
Moon Pool|Ripple|Caustic|Wall
Neon Alley|Tube|Halo|Wet street
Light Leak|Film edge|Flare|Fade
Stage Spot|Barn door|Cone|Silhouette
Mirror Ball|Tile|Pin light|Moving star
Shadow Play|Cutout|Screen|Profile`,
  ],
  [
    "Technology",
    "Trace the journey of a signal through a physical interface",
    "Input|System|Feedback",
    `Circuit Map|Pad|Trace|Chip
Screen Test|Subpixel|Grid|Image
Sensor Array|Lens|Sample|Reading
Studio Keys|Switch|Keycap|Command
Flight Deck|Stick|Dial|Display
Scan Line|Beam|Raster|Afterglow
Optical Link|Pulse|Fibre|Receiver
Clock Speed|Quartz|Tick|Counter
Pattern Lab|Seed|Repeat|Output
Plotter Pen|Motor|Carriage|Path`,
  ],
  [
    "City",
    "Follow the changing rhythm of a street across the day",
    "Opening|Rush|After hours",
    `Market Lane|Shutter|Stall|Awning
River City|Embankment|Bridge|Water taxi
Cross Walk|Signal|Stripe|Footfall
Roof Lines|Antenna|Terrace|Skyline
Public Square|Bench|Fountain|Gathering
Library Hall|Desk|Stacks|Reading lamp
Night Shift|Clock in|Window light|First train
Corner Store|Door bell|Counter|Receipt
Stadium Row|Turnstile|Seat|Floodlight
Arcade Walk|Column|Arch|Shop window`,
  ],
  [
    "Wildlife",
    "Look for the small traces an animal leaves behind",
    "Habitat|Movement|Trace",
    `Swallow Flight|Roof nest|Wing tip|Swoop
Bee Garden|Hive|Flower|Pollen
Otter River|Bank|Dive|Ripple
Fox Trail|Den|Leap|Paw print
Butterfly Wing|Leaf|Scale|Flutter
Whale Song|Deep water|Fluke|Spout
Heron Pool|Reeds|Stance|Wake
Owl Night|Tree hollow|Feather|Silent wing
Penguin Ice|Colony|Slide|Track
Crane Dance|Marsh|Long leg|Wing spread`,
  ],
  [
    "Geometry",
    "Build a complex structure from one simple rule",
    "Mark|Relation|Pattern",
    `Circle Pack|Centre|Tangent|Cluster
Paper Cube|Square|Fold|Volume
Golden Coil|Point|Arc|Spiral
Wire Knot|Loop|Crossing|Tangle
Hex Field|Edge|Cell|Honeycomb
Bridge Truss|Node|Triangle|Span
Wave Grid|Period|Phase|Interference
Dot Matrix|Point|Row|Halftone
Star Map|Ray|Angle|Burst
Ribbon Twist|Strip|Half turn|Single surface`,
  ],
];
export const categories = volumes.map(([name]) => name);
export const subjects = volumes.flatMap(([category, intro, order, rows], sector) =>
  rows.split("\n").map((row, index) => {
    const [title, ...motifs] = row.split("|");
    return {
      title,
      motifs,
      category,
      intro,
      order: order.split("|"),
      sector,
      id: sector * 10 + index,
    };
  }),
);
