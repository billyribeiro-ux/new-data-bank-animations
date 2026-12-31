# Festival

[Browse 2D](http://127.0.0.1:4516/festival/?medium=2D) · [Browse 3D](http://127.0.0.1:4516/festival/?medium=3D) · [All sites](http://127.0.0.1:4516/festival/) · [Offline ZIP](http://127.0.0.1:4516/festival.zip)

Festival is a set of 200 interactive motion exhibits. Each one opens on a different subject, then lets you direct the camera or drawing, edit the typography and colour, collect scenes and make a print. The sites are fictional design studies. No external accounts or services are required.

| [Roar · tiger conservation](http://127.0.0.1:4516/festival/roar/) | [Vinyl · turntable makers](http://127.0.0.1:4516/festival/vinyl/) |
| ----------------------------------------------------------------- | ----------------------------------------------------------------- |
| ![Animated tiger cover](evidence/festival-roar.jpg)               | ![Turntable model](evidence/festival-vinyl.jpg)                   |

## Start here

- Open [Roar](http://127.0.0.1:4516/festival/roar/) and scroll, swipe or use the arrow keys. The subject and title move inside a pinned viewport. The previous frame comes back when you reverse direction.
- Try the [print treatments](http://127.0.0.1:4516/festival/clack/?solo=21) and [camera finishes](http://127.0.0.1:4516/festival/focal/?solo=21). **Full** reopens a standalone scene in context. A standalone URL uses a two-digit position, for example `?solo=05`. The equivalent journey address uses `?chapter=5`.
- Open [kinetic type](http://127.0.0.1:4516/festival/delta/?chapter=27) to change tracking. [Set a poster title](http://127.0.0.1:4516/festival/focal/?chapter=15) and save a 1440 × 1800 PNG. The star saves the scene address. The gallery star saves an entire site. Both use storage in this browser.
- Select **Scenes** for the act list, CSV export and artwork reset. Scene 61 revisits your starred scenes. Scene 63 exports your current settings and saved addresses as JSON. The last scene offers replay and another site.
- [Site directory](http://127.0.0.1:4516/sites.csv) · [2D links](http://127.0.0.1:4516/2D.csv) · [3D links](http://127.0.0.1:4516/3D.csv). The gallery can export a filtered CSV for the current server. The bulk lists use port 4516.

## Scope

| Medium | Authored briefs | Sections per site | Addressable positions | Art                                            |
| ------ | --------------: | ----------------: | --------------------: | ---------------------------------------------- |
| 2D     |             100 |                64 |                 6,400 | [Illustration sheet](evidence/festival-2D.jpg) |
| 3D     |             100 |                64 |                 6,400 | [Model sheet](evidence/festival-3D.jpg)        |
| Total  |             200 |                64 |                12,800 | 200 subjects                                   |

The counts use the [2D briefs](src/lib/festival/ink.ts) and [3D briefs](src/lib/festival/solid.ts). A brief includes a name, topic, opening line and six storyboard cues. Palette swaps, settings and saved links contribute zero extra sites. Each site uses an opening act, six themed acts and a finale. Each act contains eight positions.

The sites share a [Svelte player](src/lib/festival/Feature.svelte), five desktop compositions, responsive phone framing, ten style presets, twenty palettes, [120 category direction notes](src/lib/festival/directions.ts), [16 image effects](src/lib/festival/motion.ts) and eight transition masks. The 64 positions reuse these components. The standalone and journey addresses both point to the same HTML page for each site.

## Theme directory

### 2D

**Wildlife**

[Roar — Tiger conservation](http://127.0.0.1:4516/festival/roar/) · [Yuzu — Red panda refuge](http://127.0.0.1:4516/festival/yuzu/) · [Fennec — Desert fox tracking](http://127.0.0.1:4516/festival/fennec/) · [Kuro — Black cat adoption](http://127.0.0.1:4516/festival/kuro/) · [Luna — Hare folklore](http://127.0.0.1:4516/festival/luna/) · [Sora — Mountain bear watch](http://127.0.0.1:4516/festival/sora/) · [Bao — Giant panda nursery](http://127.0.0.1:4516/festival/bao/) · [Bran — Highland cattle](http://127.0.0.1:4516/festival/bran/) · [Bramble — Hedgehog gardens](http://127.0.0.1:4516/festival/bramble/) · [Crown — Lion field camp](http://127.0.0.1:4516/festival/crown/)

**Birding**

[Kite — Toucan canopy walks](http://127.0.0.1:4516/festival/kite/) · [Wink — Owl night school](http://127.0.0.1:4516/festival/wink/) · [Rime — Penguin census](http://127.0.0.1:4516/festival/rime/) · [Crane — Wetland restoration](http://127.0.0.1:4516/festival/crane/) · [Rosé — Flamingo lagoon](http://127.0.0.1:4516/festival/rose/) · [Pip — Kingfisher river hides](http://127.0.0.1:4516/festival/pip/) · [Scarlet — Parrot rescue](http://127.0.0.1:4516/festival/scarlet/) · [Cinder — Raven mythology](http://127.0.0.1:4516/festival/cinder/) · [Gala — Peacock courtship](http://127.0.0.1:4516/festival/gala/) · [Sprig — Hummingbird routes](http://127.0.0.1:4516/festival/sprig/)

**Ocean**

[Moby — Whale listening station](http://127.0.0.1:4516/festival/moby/) · [Glide — Manta ray diving](http://127.0.0.1:4516/festival/glide/) · [Koi — Pond design](http://127.0.0.1:4516/festival/koi/) · [Abyss — Jellyfish aquarium](http://127.0.0.1:4516/festival/abyss/) · [Inky — Octopus intelligence](http://127.0.0.1:4516/festival/inky/) · [Nori — Sea turtle hatchery](http://127.0.0.1:4516/festival/nori/) · [Swell — Shark tagging](http://127.0.0.1:4516/festival/swell/) · [Coral — Seahorse sanctuaries](http://127.0.0.1:4516/festival/coral/) · [Pinch — Rock pool rambles](http://127.0.0.1:4516/festival/pinch/) · [Spiral — Fossil hunting](http://127.0.0.1:4516/festival/spiral/)

**Botany**

[Sol — Sunflower seed library](http://127.0.0.1:4516/festival/sol/) · [Dew — Tulip bulb farm](http://127.0.0.1:4516/festival/dew/) · [Blush — Rose breeding](http://127.0.0.1:4516/festival/blush/) · [Delta — Water lily garden](http://127.0.0.1:4516/festival/delta/) · [Spike — Cactus propagation](http://127.0.0.1:4516/festival/spike/) · [Ginkgo — Street tree archive](http://127.0.0.1:4516/festival/ginkgo/) · [Moss — Fern terrariums](http://127.0.0.1:4516/festival/moss/) · [Morel — Fungi forays](http://127.0.0.1:4516/festival/morel/) · [Silk — Orchid glasshouse](http://127.0.0.1:4516/festival/silk/) · [Lotus — Botanical printmaking](http://127.0.0.1:4516/festival/lotus/)

**Orchards**

[Zest — Citrus grove](http://127.0.0.1:4516/festival/zest/) · [Rouge — Apple cidery](http://127.0.0.1:4516/festival/rouge/) · [Plum — Stone fruit preserves](http://127.0.0.1:4516/festival/plum/) · [Oro — Pineapple plantation](http://127.0.0.1:4516/festival/oro/) · [Duo — Cherry picking](http://127.0.0.1:4516/festival/duo/) · [Berry — Strawberry patch](http://127.0.0.1:4516/festival/berry/) · [Soleil — Watermelon stand](http://127.0.0.1:4516/festival/soleil/) · [Lush — Avocado kitchen](http://127.0.0.1:4516/festival/lush/) · [Vino — Natural vineyard](http://127.0.0.1:4516/festival/vino/) · [Ruby — Pomegranate harvest](http://127.0.0.1:4516/festival/ruby/)

**Food**

[Ring — Doughnut counter](http://127.0.0.1:4516/festival/ring/) · [Melt — Gelato parlour](http://127.0.0.1:4516/festival/melt/) · [Stack — Burger diner](http://127.0.0.1:4516/festival/stack/) · [Lido — Wood fired pizza](http://127.0.0.1:4516/festival/lido/) · [Toast — Sourdough bakery](http://127.0.0.1:4516/festival/toast/) · [Maki — Sushi counter](http://127.0.0.1:4516/festival/maki/) · [Bento — Ramen alley](http://127.0.0.1:4516/festival/bento/) · [Sumi — Tea ceremony](http://127.0.0.1:4516/festival/sumi/) · [Drip — Filter coffee](http://127.0.0.1:4516/festival/drip/) · [Fête — Layer cake studio](http://127.0.0.1:4516/festival/fete/)

**Landscapes**

[Vulcan — Volcano observatory](http://127.0.0.1:4516/festival/vulcan/) · [Fjord — Glacier expeditions](http://127.0.0.1:4516/festival/fjord/) · [Mesa — Canyon geology](http://127.0.0.1:4516/festival/mesa/) · [Zenith — Solar eclipse tours](http://127.0.0.1:4516/festival/zenith/) · [Cirrus — Storm chasing](http://127.0.0.1:4516/festival/cirrus/) · [Oasis — Desert springs](http://127.0.0.1:4516/festival/oasis/) · [Summit — Alpine climbing](http://127.0.0.1:4516/festival/summit/) · [Terra — Volcanic islands](http://127.0.0.1:4516/festival/terra/) · [Echo — Cave exploration](http://127.0.0.1:4516/festival/echo/) · [Mirage — Salt flat racing](http://127.0.0.1:4516/festival/mirage/)

**Travel**

[Velo — Cycle courier](http://127.0.0.1:4516/festival/velo/) · [Flux — Electric tramway](http://127.0.0.1:4516/festival/flux/) · [Booster — Moon launch](http://127.0.0.1:4516/festival/booster/) · [Float — Airship charters](http://127.0.0.1:4516/festival/float/) · [Dash — Vintage road rally](http://127.0.0.1:4516/festival/dash/) · [Local — Steam railway](http://127.0.0.1:4516/festival/local/) · [Rove — Camper conversions](http://127.0.0.1:4516/festival/rove/) · [Drift — Kayak crossings](http://127.0.0.1:4516/festival/drift/) · [Zephyr — Biplane school](http://127.0.0.1:4516/festival/zephyr/) · [Dive — Submarine tours](http://127.0.0.1:4516/festival/dive/)

**Sport**

[Break — Surf forecast](http://127.0.0.1:4516/festival/break/) · [Pitch — Baseball club](http://127.0.0.1:4516/festival/pitch/) · [Ace — Clay court tennis](http://127.0.0.1:4516/festival/ace/) · [Hoop — Street basketball](http://127.0.0.1:4516/festival/hoop/) · [Lift — Hot air balloon race](http://127.0.0.1:4516/festival/lift/) · [Flip — Skatepark sessions](http://127.0.0.1:4516/festival/flip/) · [Glove — Boxing gym](http://127.0.0.1:4516/festival/glove/) · [Slalom — Alpine ski school](http://127.0.0.1:4516/festival/slalom/) · [Bull — Archery range](http://127.0.0.1:4516/festival/bull/) · [Fairway — Links golf](http://127.0.0.1:4516/festival/fairway/)

**Culture**

[Mask — Shadow theatre](http://127.0.0.1:4516/festival/mask/) · [Frame — Film restoration](http://127.0.0.1:4516/festival/frame/) · [Fold — Origami school](http://127.0.0.1:4516/festival/fold/) · [Post — Stamp collectors](http://127.0.0.1:4516/festival/post/) · [Beam — Lighthouse keepers](http://127.0.0.1:4516/festival/beam/) · [Tarot — Fortune card studio](http://127.0.0.1:4516/festival/tarot/) · [Time — Clockmakers](http://127.0.0.1:4516/festival/time/) · [Muse — Abstract painting](http://127.0.0.1:4516/festival/muse/) · [Quill — Letter writing club](http://127.0.0.1:4516/festival/quill/) · [Clack — Typewriter repairs](http://127.0.0.1:4516/festival/clack/)

### 3D

**Technology**

[Focal — Rangefinder cameras](http://127.0.0.1:4516/festival/focal/) · [Brick — Retro computing](http://127.0.0.1:4516/festival/brick/) · [Signal — Mobile hardware](http://127.0.0.1:4516/festival/signal/) · [Switch — Mechanical keyboards](http://127.0.0.1:4516/festival/switch/) · [Pixel — Handheld gaming](http://127.0.0.1:4516/festival/pixel/) · [Orbit — Satellite engineering](http://127.0.0.1:4516/festival/orbit/) · [Quartz — Lab timepieces](http://127.0.0.1:4516/festival/quartz/) · [Blink — Studio flash heads](http://127.0.0.1:4516/festival/blink/) · [Data — Modular servers](http://127.0.0.1:4516/festival/data/) · [Rover — Planetary robotics](http://127.0.0.1:4516/festival/rover/)

**Audio**

[Vinyl — Turntable makers](http://127.0.0.1:4516/festival/vinyl/) · [Bass — Loudspeaker cabinets](http://127.0.0.1:4516/festival/bass/) · [Solo — Vocal microphones](http://127.0.0.1:4516/festival/solo/) · [Rewind — Cassette culture](http://127.0.0.1:4516/festival/rewind/) · [Wave — Portable radios](http://127.0.0.1:4516/festival/wave/) · [Dub — Club mixing desks](http://127.0.0.1:4516/festival/dub/) · [Hush — Listening headphones](http://127.0.0.1:4516/festival/hush/) · [Pulse — Drum machines](http://127.0.0.1:4516/festival/pulse/) · [Spool — Master tape archive](http://127.0.0.1:4516/festival/spool/) · [Amp — Guitar amplification](http://127.0.0.1:4516/festival/amp/)

**Instruments**

[Snare — Drum workshops](http://127.0.0.1:4516/festival/snare/) · [Bell — Bell foundry](http://127.0.0.1:4516/festival/bell/) · [Keys — Electric piano](http://127.0.0.1:4516/festival/keys/) · [Pipe — Organ builders](http://127.0.0.1:4516/festival/pipe/) · [Tick — Metronome studio](http://127.0.0.1:4516/festival/tick/) · [Chime — Wind instruments](http://127.0.0.1:4516/festival/chime/) · [Disc — Cymbal smiths](http://127.0.0.1:4516/festival/disc/) · [Wood — Mallet percussion](http://127.0.0.1:4516/festival/wood/) · [Echoes — Concert megaphones](http://127.0.0.1:4516/festival/echoes/) · [Bongo — Hand percussion](http://127.0.0.1:4516/festival/bongo/)

**Vehicles**

[Jet — Supersonic aircraft](http://127.0.0.1:4516/festival/jet/) · [Cargo — Container shipping](http://127.0.0.1:4516/festival/cargo/) · [Haul — Freight trucking](http://127.0.0.1:4516/festival/haul/) · [Cab — City taxi museum](http://127.0.0.1:4516/festival/cab/) · [Rotor — Rescue helicopters](http://127.0.0.1:4516/festival/rotor/) · [Atlas — Earth movers](http://127.0.0.1:4516/festival/atlas/) · [Freight — Rail yard cranes](http://127.0.0.1:4516/festival/freight/) · [Metro — High speed trains](http://127.0.0.1:4516/festival/metro/) · [Probe — Deep space landers](http://127.0.0.1:4516/festival/probe/) · [Lifted — Quadcopter racing](http://127.0.0.1:4516/festival/lifted/)

**Architecture**

[Brut — Concrete architecture](http://127.0.0.1:4516/festival/brut/) · [Span — Suspension bridges](http://127.0.0.1:4516/festival/span/) · [Beacon — Radio towers](http://127.0.0.1:4516/festival/beacon/) · [Agora — Classical ruins](http://127.0.0.1:4516/festival/agora/) · [Zen — Pagoda carpentry](http://127.0.0.1:4516/festival/zen/) · [Loop — Observation wheels](http://127.0.0.1:4516/festival/loop/) · [Dwelling — Prefab housing](http://127.0.0.1:4516/festival/dwelling/) · [Forum — Stadium design](http://127.0.0.1:4516/festival/forum/) · [Arch — Aqueduct history](http://127.0.0.1:4516/festival/arch/) · [Helio — Wind power](http://127.0.0.1:4516/festival/helio/)

**Interiors**

[Lounge — Armchair upholstery](http://127.0.0.1:4516/festival/lounge/) · [Glow — Reading lamps](http://127.0.0.1:4516/festival/glow/) · [Shelf — Bookcase systems](http://127.0.0.1:4516/festival/shelf/) · [Nest — Stacking stools](http://127.0.0.1:4516/festival/nest/) · [Room — Coffee tables](http://127.0.0.1:4516/festival/room/) · [Arc — Floor lighting](http://127.0.0.1:4516/festival/arc/) · [Rest — Daybed atelier](http://127.0.0.1:4516/festival/rest/) · [Desk — Writing furniture](http://127.0.0.1:4516/festival/desk/) · [Breeze — Table fans](http://127.0.0.1:4516/festival/breeze/) · [Pane — Window studies](http://127.0.0.1:4516/festival/pane/)

**Kitchen & tools**

[Raku — Ceramic vessels](http://127.0.0.1:4516/festival/raku/) · [Steam — Stovetop kettles](http://127.0.0.1:4516/festival/steam/) · [Shot — Espresso machines](http://127.0.0.1:4516/festival/shot/) · [Cork — Wine decanters](http://127.0.0.1:4516/festival/cork/) · [Mill — Pepper grinders](http://127.0.0.1:4516/festival/mill/) · [Soup — Enamel cookware](http://127.0.0.1:4516/festival/soup/) · [Pour — Water filters](http://127.0.0.1:4516/festival/pour/) · [Whirl — Countertop blenders](http://127.0.0.1:4516/festival/whirl/) · [Nib — Fountain pens](http://127.0.0.1:4516/festival/nib/) · [Grind — Stone mortars](http://127.0.0.1:4516/festival/grind/)

**Wearables**

[Band — Signet rings](http://127.0.0.1:4516/festival/band/) · [Gem — Crystal cutting](http://127.0.0.1:4516/festival/gem/) · [Shade — Eyewear fitting](http://127.0.0.1:4516/festival/shade/) · [Hat — Millinery](http://127.0.0.1:4516/festival/hat/) · [Clutch — Leather bags](http://127.0.0.1:4516/festival/clutch/) · [Lace — Running shoes](http://127.0.0.1:4516/festival/lace/) · [Watch — Dive watches](http://127.0.0.1:4516/festival/watch/) · [Mist — Fragrance bottles](http://127.0.0.1:4516/festival/mist/) · [Lock — Travel trunks](http://127.0.0.1:4516/festival/lock/) · [Thread — Cotton weaving](http://127.0.0.1:4516/festival/thread/)

**Games**

[Knight — Chess clubs](http://127.0.0.1:4516/festival/knight/) · [Lucky — Dice casting](http://127.0.0.1:4516/festival/lucky/) · [Bowl — Tenpin leagues](http://127.0.0.1:4516/festival/bowl/) · [Rail — Pinball tables](http://127.0.0.1:4516/festival/rail/) · [Ringlet — Stacking toys](http://127.0.0.1:4516/festival/ringlet/) · [Solve — Wooden puzzles](http://127.0.0.1:4516/festival/solve/) · [Goal — Table football](http://127.0.0.1:4516/festival/goal/) · [Toss — Carnival games](http://127.0.0.1:4516/festival/toss/) · [Race — Slot car tracks](http://127.0.0.1:4516/festival/race/) · [Jack — Playground seesaws](http://127.0.0.1:4516/festival/jack/)

**Science**

[Lens — Microscopy](http://127.0.0.1:4516/festival/lens/) · [Scope — Astronomy club](http://127.0.0.1:4516/festival/scope/) · [Atom — Particle exhibits](http://127.0.0.1:4516/festival/atom/) · [Compass — Expedition tools](http://127.0.0.1:4516/festival/compass/) · [Gauge — Weather stations](http://127.0.0.1:4516/festival/gauge/) · [Watts — Power storage](http://127.0.0.1:4516/festival/watts/) · [Prism — Optics laboratory](http://127.0.0.1:4516/festival/prism/) · [Gyre — Fusion sculpture](http://127.0.0.1:4516/festival/gyre/) · [Sample — Field chemistry](http://127.0.0.1:4516/festival/sample/) · [Bot — Robotic companions](http://127.0.0.1:4516/festival/bot/)

## Implementation and limits

[Canvas 2D](src/lib/festival/illustrate.ts) draws the illustrated subjects from paths and shapes. [Three.js](src/lib/festival/model.ts) constructs the 3D objects from meshes, lights them with a studio environment and renders them through a perspective camera. The player loads only the renderer for the active medium. The 3D renderer is the largest lazy chunk, about 147 kB compressed in the verified build. Gallery thumbnails are WebP snapshots.

Pause holds time and pointer motion. Reduced motion suppresses automatic playback and snaps to whole scenes. If WebGL 2 is unavailable the player uses a static subject on a composited background. That fallback cannot reproduce camera or material edits. CSVs and solo links preserve the selected scene. Artwork preferences stay local to the origin and site. A PNG captures the frame.

## Verification

- [Build inventory](evidence/festival-build.json) checks each page against its brief, distinct HTML and image hashes, section address pairs and the ZIP against the original files.
- [Illustration probes](evidence/festival-2D.json) and [model probes](evidence/festival-3D.json) record a sampled pixel hash and opaque pixel count at the default pose, after elapsed time, at a later scroll position and at the control maximum.
- [Browser traversal](evidence/festival-audit.json) advances through every site with keyboard events in Chrome under reduced motion. Each site is assigned either a 390 × 844 or 1280 × 800 viewport. Each stop checks its live canvas, state, title, pixel coverage, standalone URL and overflow.
- [Playback checks](evidence/festival-live.json) cover live motion, pause, reverse scrolling and navigation on a sample in Chrome, Firefox and WebKit. Chrome also checks the gallery, downloads, stored settings and fallback. [Transition checks](evidence/festival-motion.json) compare nine positions in each forward and reverse gesture across all eight masks for Roar and Focal.
- Phone dimensions are browser emulation. No physical device or award evaluation is implied.

## Run locally

The integrated app serves `/festival/` under `pnpm exec vp dev`. For the local links in this guide, serve the isolated distribution. The source, 200 thumbnails and reports are tracked. The generated distribution and ZIP stay under the ignored build directory.

```sh
pnpm install --frozen-lockfile
node evidence/festival-build.mjs
python3 -m http.server 4516 --bind 127.0.0.1 --directory build/offline/festival-dist
```

Use a Node version with native TypeScript support and Python 3. Browser checks require Chrome and Playwright's Firefox and WebKit. After changing artwork, rerun `node evidence/festival-art.mjs illustrate` and `node evidence/festival-art.mjs model` before rebuilding. To verify the served release from another terminal run the following commands.

```sh
node evidence/festival-audit.mjs
node evidence/festival-live.mjs
node evidence/festival-motion.mjs
pnpm exec vp fmt evidence/festival-*.json
pnpm exec tsc --noEmit
pnpm exec vp test run
pnpm exec vp check
```
