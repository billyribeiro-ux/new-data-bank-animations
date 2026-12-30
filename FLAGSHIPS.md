# Sakae Flagships

[Browse the collection](http://127.0.0.1:4510/flagships/) · [Download the site bundle](http://127.0.0.1:4510/flagships.zip) · [Open the section directory](http://127.0.0.1:4510/sections.csv)

![Three lead studies in the searchable gallery](evidence/flagships-index.jpg)

## Start with a subject

- [Apex](http://127.0.0.1:4510/flagships/apex/) opens on a single-seater. Change wing incidence, watch the wheels separate in Assembly and adjust the airflow illustration in Wind tunnel.
- [Aether](http://127.0.0.1:4510/flagships/aether/) follows a migration of glass forms. Build a sequence of camera angles in Shot list.
- [Maison](http://127.0.0.1:4510/flagships/maison/) studies a moving dress. Pick threads in Pattern loom and compare the atelier options.
- [Monolith](http://127.0.0.1:4510/flagships/monolith/) pairs an architectural model with a plan editor. Select occupied bays and price a drawing set.
- [Prismatic](http://127.0.0.1:4510/flagships/prismatic/) pairs kinetic type with a wordmark editor. Set a word and its weight, then save a project brief.

The gallery searches subjects, names, chapter titles and offers. Filter by discipline, star a shortlist and export the visible results as CSV. Open the chapter count on a card for the full list of sections. The links above and below use the local preview server on port 4510.

## How the experience works

Scroll, swipe or use the arrows to move a pinned stage. Scroll position drives the camera, model parts and text. A wheel reversal interrupts a transition. A single next-chapter move takes 1.23 seconds, and longer jumps take up to 1.82 seconds. Reduced motion skips the timed travel. Use Home or End to reach the opening or footer. The chapter index gives direct access to the full story and to each standalone page.

For example, [Apex chapter two](http://127.0.0.1:4510/flagships/apex/?chapter=2) plays within the story. [The standalone study](http://127.0.0.1:4510/flagships/apex/02/) opens just the film. The **Full site** link restores the same chapter. Every section has a standalone route. These routes share components and media.

Settings and favorites stay in local browser storage when available. A downloaded JSON brief contains the user's choices, notes and a concept estimate. Orders, reservations, seats and prices are illustrative. There is no backend, payment processing or inventory service. The airflow, material and motion studies are visual illustrations.

## What the numbers count

This collection has its own inventory, separate from the procedural editions elsewhere in the bank.

| Inventory                                                         |         Count |
| ----------------------------------------------------------------- | ------------: |
| Disciplines with ten projects each                                |            12 |
| Project briefs, site URLs and distinct chapter orders             |      120 each |
| Sites with 20, 21 and 22 chapters                                 | 34, 58 and 28 |
| Standalone chapter URLs                                           |         2,514 |
| Prerendered collection pages including the gallery and full sites |         2,635 |
| Distinct poster files                                             |           120 |
| Four-second discipline reels                                      |            12 |
| Sites with animated SVG sketch export                             |            98 |
| Sites with a dedicated sound chapter                              |            80 |

The 120 briefs share ten layout modes, twelve families of Three.js models, a timeline and a set of chapter components. The sites have different subjects, copy, controls, ordering and offers. Chapters include recurring interactions and three offer pages. The URL count measures reachable sections. It does not measure distinct animation techniques.

The reels use the lead model for each discipline. Each is a silent 768 × 480 H.264 file with 48 frames. The film control loads the clip as a local blob so it can seek on static servers without byte ranges. Sound is opt-in and uses short filtered noise cues. The gallery and WebGL fallback use 1024 × 720 renders. Field notes use images already in the bank.

## Verification

| Evidence                                                                                                             | What was checked                                                                                                                                              |
| -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Build](evidence/flagships-build.json)                                                                               | Expected site, role and position in every prerendered page, distinct orders, poster hashes, decoded frame counts and byte equality after extraction           |
| [Artwork](evidence/flagships-art.json)                                                                               | Distinct poster hashes and different pixels at the two control extremes for all 120 subjects                                                                  |
| [First viewport pass](evidence/flagships-browser.json) and [complementary pass](evidence/flagships-browser-alt.json) | Keyboard events, widths, setting, palette, offer, tier, quantity, price and linked footer at 390 × 844 and 1360 × 810, with reduced motion and WebGL disabled |
| [Live rendering](evidence/flagships-live.json)                                                                       | Two nonempty changing canvas samples and wheel reversal on the 12 discipline leads in Chromium and first five in WebKit and Firefox                           |
| [Workflows](evidence/flagships-flow.json)                                                                            | Chrome gallery, shortlist, CSV, deep links, video seeking, animated SVG, 12 studio interactions, saved selections and JSON exports                            |
| [Touch](evidence/flagships-touch.json)                                                                               | Forward and backward swipes on five leads in Chromium touch emulation with poster fallback                                                                    |
| [Unit tests](src/lib/flagships/flagships.test.ts)                                                                    | Site invariants, routes, restored and corrupt storage, estimate math and camera continuity                                                                    |

The browser checks use automation and emulated viewports. Physical phones, sustained GPU performance, screen reader behavior and editorial quality need separate review. The live timing samples measure browser callback intervals over a short window on this host. The renderer lowers resolution under sustained load. The lazy 3D bundle exceeds Vite's default 500 kB advisory threshold.

## Reproduce locally

Use the repository lockfile, Node with TypeScript stripping, pnpm, FFmpeg with ffprobe, Chrome and the Playwright Chromium, WebKit and Firefox binaries. The checked-in posters and clips allow a build without rerendering. To replace those assets from the geometry, run `node evidence/flagships-art.mjs` before building. Browser and GPU differences can change rendered pixels.

```sh
pnpm install --frozen-lockfile
pnpm exec vp test run
pnpm exec tsc --noEmit
node evidence/flagships-build.mjs
python3 -m http.server 4510 --bind 127.0.0.1 --directory build/offline/flagships-dist
```

The focused build uses an isolated SvelteKit project and writes the site, ZIP and CSV under `build/offline/flagships-dist`. For the extracted ZIP, run the same HTTP server in the extracted directory without the directory argument. Serve at the origin root. The local build folder is ignored by Git.

In a second terminal, run the following checks against that server. Set `FLAGSHIP_ROOT` to test another origin. The scripts refresh evidence in the repository.

```sh
node evidence/flagships-browser.mjs
FLAGSHIP_ALTERNATE=1 node evidence/flagships-browser.mjs
node evidence/flagships-live.mjs
node evidence/flagships-flow.mjs
node evidence/flagships-touch.mjs
pnpm exec vp fmt evidence/flagships-*.json
pnpm exec vp check
```

## Project directory

Each name opens the site. Each control links to its standalone section.

| Project                                                 | Discipline   | Subject                   | Chapters | Control                                                           |
| ------------------------------------------------------- | ------------ | ------------------------- | -------: | ----------------------------------------------------------------- |
| [Apex](http://127.0.0.1:4510/flagships/apex/)           | Motorsport   | Open-wheel prototype      |       20 | [Wing incidence](http://127.0.0.1:4510/flagships/apex/03/)        |
| [Vektor](http://127.0.0.1:4510/flagships/vektor/)       | Motorsport   | Endurance coupé           |       21 | [Tail lift](http://127.0.0.1:4510/flagships/vektor/03/)           |
| [Silt](http://127.0.0.1:4510/flagships/silt/)           | Motorsport   | Desert rally              |       21 | [Suspension travel](http://127.0.0.1:4510/flagships/silt/03/)     |
| [Moto](http://127.0.0.1:4510/flagships/moto/)           | Motorsport   | Electric motorcycle       |       20 | [Fork rake](http://127.0.0.1:4510/flagships/moto/03/)             |
| [Spoke](http://127.0.0.1:4510/flagships/spoke/)         | Motorsport   | Track bicycle             |       22 | [Crank phase](http://127.0.0.1:4510/flagships/spoke/02/)          |
| [Torque](http://127.0.0.1:4510/flagships/torque/)       | Motorsport   | Radial engine             |       20 | [Piston stroke](http://127.0.0.1:4510/flagships/torque/02/)       |
| [Chicane](http://127.0.0.1:4510/flagships/chicane/)     | Motorsport   | Circuit design            |       21 | [Bank angle](http://127.0.0.1:4510/flagships/chicane/04/)         |
| [Rim](http://127.0.0.1:4510/flagships/rim/)             | Motorsport   | Forged wheels             |       22 | [Spoke twist](http://127.0.0.1:4510/flagships/rim/05/)            |
| [Turbine](http://127.0.0.1:4510/flagships/turbine/)     | Motorsport   | Compressor study          |       20 | [Blade pitch](http://127.0.0.1:4510/flagships/turbine/02/)        |
| [Tarmac](http://127.0.0.1:4510/flagships/tarmac/)       | Motorsport   | Hill climb special        |       20 | [Splitter reach](http://127.0.0.1:4510/flagships/tarmac/04/)      |
| [Maison](http://127.0.0.1:4510/flagships/maison/)       | Fashion      | Couture in motion         |       21 | [Wind load](http://127.0.0.1:4510/flagships/maison/05/)           |
| [Bias](http://127.0.0.1:4510/flagships/bias/)           | Fashion      | Diagonal weaves           |       21 | [Bias angle](http://127.0.0.1:4510/flagships/bias/04/)            |
| [Fold](http://127.0.0.1:4510/flagships/fold/)           | Fashion      | Pleated paper silk        |       20 | [Pleat depth](http://127.0.0.1:4510/flagships/fold/02/)           |
| [Loop](http://127.0.0.1:4510/flagships/loop/)           | Fashion      | Jewellery in links        |       21 | [Link spacing](http://127.0.0.1:4510/flagships/loop/08/)          |
| [Husk](http://127.0.0.1:4510/flagships/husk/)           | Fashion      | Leather goods             |       20 | [Handle height](http://127.0.0.1:4510/flagships/husk/08/)         |
| [Veil](http://127.0.0.1:4510/flagships/veil/)           | Fashion      | Transparent layers        |       22 | [Layer offset](http://127.0.0.1:4510/flagships/veil/02/)          |
| [Lune](http://127.0.0.1:4510/flagships/lune/)           | Fashion      | Pearl atelier             |       21 | [Strand drop](http://127.0.0.1:4510/flagships/lune/03/)           |
| [Chroma](http://127.0.0.1:4510/flagships/chroma/)       | Fashion      | Optical frames            |       21 | [Bridge span](http://127.0.0.1:4510/flagships/chroma/05/)         |
| [Selvedge](http://127.0.0.1:4510/flagships/selvedge/)   | Fashion      | Woven tapes               |       21 | [Warp tension](http://127.0.0.1:4510/flagships/selvedge/02/)      |
| [Dial](http://127.0.0.1:4510/flagships/dial/)           | Fashion      | Mechanical timepieces     |       21 | [Bezel rotation](http://127.0.0.1:4510/flagships/dial/05/)        |
| [Monolith](http://127.0.0.1:4510/flagships/monolith/)   | Architecture | Concrete pavilion         |       20 | [Roof separation](http://127.0.0.1:4510/flagships/monolith/03/)   |
| [Stair](http://127.0.0.1:4510/flagships/stair/)         | Architecture | Vertical circulation      |       20 | [Riser height](http://127.0.0.1:4510/flagships/stair/03/)         |
| [Portico](http://127.0.0.1:4510/flagships/portico/)     | Architecture | Arcade restoration        |       21 | [Arch span](http://127.0.0.1:4510/flagships/portico/05/)          |
| [Grid](http://127.0.0.1:4510/flagships/grid/)           | Architecture | Modular housing           |       21 | [Bay setback](http://127.0.0.1:4510/flagships/grid/03/)           |
| [Eaves](http://127.0.0.1:4510/flagships/eaves/)         | Architecture | Timber retreat            |       21 | [Roof pitch](http://127.0.0.1:4510/flagships/eaves/04/)           |
| [Span](http://127.0.0.1:4510/flagships/span/)           | Architecture | Pedestrian bridge         |       22 | [Cable sag](http://127.0.0.1:4510/flagships/span/04/)             |
| [Fenestra](http://127.0.0.1:4510/flagships/fenestra/)   | Architecture | Building envelopes        |       20 | [Louvre angle](http://127.0.0.1:4510/flagships/fenestra/03/)      |
| [Courtyard](http://127.0.0.1:4510/flagships/courtyard/) | Architecture | Brick bathhouse           |       21 | [Court width](http://127.0.0.1:4510/flagships/courtyard/06/)      |
| [Oculus](http://127.0.0.1:4510/flagships/oculus/)       | Architecture | Civic rotunda             |       21 | [Aperture](http://127.0.0.1:4510/flagships/oculus/02/)            |
| [Contour](http://127.0.0.1:4510/flagships/contour/)     | Architecture | Landscape studio          |       21 | [Terrace rise](http://127.0.0.1:4510/flagships/contour/04/)       |
| [Aether](http://127.0.0.1:4510/flagships/aether/)       | Film         | A glass migration         |       21 | [Flock radius](http://127.0.0.1:4510/flagships/aether/05/)        |
| [Strata](http://127.0.0.1:4510/flagships/strata/)       | Film         | Geological memory         |       22 | [Fault displacement](http://127.0.0.1:4510/flagships/strata/04/)  |
| [Umbra](http://127.0.0.1:4510/flagships/umbra/)         | Film         | Solar eclipse             |       20 | [Occultation](http://127.0.0.1:4510/flagships/umbra/02/)          |
| [Drift](http://127.0.0.1:4510/flagships/drift/)         | Film         | Signals at sea            |       22 | [Current strength](http://127.0.0.1:4510/flagships/drift/05/)     |
| [Reed](http://127.0.0.1:4510/flagships/reed/)           | Film         | Wind across a marsh       |       22 | [Gust speed](http://127.0.0.1:4510/flagships/reed/04/)            |
| [Parallax](http://127.0.0.1:4510/flagships/parallax/)   | Film         | A tunnel of frames        |       20 | [Vanishing point](http://127.0.0.1:4510/flagships/parallax/04/)   |
| [Ember](http://127.0.0.1:4510/flagships/ember/)         | Film         | After the fire            |       21 | [Convection](http://127.0.0.1:4510/flagships/ember/03/)           |
| [Shoal](http://127.0.0.1:4510/flagships/shoal/)         | Film         | A school in flight        |       22 | [School spread](http://127.0.0.1:4510/flagships/shoal/04/)        |
| [Aeon](http://127.0.0.1:4510/flagships/aeon/)           | Film         | Time in orbit             |       20 | [Orbital tilt](http://127.0.0.1:4510/flagships/aeon/02/)          |
| [Spore](http://127.0.0.1:4510/flagships/spore/)         | Film         | Microscopic cinema        |       20 | [Release radius](http://127.0.0.1:4510/flagships/spore/05/)       |
| [Kernel](http://127.0.0.1:4510/flagships/kernel/)       | Technology   | Modular computing         |       22 | [Layer gap](http://127.0.0.1:4510/flagships/kernel/03/)           |
| [Relay](http://127.0.0.1:4510/flagships/relay/)         | Technology   | Satellite links           |       21 | [Dish elevation](http://127.0.0.1:4510/flagships/relay/03/)       |
| [Raster](http://127.0.0.1:4510/flagships/raster/)       | Technology   | Imaging sensors           |       21 | [Scan depth](http://127.0.0.1:4510/flagships/raster/03/)          |
| [Tactile](http://127.0.0.1:4510/flagships/tactile/)     | Technology   | Input devices             |       22 | [Key travel](http://127.0.0.1:4510/flagships/tactile/02/)         |
| [Stack](http://127.0.0.1:4510/flagships/stack/)         | Technology   | Cloud operations          |       20 | [Worker spread](http://127.0.0.1:4510/flagships/stack/04/)        |
| [Rotor](http://127.0.0.1:4510/flagships/rotor/)         | Technology   | Aerial mapping            |       20 | [Rotor tilt](http://127.0.0.1:4510/flagships/rotor/05/)           |
| [Vector](http://127.0.0.1:4510/flagships/vector/)       | Technology   | Spatial audio             |       22 | [Cone excursion](http://127.0.0.1:4510/flagships/vector/02/)      |
| [Cache](http://127.0.0.1:4510/flagships/cache/)         | Technology   | Portable storage          |       20 | [Sleeve offset](http://127.0.0.1:4510/flagships/cache/03/)        |
| [Matrix](http://127.0.0.1:4510/flagships/matrix/)       | Technology   | Robotic joints            |       20 | [Arm reach](http://127.0.0.1:4510/flagships/matrix/03/)           |
| [Beacon](http://127.0.0.1:4510/flagships/beacon/)       | Technology   | Sensor network            |       22 | [Signal range](http://127.0.0.1:4510/flagships/beacon/03/)        |
| [Prismatic](http://127.0.0.1:4510/flagships/prismatic/) | Studios      | Independent design office |       20 | [Refraction](http://127.0.0.1:4510/flagships/prismatic/03/)       |
| [Offset](http://127.0.0.1:4510/flagships/offset/)       | Studios      | Print and type            |       22 | [Registration](http://127.0.0.1:4510/flagships/offset/03/)        |
| [Bracket](http://127.0.0.1:4510/flagships/bracket/)     | Studios      | Digital products          |       21 | [Panel depth](http://127.0.0.1:4510/flagships/bracket/04/)        |
| [Voxel](http://127.0.0.1:4510/flagships/voxel/)         | Studios      | Spatial identities        |       20 | [Grid displacement](http://127.0.0.1:4510/flagships/voxel/04/)    |
| [Typecast](http://127.0.0.1:4510/flagships/typecast/)   | Studios      | Lettering studio          |       21 | [Letter width](http://127.0.0.1:4510/flagships/typecast/04/)      |
| [Facet](http://127.0.0.1:4510/flagships/facet/)         | Studios      | Image direction           |       22 | [Shard angle](http://127.0.0.1:4510/flagships/facet/03/)          |
| [Banner](http://127.0.0.1:4510/flagships/banner/)       | Studios      | Campaign workshop         |       21 | [Ribbon bend](http://127.0.0.1:4510/flagships/banner/05/)         |
| [Marque](http://127.0.0.1:4510/flagships/marque/)       | Studios      | Symbol workshop           |       21 | [Stroke slant](http://127.0.0.1:4510/flagships/marque/04/)        |
| [Moiré](http://127.0.0.1:4510/flagships/moire/)         | Studios      | Motion practice           |       22 | [Grid rotation](http://127.0.0.1:4510/flagships/moire/02/)        |
| [Folio](http://127.0.0.1:4510/flagships/folio/)         | Studios      | Editorial design          |       20 | [Page fan](http://127.0.0.1:4510/flagships/folio/04/)             |
| [Essence](http://127.0.0.1:4510/flagships/essence/)     | Beauty       | Botanical perfume         |       21 | [Cap lift](http://127.0.0.1:4510/flagships/essence/04/)           |
| [Nacre](http://127.0.0.1:4510/flagships/nacre/)         | Beauty       | Skin luminiser            |       21 | [Lid rotation](http://127.0.0.1:4510/flagships/nacre/03/)         |
| [Ritual](http://127.0.0.1:4510/flagships/ritual/)       | Beauty       | Cleansing bars            |       21 | [Bar spacing](http://127.0.0.1:4510/flagships/ritual/05/)         |
| [Satin](http://127.0.0.1:4510/flagships/satin/)         | Beauty       | Lip colour                |       21 | [Bullet height](http://127.0.0.1:4510/flagships/satin/03/)        |
| [Dew](http://127.0.0.1:4510/flagships/dew/)             | Beauty       | Facial serum              |       22 | [Pipette lift](http://127.0.0.1:4510/flagships/dew/02/)           |
| [Palm](http://127.0.0.1:4510/flagships/palm/)           | Beauty       | Body wash                 |       20 | [Pump travel](http://127.0.0.1:4510/flagships/palm/03/)           |
| [Smudge](http://127.0.0.1:4510/flagships/smudge/)       | Beauty       | Powder pigments           |       21 | [Compact hinge](http://127.0.0.1:4510/flagships/smudge/04/)       |
| [Flora](http://127.0.0.1:4510/flagships/flora/)         | Beauty       | Fragrance discovery       |       22 | [Petal opening](http://127.0.0.1:4510/flagships/flora/03/)        |
| [Silica](http://127.0.0.1:4510/flagships/silica/)       | Beauty       | Hand care                 |       20 | [Tube compression](http://127.0.0.1:4510/flagships/silica/02/)    |
| [Tonic](http://127.0.0.1:4510/flagships/tonic/)         | Beauty       | Hair oils                 |       21 | [Vial height](http://127.0.0.1:4510/flagships/tonic/04/)          |
| [Pace](http://127.0.0.1:4510/flagships/pace/)           | Sport        | Track running             |       22 | [Lane separation](http://127.0.0.1:4510/flagships/pace/03/)       |
| [Arc](http://127.0.0.1:4510/flagships/arc/)             | Sport        | Basketball camp           |       21 | [Shot height](http://127.0.0.1:4510/flagships/arc/04/)            |
| [Serve](http://127.0.0.1:4510/flagships/serve/)         | Sport        | Tennis practice           |       21 | [Racket angle](http://127.0.0.1:4510/flagships/serve/02/)         |
| [Crest](http://127.0.0.1:4510/flagships/crest/)         | Sport        | Surf school               |       22 | [Board roll](http://127.0.0.1:4510/flagships/crest/04/)           |
| [Summit](http://127.0.0.1:4510/flagships/summit/)       | Sport        | Climbing gym              |       21 | [Wall overhang](http://127.0.0.1:4510/flagships/summit/04/)       |
| [Velvet](http://127.0.0.1:4510/flagships/velvet/)       | Sport        | Velodrome club            |       21 | [Track banking](http://127.0.0.1:4510/flagships/velvet/04/)       |
| [Flight](http://127.0.0.1:4510/flagships/flight/)       | Sport        | Badminton club            |       22 | [Feather flare](http://127.0.0.1:4510/flagships/flight/03/)       |
| [Paddle](http://127.0.0.1:4510/flagships/paddle/)       | Sport        | Coastal rowing            |       21 | [Oar sweep](http://127.0.0.1:4510/flagships/paddle/02/)           |
| [Lineup](http://127.0.0.1:4510/flagships/lineup/)       | Sport        | Football tactics          |       20 | [Formation depth](http://127.0.0.1:4510/flagships/lineup/03/)     |
| [Powder](http://127.0.0.1:4510/flagships/powder/)       | Sport        | Freestyle skiing          |       22 | [Ski spread](http://127.0.0.1:4510/flagships/powder/05/)          |
| [Cove](http://127.0.0.1:4510/flagships/cove/)           | Travel       | Island guesthouse         |       21 | [Tide height](http://127.0.0.1:4510/flagships/cove/05/)           |
| [Taiga](http://127.0.0.1:4510/flagships/taiga/)         | Travel       | Forest cabins             |       21 | [Forest density](http://127.0.0.1:4510/flagships/taiga/03/)       |
| [Caravan](http://127.0.0.1:4510/flagships/caravan/)     | Travel       | Desert camps              |       21 | [Tent height](http://127.0.0.1:4510/flagships/caravan/04/)        |
| [Harbour](http://127.0.0.1:4510/flagships/harbour/)     | Travel       | Sailing escapes           |       20 | [Heel angle](http://127.0.0.1:4510/flagships/harbour/04/)         |
| [Peak](http://127.0.0.1:4510/flagships/peak/)           | Travel       | Mountain refuges          |       21 | [Cabin passage](http://127.0.0.1:4510/flagships/peak/04/)         |
| [Canal](http://127.0.0.1:4510/flagships/canal/)         | Travel       | City weekends             |       21 | [Roofline](http://127.0.0.1:4510/flagships/canal/04/)             |
| [Lagoon](http://127.0.0.1:4510/flagships/lagoon/)       | Travel       | Overwater stays           |       21 | [Walkway curve](http://127.0.0.1:4510/flagships/lagoon/04/)       |
| [Atlas](http://127.0.0.1:4510/flagships/atlas/)         | Travel       | Rail journeys             |       20 | [Train position](http://127.0.0.1:4510/flagships/atlas/05/)       |
| [Onsen](http://127.0.0.1:4510/flagships/onsen/)         | Travel       | Hot spring inn            |       22 | [Pool level](http://127.0.0.1:4510/flagships/onsen/04/)           |
| [Polar](http://127.0.0.1:4510/flagships/polar/)         | Travel       | Northern observatory      |       20 | [Dome opening](http://127.0.0.1:4510/flagships/polar/03/)         |
| [Press](http://127.0.0.1:4510/flagships/press/)         | Food         | Specialty coffee          |       21 | [Pour height](http://127.0.0.1:4510/flagships/press/03/)          |
| [Zest](http://127.0.0.1:4510/flagships/zest/)           | Food         | Citrus sodas              |       22 | [Slice spacing](http://127.0.0.1:4510/flagships/zest/03/)         |
| [Malt](http://127.0.0.1:4510/flagships/malt/)           | Food         | Small batch brewery       |       20 | [Tab angle](http://127.0.0.1:4510/flagships/malt/02/)             |
| [Olive](http://127.0.0.1:4510/flagships/olive/)         | Food         | Mill and grove            |       21 | [Bottle tilt](http://127.0.0.1:4510/flagships/olive/03/)          |
| [Glaze](http://127.0.0.1:4510/flagships/glaze/)         | Food         | Pastry bench              |       22 | [Icing swirl](http://127.0.0.1:4510/flagships/glaze/04/)          |
| [Cacao](http://127.0.0.1:4510/flagships/cacao/)         | Food         | Chocolate workshop        |       21 | [Tile separation](http://127.0.0.1:4510/flagships/cacao/03/)      |
| [Miso](http://127.0.0.1:4510/flagships/miso/)           | Food         | Noodle bar                |       21 | [Noodle lift](http://127.0.0.1:4510/flagships/miso/02/)           |
| [Vine](http://127.0.0.1:4510/flagships/vine/)           | Food         | Cellar visits             |       21 | [Wine level](http://127.0.0.1:4510/flagships/vine/04/)            |
| [Roll](http://127.0.0.1:4510/flagships/roll/)           | Food         | Sushi counter             |       21 | [Cut separation](http://127.0.0.1:4510/flagships/roll/03/)        |
| [Steam](http://127.0.0.1:4510/flagships/steam/)         | Food         | Tea house                 |       21 | [Pot angle](http://127.0.0.1:4510/flagships/steam/02/)            |
| [Museum](http://127.0.0.1:4510/flagships/museum/)       | Culture      | Sculpture archive         |       21 | [Balance](http://127.0.0.1:4510/flagships/museum/04/)             |
| [Tempo](http://127.0.0.1:4510/flagships/tempo/)         | Culture      | Percussion hall           |       20 | [Bar resonance](http://127.0.0.1:4510/flagships/tempo/02/)        |
| [Cinema](http://127.0.0.1:4510/flagships/cinema/)       | Culture      | Analogue screenings       |       21 | [Reel advance](http://127.0.0.1:4510/flagships/cinema/03/)        |
| [Orbit](http://127.0.0.1:4510/flagships/orbit/)         | Culture      | Dance company             |       22 | [Formation radius](http://127.0.0.1:4510/flagships/orbit/04/)     |
| [Script](http://127.0.0.1:4510/flagships/script/)       | Culture      | Poetry festival           |       21 | [Folio opening](http://127.0.0.1:4510/flagships/script/03/)       |
| [Stage](http://127.0.0.1:4510/flagships/stage/)         | Culture      | Theatre season            |       21 | [Curtain opening](http://127.0.0.1:4510/flagships/stage/02/)      |
| [Lens](http://127.0.0.1:4510/flagships/lens/)           | Culture      | Photography fair          |       21 | [Iris diameter](http://127.0.0.1:4510/flagships/lens/03/)         |
| [Sound](http://127.0.0.1:4510/flagships/sound/)         | Culture      | Listening gallery         |       20 | [Stylus position](http://127.0.0.1:4510/flagships/sound/02/)      |
| [Lantern](http://127.0.0.1:4510/flagships/lantern/)     | Culture      | Light festival            |       21 | [Suspension length](http://127.0.0.1:4510/flagships/lantern/04/)  |
| [Tile](http://127.0.0.1:4510/flagships/tile/)           | Culture      | Ceramics biennial         |       21 | [Tile pivot](http://127.0.0.1:4510/flagships/tile/03/)            |
| [Flux](http://127.0.0.1:4510/flagships/flux/)           | Experiments  | Fluid experiments         |       21 | [Wave energy](http://127.0.0.1:4510/flagships/flux/03/)           |
| [Knot](http://127.0.0.1:4510/flagships/knot/)           | Experiments  | Topological studies       |       20 | [Loop tension](http://127.0.0.1:4510/flagships/knot/02/)          |
| [Fracture](http://127.0.0.1:4510/flagships/fracture/)   | Experiments  | Impact studies            |       22 | [Burst radius](http://127.0.0.1:4510/flagships/fracture/03/)      |
| [Mirror](http://127.0.0.1:4510/flagships/mirror/)       | Experiments  | Optical chamber           |       20 | [Mirror angle](http://127.0.0.1:4510/flagships/mirror/03/)        |
| [Morph](http://127.0.0.1:4510/flagships/morph/)         | Experiments  | Soft geometry             |       20 | [Surface displacement](http://127.0.0.1:4510/flagships/morph/02/) |
| [Fibre](http://127.0.0.1:4510/flagships/fibre/)         | Experiments  | Particle loom             |       22 | [Strand spread](http://127.0.0.1:4510/flagships/fibre/04/)        |
| [Gyro](http://127.0.0.1:4510/flagships/gyro/)           | Experiments  | Inertial sculpture        |       20 | [Precession](http://127.0.0.1:4510/flagships/gyro/02/)            |
| [Portal](http://127.0.0.1:4510/flagships/portal/)       | Experiments  | Impossible corridor       |       21 | [Portal twist](http://127.0.0.1:4510/flagships/portal/04/)        |
| [Mist](http://127.0.0.1:4510/flagships/mist/)           | Experiments  | Particle weather          |       22 | [Turbulence](http://127.0.0.1:4510/flagships/mist/04/)            |
| [Bloom](http://127.0.0.1:4510/flagships/bloom/)         | Experiments  | Artificial botany         |       21 | [Growth](http://127.0.0.1:4510/flagships/bloom/02/)               |
