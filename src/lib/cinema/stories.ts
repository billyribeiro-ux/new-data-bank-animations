// Original one-line film treatments and the three images anchoring each story.
const treatments = [
  [
    "Deep space",
    `Afterlight|A station keeper watches the sun rise twice on the last day of her contract.|Service hatch|Second shadow|Departure burn
Red Relay|A courier on Mars receives a parcel signed by his future self.|Dust road|Wax seal|Unopened door
Ion Choir|Five silent satellites arrange themselves into the shape of a missing ship.|Empty orbit|Fifth antenna|Ghost hull
Cold Atlas|A cartographer finds a new continent on a planet made entirely of gas.|Storm belt|Survey pin|Shifting coast
Glass Moon|A mining family must decide which half of their fractured moon to call home.|Kitchen pane|Fault line|Last bridge
The Margin|A crew member left out of the flight log begins to disappear from photographs.|Crew portrait|Blank line|Fading face
Perihelion|A solar glider has one pass left to collect a message caught in a flare.|Gold foil|Hot wake|Signal core
North Star|An apprentice rotates the sky above a colony to keep a promise to a child.|False dawn|Control wheel|Fixed point
Zenith|Two pilots on opposite sides of a planet share the same view through a faulty visor.|Black glass|Shared horizon|First blink
Starling|An abandoned rescue drone learns to follow migrating space debris.|Bent wing|Silver flock|Return path
Umbra|A city in permanent eclipse wakes to a narrow ribbon of blue.|Street lamp|Blue slit|Crowded roof
Reentry|An astronaut brings back a stone that weighs less each time its story is told.|Landing field|Pocket scale|Empty palm
Sunward|A colony votes on whether to spend its last fuel chasing daylight.|Cold hall|Raised hands|Ignition
Dust Halo|A lost wedding ring leaves a luminous trail around an asteroid.|Cabin floor|Thin orbit|Golden arc
Exit Vector|A navigator draws an escape route through the one place her instruments cannot see.|Radar pit|Blind spot|White corridor
Pale Engine|A mechanic hears a heartbeat inside an engine shut down for fifty years.|Dry dock|Pulse meter|Open casing
Far Shore|The first person to reach a new world finds a lighthouse already working.|Landing legs|Rock shelf|Turning beam
Black Kite|A paper kite survives a voyage that destroyed every machine aboard.|Cargo net|Burnt console|Paper sail
The Visitor|An observatory receives a map showing its own roof from one metre above.|Brass lens|Folded map|Roof ladder
Last Orbit|An aging pilot has ninety minutes to teach a stranger the way back to Earth.|Empty seat|Flight chart|Blue crescent`,
  ],
  [
    "Oceanic",
    `Salt Memory|A diver uncovers a submerged village where the clocks still run.|Green stair|Church dial|Minute hand
Blue Hour|A ferry crosses a midnight channel that only appears once a year.|Wet pier|Blue channel|Other dock
The Sounder|A survey vessel records the echo of a mountain rising below its keel.|Cabin bulb|Ink trace|New peak
Kelp City|A runaway finds a whole community living in a drifting forest.|Torn raft|Green tunnel|Rope houses
Undertow|A lifeguard tracks a current that returns everything lost to the sea.|Watch tower|White rip|Old suitcase
Sea Glass|A child sorts a beach of glass fragments into a window onto another coast.|Pebble bank|Glass puzzle|Foreign surf
Deep Timer|A free diver experiences an entire winter in one breath.|Rope line|Snowfall|Air bubble
Black Tide|A fishing crew follows a tide so dark it hides the stars above them.|Deck lamp|Ink water|Blank sky
Driftwood|A boatbuilder recognizes the door of a vanished house floating offshore.|Wood shavings|Door latch|Empty inlet
Pressure|Two researchers in a sinking bell disagree about the direction of the surface.|Steel ring|Loose compass|Rising light
Littoral|A coastguard paints a new border on the rocks after every storm.|Paint tin|Storm surge|White line
Moon Pool|A swimming team discovers an impossible lane beneath the diving board.|Tiled floor|Dark lane|Open reef
Channel Six|A retired radio operator receives weather reports from a sunken ship.|Aerial wire|Static gap|Ship bell
Coral Crown|A reef grows overnight around the outline of a lost city.|Pink fan|Stone grid|Sleeping towers
Still Water|A rowing pair crosses a lake where every splash stays suspended in the air.|Wooden oar|Crystal drops|Frozen wake
Trawl|A net full of photographs sends three siblings searching for the same island.|Wet negatives|Three faces|Hidden cove
The Raft|A castaway trades objects with an unseen neighbour through a hole in the fog.|Plank floor|Drifting parcel|Parting mist
White Wake|A racing yacht chases a wake with no boat at its head.|Taut sail|White trail|Empty bow
Spring Tide|A flooded theatre opens its doors for one underwater performance.|Lobby mirror|Velvet seat|Diving mask
Bathysphere|A camera falls into a trench and films a second sky beneath the floor.|Loose cable|Abyss|Upside-down stars`,
  ],
  [
    "After dark",
    `Night Index|A hotel porter finds a key for a floor removed from every plan.|Front desk|Brass key|Hidden lift
Headlights|A night driver gives a lift to a passenger who knows every turn before it happens.|Wet road|Rear mirror|Wrong turn
No Vacancy|A roadside motel fills with people who have all lost the same hour.|Neon sign|Guest book|Stopped clock
Platform Zero|The last commuter waits for a train listed only in reflections.|Tile wall|Puddle|Silent doors
Night Bloom|A florist delivers black orchids to a different empty apartment every evening.|Market stall|Lift cage|Open balcony
The Usher|A cinema attendant recognizes a stranger in the front row of every old film.|Red aisle|Film grain|Turning head
Cold Neon|A sign repairer follows a trail of letters going dark across the city.|Tool belt|Dead letter|Final light
Meter Run|A taxi meter starts counting down the distance to a childhood memory.|Vinyl seat|Green digits|Old gate
North Exit|A detective follows footprints that end at the centre of a revolving door.|Marble lobby|Mud print|Glass circle
Room Tone|A hotel records one minute of silence and discovers a conversation between walls.|Tape spool|Thin wall|Moving needle
Sleeper|A train guard walks through the carriages and ages one year in each.|Blue uniform|Ticket punch|Silver hair
Red Signal|A cyclist stops at a traffic light that has been red for a decade.|Raincoat|Signal box|First green
The Courier|An overnight delivery comes with instructions to lose it before dawn.|Loading bay|Paper label|River bridge
Off Air|A presenter finishes her last broadcast while another version starts downstairs.|Studio glass|Red bulb|Second voice
Cinder Lane|A street photographer sees the same match burning in every frame.|Darkroom|Tiny flame|Back alley
Night Shift|A cleaner finds tomorrow's newspaper on a desk that nobody uses.|Empty office|Fresh ink|Dawn edition
Counterfeit|A portrait artist draws a witness whose face keeps changing.|Police lamp|Charcoal dust|New eyes
Midnight Sun|A rooftop party watches an artificial sunrise expose an empty city.|Roof garden|Orange glow|Bare streets
Crossfade|Two strangers trade shadows under a broken street lamp.|Street corner|Loose shadow|Daybreak
Underpass|A drummer follows the echo of his footsteps beneath a closed motorway.|Concrete arch|Echo trail|Chain gate`,
  ],
  [
    "Earthworks",
    `The Fold|A geologist sees a mountain range bend to follow a migrating herd.|Stone camp|Moving ridge|Herd trail
Ash Garden|A gardener returns to a volcanic island to find a forest made of glass.|Ash bed|Glass trunk|Green shoot
Yellow River|A prospector follows a ribbon of pollen across a dust plain.|Tin pan|Yellow stream|Wild hive
Ice Line|A climber finds a rope frozen inside a glacier before her expedition began.|Blue crevasse|Red rope|Old knot
Fault Atlas|A survey team watches the ink on its maps divide along a new fault.|Survey tent|Split paper|Rock shelf
Sand Clock|A desert town uses the shadow of a moving dune to measure a lifetime.|Mud wall|Dune crest|Short shadow
Stone Choir|A quarry worker arranges the rocks that vibrate after every blast.|Cut face|Loose stones|Dust cloud
Red Basin|A dry lake blooms for one afternoon and draws everyone back home.|Cracked bed|Scarlet field|Homeward line
The Cairn|A hiker dismantles a cairn and finds a message under every stone.|High pass|Paper slip|Last stone
Frost Map|Patterns on a window reveal a path across a frozen valley.|Cold room|Ice fern|Far ridge
Basalt|A mason finds an unfinished staircase deep inside a lava tube.|Black floor|Chisel mark|Top step
Loess|Two families search for a buried road beneath a field of windblown soil.|Wheat stubble|Wheel rut|Stone marker
Blue Mesa|A painter races the sunrise to capture a rock formation that turns invisible at noon.|Easel|Blue wall|Blank canvas
Plateau|A marathon runner discovers the horizon rising with every step.|Start flag|Long shadow|Steep sky
Snow Blind|A mountain guide navigates a whiteout by the smell of pine resin.|Snowfield|Broken branch|Cabin fire
Deep Time|A core sample contains a photograph of the scientists who extracted it.|Drill rig|Rock layers|Group portrait
Amber Lake|A naturalist pulls a drop of rain from a fossil and watches a storm form.|Amber chip|Water bead|Black cloud
Landslide|A town slides downhill so slowly that only the postman notices.|Front porch|Mailbox|Lower street
Flint|A spark from two stones illuminates a vanished campsite.|River bank|Orange spark|Tent rings
Wind Cave|A glider pilot follows an underground wind into a chamber wide as a valley.|Cliff edge|Narrow cleft|Hidden sky`,
  ],
  [
    "Living systems",
    `Root Signal|A botanist follows a distress call travelling through the roots under a city.|Planter|Fine root|Pavement crack
Bloom Cycle|A greenhouse keeper tends a flower that opens for exactly one second.|Glass roof|Closed bud|Single petal
Small Hours|A night camera reveals a colony of insects rebuilding a ruined model town.|Macro lens|Ant trail|Paper tower
Milkweed|A seed collector follows the last drifting seed of a vanished garden.|Cloth pouch|Silk tuft|Bare soil
The Swarm|A beekeeper wakes to find the hive spelling out a new address.|Wooden box|Living letters|Red door
Canopy|Two children cross a forest without touching the ground.|First branch|Leaf bridge|High nest
Orchid Code|An illustrator discovers a recurring map in the veins of rare flowers.|Field book|Purple vein|Island shape
Night Fern|A plant grows a new leaf for every secret told in the dark.|Window ledge|Furled tip|Green wall
Bird House|Migrating birds return to a town rebuilt entirely from memory.|Empty eaves|First feather|Familiar roof
Rain Tree|A desert farmer grows a tree whose fruit holds small weather systems.|Dry orchard|Clouded fruit|First rain
Hollow|A researcher lowers a camera into a tree and finds an inverted forest.|Bark seam|Dark shaft|Upside-down grove
The Gardeners|Two abandoned robots disagree about which weeds belong in a garden.|Iron gate|Wild stems|Blunt shears
Cold Seed|A seed vault warms for one night and releases a forgotten spring.|Steel shelves|Damp packet|New leaf
Antenna|A moth leads an engineer through a blackout to the only light still burning.|Power cut|Amber wing|Lit window
Fireflies|A village follows the last glowing insects away from a rising river.|Porch light|Green sparks|High ground
Silk Road|A weaver unspools a single thread that stretches across a continent.|Loom|White filament|Border post
Paper Hive|A paper conservator finds an entire library inside a wasp nest.|Work lamp|Grey shell|Tiny page
Water Lily|An old pond keeper pilots a leaf across a flooded greenhouse.|Potting bench|Floating leaf|Roof vent
The Orchard|A farmer discovers a different season on each side of a stone wall.|Apple crate|Frost line|Ripe branch
Pollen Drift|A city turns gold for a day when a distant forest flowers all at once.|City square|Golden dust|Far tree line`,
  ],
  [
    "Machine age",
    `Drift Motor|A mechanic builds an engine powered by missed departures.|Empty depot|Clock spring|Rolling wheels
Paper Pilot|A folded plane teaches an experimental aircraft how to land.|Desk edge|White wing|Runway lights
Brass Lung|A museum ventilator begins to breathe in time with its last visitor.|Display case|Brass valve|Clouded glass
The Seam|A tailor discovers that a sewing machine can stitch two streets together.|Cut fabric|Steel needle|Joined pavements
Cargo Cult|A port crane moves empty containers into a replica of a demolished home.|Dock lights|Steel walls|Front room
Clockwork|A watchmaker repairs a mechanism that controls the speed of a river.|Workbench|Escapement|Frozen rapids
Circuit Break|A technician traces a stubborn fault to a blinking light on a hill.|Panel door|Copper track|Remote beacon
Wax Cylinder|A collector finds a mechanical recording of tomorrow morning.|Wooden crate|Turning drum|Morning bell
The Printer|A press prints a different ending for every copy of the same book.|Ink roller|Last page|Binding thread
Flywheel|A mill keeps turning after the river changes course.|Empty channel|Iron spokes|Warm stone
Copper Rain|A radio builder catches metallic rain in a dish and assembles a receiver.|Tin roof|Copper drops|Aerial mast
Switchyard|A rail worker discovers an extra track laid by machines during the night.|Track plan|New switch|Silver rail
Hard Reset|A caretaker can save one memory before a machine city goes to sleep.|Power hall|Memory card|Last light
The Bellows|An organ restorer finds a wind tunnel hidden under a concert hall.|Balcony|Pipe mouth|Air shaft
Parcel Service|A sorting machine sends every letter in town to the same child.|Mailbag|Paper tide|Small hands
Rotor|A helicopter pilot searches for the source of a second shadow on the ground.|Open field|Twin discs|Still blade
Thread Count|A factory loom begins weaving portraits of people waiting outside.|Factory gate|Moving shuttle|Woven face
Carbon Copy|An office copier starts producing plans for buildings that only exist on paper.|Desk lamp|Black toner|Impossible floor
Tiny Giant|A miniature excavator digs up a model of its own factory.|Sand pile|Toy bucket|Buried roof
Final Assembly|The last worker on a production line receives a machine built to keep her company.|Empty line|Sealed crate|Two chairs`,
  ],
  [
    "Architecture",
    `Open Plan|An architect removes the walls of an apartment and finds a new room.|Bare floor|Chalk outline|Hidden ceiling
The Arcade|Every shop in a covered passage sells one item from the same lost suitcase.|Glass vault|Shop window|Leather handle
Sun Room|A conservatory follows the sun as it moves across a hospital roof.|Bedside chair|Moving glass|Warm tiles
Long Hall|A hotel corridor grows by one door each time the lights go out.|Number plate|Dark carpet|Extra door
The Annex|An archivist follows a staircase into an extension that was never built.|Floor plan|Narrow stair|Concrete shell
Concrete Bird|A city commissions a tower that lifts off the ground during storms.|Crane arm|Rising wall|Cloud base
Fifth Wall|A stage designer builds a room that changes shape when the audience leaves.|Painted flat|Empty seats|Moving corner
Atrium|Rain falls inside a museum whenever a visitor remembers home.|Stone floor|First drop|Indoor cloud
House Boat|An entire row of houses floats away on a spring tide.|Front garden|Rising water|Open channel
North Window|A window in a tower shows a different decade on every floor.|Lift doors|Square pane|Old skyline
Spiral Court|A ball rolls uphill through a public square and leads a child to its designer.|Paving stones|Red ball|Studio gate
The Gap|Two neighbours communicate through the last unbuilt space in a city.|Party wall|Narrow shaft|Folded note
Silent Wing|An acoustic engineer designs a library in which even footsteps disappear.|Reading desk|Soft stair|Open book
Roof Line|A chimney sweep discovers a street of small shops across the rooftops.|Brick stack|Slate road|Shop bell
The Model|A planning committee finds tiny inhabitants moving into its scale model.|Council hall|Paper facade|Small figure
Empty Quarter|A neighbourhood folds itself into a suitcase during a demolition survey.|Street sign|Folding block|Case lock
Night Pool|An abandoned swimming pool fills with reflections from nearby buildings.|Diving tower|Glass surface|Inverted city
Blue Stair|A night guard paints a staircase blue and wakes to a river flowing down it.|Paint brush|Wet step|Hallway stream
Twin Towers|Two office blocks slowly turn to face each other across a park.|Office desk|Revolving floor|Meeting point
Vaulted|A mason removes one brick and sees a sky full of unfinished arches.|Brick dust|Small gap|Floating ribs`,
  ],
  [
    "Human motion",
    `Last Lap|A runner races the shadow of a record set before the stadium closed.|Starting block|Long curve|Finish tape
Free Fall|A parachutist sees a second landscape unfold above the clouds.|Plane door|White sheet|High valley
The Pass|A cyclist takes an unmarked mountain road to finish a race abandoned decades ago.|Bent sign|Hairpin|Summit flag
Balance|A wire walker crosses a river while the banks slowly drift apart.|Rope anchor|Moving bank|Last step
One Breath|A swimmer counts the lengths of a pool that shrinks with every turn.|Lane rope|Wall tiles|Final stroke
High Bar|A gymnast sees an empty arena fill each time she swings upside down.|Chalk bowl|Silver bar|Crowded seats
Second Wind|A sailor chases a pocket of air through a motionless fleet.|Bare mast|Canvas ripple|Moving boat
Touchline|A groundskeeper follows a white line that leaves the football pitch.|Paint cart|Open gate|White trail
The Catch|A ball thrown over a wall returns from a game played twenty years earlier.|Back garden|Leather seam|Old glove
Fast Lane|A skater discovers a lane of ice running through a summer city.|Warm road|Frost line|Sharp turn
Footwork|Two dancers rehearse in rooms separated by a wall of thin paper.|Wood floor|Paper screen|Meeting hands
Backspin|A table tennis player catches a glimpse of the future in a spinning ball.|Green table|White arc|Frozen point
Pole Star|A vaulter aims for a mark that moves higher with every attempt.|Runway|Bending pole|High bar
Downhill|A skier follows a set of tracks through a summer meadow.|Dry grass|Two lines|Snow patch
The Lineup|A surfer waits for the wave that once carried her board out to sea.|Dark board|Swell|Foam crest
Bow String|An archer sends a letter across a valley on the last arrow of a tournament.|Folded note|Bent bow|Far target
The Relay|Four strangers carry a baton across a city without knowing the final destination.|Street corner|Open palm|Station steps
Long Jump|A school athlete lands in a sandpit on a distant beach.|White board|Sand spray|Ocean view
Breakaway|A rider escapes a peloton that has circled the same roundabout all day.|Moving wheels|Road island|Open road
Match Point|A tennis player faces an opponent visible only in the shadow of the net.|Empty court|Thin mesh|Second shadow`,
  ],
  [
    "Light studies",
    `Prism Room|A projectionist separates a beam of white light into seven different afternoons.|Lens cap|Colour fan|Sunlit room
Afterimage|A photographer follows the outline left by a flash across an empty field.|Black camera|Bright line|Distant tree
Gold Leaf|A restorer finds daylight sealed inside the frame of a painting.|Wood frame|Gold flake|Bright seam
Light Leak|A roll of damaged film reveals the same window in every photograph.|Film strip|Red stain|White square
The Negative|A printer develops a portrait in which the sitter is looking back at the studio.|Dark tray|Wet print|Camera reflection
Silver Dust|An eclipse leaves a layer of bright powder on every surface facing west.|Dark sun|Silver sill|Handprint
Ghost Lamp|A theatre lamp throws the shadow of a performance cancelled fifty years ago.|Empty stage|Bare bulb|Moving figure
Spectrum|A colour scientist finds a shade that changes the apparent size of a room.|Sample card|Painted wall|Distant door
Day For Night|A film crew shoots a night scene and cannot persuade the sun to rise again.|Slate board|Blue filter|Dark horizon
Thin Air|A laser beam reveals a staircase made of suspended dust.|Lab bench|Red line|Golden steps
Twin Flame|A lamp maker lights two candles with a flame that can only exist in one place.|Matchbox|Wax pool|Single glow
Dark Slide|A photographer opens a camera and finds a room on the other side of the lens.|Tripod|Open shutter|Tiny bed
Flash Point|A lightning photographer captures the same bolt on three separate nights.|Storm cloud|White branch|Triple print
Sun Dial|A child discovers a shadow that points toward the nearest lost thing.|Garden path|Thin shadow|Buried toy
White Balance|A colourist removes the blue from an old film and finds a second landscape beneath it.|Editing desk|Faded sky|Hidden hills
Lamp Black|A sign painter uses soot to trap the shadows of passing cars.|Street light|Black brush|Painted wheels
The Diffuser|A cloud of stage smoke takes the shape of the room that used to stand there.|Smoke jet|Soft wall|Old doorway
Rainbow End|A delivery rider follows a stripe of light reflected between office towers.|Bike mirror|Moving stripe|Glass bridge
Ultraviolet|A gallery technician discovers a second exhibition under a cleaning light.|White wall|Violet beam|Hidden frame
Borrowed Sun|Two villages take turns holding a mirror that keeps the valley warm.|Cold valley|Giant disc|Warm roofs`,
  ],
  [
    "Fables",
    `Paper Crown|A child wins a kingdom in a game and must return it before dinner.|Card table|Folded crown|Kitchen door
Lost Property|A station clerk finds an unclaimed summer in a battered suitcase.|Numbered shelf|Open case|Warm grass
The Tailor|A tailor makes a coat with pockets big enough to carry the weather home.|Cut cloth|Deep pocket|Tiny storm
Feather Tax|A village pays a toll of one feather for every dream that comes true.|Wooden booth|Wing tip|Full pillow
Little Giant|A giant shrinks each time someone tells a story about him.|High hill|Circle of chairs|Small shoes
The Locksmith|A locksmith makes a key for the space between two ticks of a clock.|Brass blank|Clock teeth|Still room
Ink River|A schoolchild spills ink on a map and watches a new river appear outside.|Wood desk|Black stain|New bridge
The Baker|A baker hides a sunrise inside the first loaf of the day.|Dark oven|Golden crust|Bright crumb
Moon Market|Traders set up stalls on the lake each time the moon is full.|Lantern rope|Round reflection|Floating stall
Tin Heart|A toy maker builds a clock that only runs when someone is listening.|Small gears|Listening ear|Turning hands
Window Seat|A passenger opens a train window and steps into a painted landscape.|Green seat|Open frame|Painted hill
The Collector|A traveller keeps all the doors she has ever closed in a small blue book.|Travel bag|Blue cover|Paper hinges
Wind Seller|A merchant sells a jar of wind to a town where the flags have never moved.|Market cart|Glass jar|Flying flag
Last Page|A librarian follows a trail of punctuation out of an unfinished story.|Book stack|Loose comma|Open street
Cloud Post|A postman delivers letters to houses built on passing clouds.|Red bag|Sky ladder|White porch
Small Change|A coin dropped into a well buys one extra minute for the entire village.|Stone rim|Copper disc|Still clock
Night Train|A conductor punches a hole in a paper ticket and finds a new star behind it.|Dark carriage|Ticket stub|Pinpoint star
The Bell|A bell buried under a garden rings each time a new flower opens.|Soil bed|Brass lip|Opening bud
Hidden Door|A chalk drawing on a wall becomes a doorway after the first rain.|Chalk stick|Wet brick|Open passage
A Good Return|A lost umbrella crosses the city to shelter its owner one last time.|Bus shelter|Open canopy|Familiar hand`,
  ],
];
export const genres = treatments.map((r) => r[0]);
export const stories = treatments.flatMap(([genre, rows], g) =>
  rows.split("\n").map((line) => {
    const [title, pitch, ...images] = line.split("|");
    return { title, pitch, images, genre, g };
  }),
);
