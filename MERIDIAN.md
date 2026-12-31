# Meridian

[Open the gallery](http://127.0.0.1:4512/meridian/) · [All websites](http://127.0.0.1:4512/sites.csv) · [Browse the scene directories](http://127.0.0.1:4512/directories/) · [Download the collection](http://127.0.0.1:4512/meridian.zip)

![Meridian gallery with rail travel, perfumery and lighthouses](evidence/meridian-index.jpg)

## Finding a section

Select a theme, programme and motion family. The last menu changes what opens when you click a card. Try [paper models across all themes](http://127.0.0.1:4512/meridian/?scene=lab-fold) or [all 2,000 rail editions](http://127.0.0.1:4512/meridian/?theme=1). The gallery stores the filters and page in the address, so you can return to a shortlist. Starred cards use local browser storage.

Select **48 scenes** on any card for the chapter picker and a per-site CSV. Each row has a standalone link and a link to the same chapter in the full scrolling site. Each theme also has its own 96,000-row directory to keep individual downloads manageable.

Three suggested starting points are [Sleeper](http://127.0.0.1:4512/meridian/sleeper-open-copper/), [Kickturn](http://127.0.0.1:4512/meridian/kickturn-hue-orchid/) and [Haven](http://127.0.0.1:4512/meridian/haven-press-ink/). Use the wheel, touch, arrow keys or chapter index. The pause control stops continuous movement. Reduced motion skips timed travel.

## Inventory

| Collection                                 | Website pages | Section positions | Sections per site |
| ------------------------------------------ | ------------: | ----------------: | ----------------: |
| [Flagships](evidence/flagships-build.json) |           120 |             2,514 |             20–22 |
| [Overture](evidence/overture-build.json)   |        12,000 |           360,000 |                30 |
| [Meridian](evidence/meridian-build.json)   |       120,000 |         5,760,000 |                48 |
| Combined                                   |       132,120 |         6,122,514 |             20–48 |

The baseline for this expansion is the first two collections. Other banks in this repository are excluded. Meridian is generated from 60 [subject themes](src/lib/meridian/themes.ts), five subjects per theme, 20 programme formats and 20 visual systems. The last two dimensions include ten existing and ten new choices each. Every edition has its own HTML page. Section positions use the parent site and a query parameter. JavaScript selects the requested chapter.

The sites share a Svelte player, component library and planning workflow. The counts describe addressable editions and positions. Many editions use related designs, and distinct pixels or chapter orders do not measure artistic quality.

## New studies

The 30 existing chapter roles are joined by 18 editable vector studies. Each study stores its last setting in this browser and exports a standalone SVG. The sketchbook export is animated. The study exports preserve the selected frame. The planner and prices are illustrative and do not submit reservations.

| Study           | Example                                                                                    |
| --------------- | ------------------------------------------------------------------------------------------ |
| Room map        | [Sleeper / Open / Copper](http://127.0.0.1:4512/meridian/sleeper-open-copper/?solo=07)     |
| Vanishing point | [Freehub / Night / Glacier](http://127.0.0.1:4512/meridian/freehub-night-glacier/?solo=07) |
| Director’s crop | [Slalom / Sketch / Orchid](http://127.0.0.1:4512/meridian/slalom-sketch-orchid/?solo=07)   |
| Moving horizon  | [Scarf / Studio / Soda](http://127.0.0.1:4512/meridian/scarf-studio-soda/?solo=07)         |
| Type specimen   | [Crema / Play / Solar](http://127.0.0.1:4512/meridian/crema-play-solar/?solo=07)           |
| Easing curves   | [Nibs / Frame / Onyx](http://127.0.0.1:4512/meridian/nibs-frame-onyx/?solo=07)             |
| Colour wheel    | [Vetiver / Form / Dune](http://127.0.0.1:4512/meridian/vetiver-form-dune/?solo=21)         |
| Split screen    | [Welt / Echo / Plasma](http://127.0.0.1:4512/meridian/welt-echo-plasma/?solo=20)           |
| Pattern loom    | [Patina / Film / Peach](http://127.0.0.1:4512/meridian/patina-film-peach/?solo=18)         |
| Maker’s seal    | [Inbetween / Tour / Ink](http://127.0.0.1:4512/meridian/inbetween-tour-ink/?solo=26)       |
| Light study     | [Cape / Matter / Lagoon](http://127.0.0.1:4512/meridian/cape-matter-lagoon/?solo=26)       |
| Counterweight   | [Carrier / Edit / Ember](http://127.0.0.1:4512/meridian/carrier-edit-ember/?solo=25)       |
| Contact sheet   | [Arch / Build / Ivory](http://127.0.0.1:4512/meridian/arch-build-ivory/?solo=31)           |
| Echo chamber    | [Pergola / Ink / Iris](http://127.0.0.1:4512/meridian/pergola-ink-iris/?solo=37)           |
| Plotter         | [Pumice / Late / Moss](http://127.0.0.1:4512/meridian/pumice-late-moss/?solo=34)           |
| Paper model     | [Jetty / Tell / Volt](http://127.0.0.1:4512/meridian/jetty-tell-volt/?solo=31)             |
| Flipbook        | [Ammonite / Hue / Rouge](http://127.0.0.1:4512/meridian/ammonite-hue-rouge/?solo=37)       |
| Proof sheet     | [Prism / Move / Cobalt](http://127.0.0.1:4512/meridian/prism-move-cobalt/?solo=34)         |

## Verification

- [Build inventory](evidence/meridian-build.json) records per-theme directory hashes, unique page hashes, order counts, expected slugs and chapter coverage.
- [ZIP64 report](evidence/meridian-package.json) records the file count, archive length and SHA-256 digest. Every archived member is compared with the file on disk.
- [Artwork check](evidence/meridian-art.json) compares the opening frame of all 120,000 editions at 96 × 96 in Chrome without text.
- [Keyboard walkthrough](evidence/meridian-walk.json) visits all 48 chapters on a sample of one site per theme, alternating desktop and mobile widths with reduced motion. It checks chapter keys, width, SVG updates, controls and footer links.
- [Motion check](evidence/meridian-live.json) samples all 20 motion families in Chrome, WebKit and Firefox, with forward scrolling, immediate reversal and chapter navigation.
- [Workflow check](evidence/meridian-flow.json) covers gallery filtering and pagination, favorites, CSV export, the sketchbook, 18 SVG exports, storage, PNG and itinerary downloads, invalid section handling and touch emulation.
- [Tests](src/lib/meridian/meridian.test.ts) cover catalog coverage, URL round trips, section order and Overture compatibility.

Browser sampling does not cover every chapter of every edition. These checks use automation and emulation. Physical devices, screen readers and individual creative reviews remain outside this evidence.

## Local build

Use Node with TypeScript stripping, pnpm, Python 3, installed Chrome and the Playwright Firefox and WebKit binaries. The build uses its own SvelteKit output folder and generates the release under the Git-ignored directory `build/offline/meridian-dist`. Keep personal files outside the generated release directory. Use a ZIP64-capable extractor for the download.

```sh
pnpm install --frozen-lockfile
pnpm exec vp test run
pnpm exec tsc --noEmit
node evidence/meridian-build.mjs
python3 -m http.server 4512 --bind 127.0.0.1 --directory build/offline/meridian-dist
```

Serve the extracted ZIP at the origin root on port 4512 to use the local CSV links. In a second terminal, refresh the reports with the following commands.

```sh
pnpm exec playwright-core install firefox webkit
node evidence/meridian-art.mjs
node evidence/meridian-walk.mjs
node evidence/meridian-live.mjs
node evidence/meridian-flow.mjs
pnpm exec vp fmt evidence/meridian-*.json
pnpm exec vp check
```

## Theme directory

- [Rail travel](http://127.0.0.1:4512/meridian/?theme=1) · Sleeper, Switch, Terminus, Overland, Express
- [Aviation](http://127.0.0.1:4512/meridian/?theme=2) · Airfoil, Glider, Apron, Rotor, Altitude
- [Spaceflight](http://127.0.0.1:4512/meridian/?theme=3) · Apogee, Payload, Reentry, Docking, Vantage
- [Bicycle design](http://127.0.0.1:4512/meridian/?theme=4) · Freehub, Peloton, Braze, Cadence, Spoke
- [Surf culture](http://127.0.0.1:4512/meridian/?theme=5) · Barrel, Foam, Fin, Pointbreak, Wax
- [Climbing](http://127.0.0.1:4512/meridian/?theme=6) · Crux, Arete, Chalk, Overhang, Traverse
- [Winter sports](http://127.0.0.1:4512/meridian/?theme=7) · Slalom, Powder, Piste, Nordic, Halfpipe
- [Running](http://127.0.0.1:4512/meridian/?theme=8) · Stride, Baton, Lap, Split, Endure
- [Basketball](http://127.0.0.1:4512/meridian/?theme=9) · Bounce, Arc, Pivoting, Netting, Baseline
- [Football culture](http://127.0.0.1:4512/meridian/?theme=10) · Scarf, Floodlit, Corner, Badge, Away
- [Tennis](http://127.0.0.1:4512/meridian/?theme=11) · Serve, Volley, Topspin, Deuce, Grass
- [Skateboarding](http://127.0.0.1:4512/meridian/?theme=12) · Ollie, Grind, Kickturn, Grip, Switchfoot
- [Coffee roasting](http://127.0.0.1:4512/meridian/?theme=13) · Crema, Blooming, Husk, Decant, Filter
- [Tea culture](http://127.0.0.1:4512/meridian/?theme=14) · Jade, Gaiwan, Steam, Sencha, Infuse
- [Baking](http://127.0.0.1:4512/meridian/?theme=15) · Leaven, Braid, Crackle, Flour, Laminate
- [Chocolate](http://127.0.0.1:4512/meridian/?theme=16) · Nibs, Temper, Praline, Bitter, Cacao
- [Orchards](http://127.0.0.1:4512/meridian/?theme=17) · Blossom, Graft, Cider, Bramley, Harvest
- [Spice markets](http://127.0.0.1:4512/meridian/?theme=18) · Saffron, Pepper, Clove, Cardamom, Anise
- [Perfumery](http://127.0.0.1:4512/meridian/?theme=19) · Vetiver, Neroli, Accord, Resin, Sillage
- [Floristry](http://127.0.0.1:4512/meridian/?theme=20) · Ikebana, Dahlia, Posy, Wreath, Reed
- [Furniture](http://127.0.0.1:4512/meridian/?theme=21) · Dovetail, Cantilever, Veneer, Sling, Trestle
- [Footwear](http://127.0.0.1:4512/meridian/?theme=22) · Welt, Lace, Tread, Upper, Insole
- [Eyewear](http://127.0.0.1:4512/meridian/?theme=23) · Temple, Acetate, Tint, Bridge, Focus
- [Jewellery](http://127.0.0.1:4512/meridian/?theme=24) · Bezel, Filigree, Carat, Inlay, Pearl
- [Leatherwork](http://127.0.0.1:4512/meridian/?theme=25) · Patina, Gusset, Awl, Buckle, Saddle
- [Bookbinding](http://127.0.0.1:4512/meridian/?theme=26) · Spine, Signature, Endpaper, Quire, Gilding
- [Comics](http://127.0.0.1:4512/meridian/?theme=27) · Panel, Balloon, Halftone, Splash, Margin
- [Animation craft](http://127.0.0.1:4512/meridian/?theme=28) · Inbetween, Onion, Loop, Cel, Timing
- [Stage design](http://127.0.0.1:4512/meridian/?theme=29) · Scrim, Wing, Blackout, Backdrop, Riser
- [Puppetry](http://127.0.0.1:4512/meridian/?theme=30) · Marionette, Shadow, Rod, Hinge, Mask
- [Costume](http://127.0.0.1:4512/meridian/?theme=31) · Cape, Collar, Pleat, Sequin, Silhouette
- [Circus arts](http://127.0.0.1:4512/meridian/?theme=32) · Diabolo, Hoop, Trapeze, Juggle, Ribbon
- [Instrument making](http://127.0.0.1:4512/meridian/?theme=33) · Reedwork, Bridgework, Bell, Bow, Resonator
- [Radio culture](http://127.0.0.1:4512/meridian/?theme=34) · Carrier, Static, Tuner, Aerial, Studio
- [Publishing](http://127.0.0.1:4512/meridian/?theme=35) · Masthead, Column, Edition, Proof, Insert
- [Wayfinding](http://127.0.0.1:4512/meridian/?theme=36) · Arrow, Pictogram, Marker, Junction, Exit
- [Bridge design](http://127.0.0.1:4512/meridian/?theme=37) · Arch, Stay, Truss, Pier, Span
- [Lighthouses](http://127.0.0.1:4512/meridian/?theme=38) · Fresnel, Keeper, Lantern, Headland, Watch
- [Canals](http://127.0.0.1:4512/meridian/?theme=39) · Sluice, Towline, Lockgate, Barge, Aqueduct
- [Public gardens](http://127.0.0.1:4512/meridian/?theme=40) · Pergola, Topiary, Rill, Alley, Bench
- [Desert landscapes](http://127.0.0.1:4512/meridian/?theme=41) · Erg, Mirage, Wadi, Playa, Barchan
- [Caves](http://127.0.0.1:4512/meridian/?theme=42) · Vault, Drip, Columnar, Grotto, Echoes
- [Volcanoes](http://127.0.0.1:4512/meridian/?theme=43) · Pumice, Obsidian, Fumarole, Caldera, Cinder
- [River systems](http://127.0.0.1:4512/meridian/?theme=44) · Meander, Oxbow, Rapids, Confluence, Tributary
- [Forest trails](http://127.0.0.1:4512/meridian/?theme=45) · Understory, Bark, Lichen, Clearing, Sapling
- [Island life](http://127.0.0.1:4512/meridian/?theme=46) · Jetty, Inlet, Lagooner, Causeway, Harbour
- [Insect worlds](http://127.0.0.1:4512/meridian/?theme=47) · Ocellus, Chrysalis, Thorax, Metallic, Antenna
- [Pollinators](http://127.0.0.1:4512/meridian/?theme=48) · Honeycomb, Nectar, Bumble, Moth, Waggle
- [Paleontology](http://127.0.0.1:4512/meridian/?theme=49) · Ammonite, Trackway, Amber, Imprint, Vertebra
- [Archaeology](http://127.0.0.1:4512/meridian/?theme=50) · Tessera, Sherd, Lintel, Hearth, Token
- [Conservation](http://127.0.0.1:4512/meridian/?theme=51) · Mend, Craquelure, Patch, Retouch, Cradle
- [Optics](http://127.0.0.1:4512/meridian/?theme=52) · Prism, Parabola, Lens, Reflection, Polar
- [Magnetism](http://127.0.0.1:4512/meridian/?theme=53) · North, Dipole, Ferrite, Solenoid, Fluxlines
- [Fluid dynamics](http://127.0.0.1:4512/meridian/?theme=54) · Vortex, Laminar, Eddy, Ripple, Jet
- [Renewable energy](http://127.0.0.1:4512/meridian/?theme=55) · Turbine, Solar, Tidal, Storage, Array
- [Interactive lighting](http://127.0.0.1:4512/meridian/?theme=56) · Chase, Dimmer, Pulse, Threshold, Haloed
- [Game design](http://127.0.0.1:4512/meridian/?theme=57) · Checkpoint, Maze, Tile, Quest, Respawn
- [Digital products](http://127.0.0.1:4512/meridian/?theme=58) · Cursor, Swipe, Toggle, Stack, Prompt
- [Data stories](http://127.0.0.1:4512/meridian/?theme=59) · Outlier, Trend, Range, Cluster, Axis
- [Future habitats](http://127.0.0.1:4512/meridian/?theme=60) · Pod, Atrium, Module, Terrace, Haven
