# Sakae motion editions

32 prerendered SvelteKit sites share 32 interchangeable scroll transitions. The eight originals have five chapters each. Every subsequent site has nine, including its own footer. The 256 chapters include interactive editing steps and result screens. Each row of the filmstrips follows a single journey.

## Motion library

[Open the local player](http://127.0.0.1:4480/motion/) for 1,056 standalone studies in 24 groups. These are counted separately from the site chapters. Scroll to scrub forward and back, press ← or → to change studies, Space to play or pause, and I to search the index. The star saves a favorite in this browser. Adjust lets you edit text in 376 studies, try palettes, save a still as PNG or copy a link to the current frame. Shared text lives in the link. Recipients need access to the same server.

**Mix** or M jumps between families. Index shows 24 previews at a time. Search for `new` to see the 960 additions, or `original` for the first 96. On any new entry choose **Index → All techniques → Same composition** to compare all eight ways it moves.

The expansion combines 12 families × 10 compositions × 8 motion treatments. The 960 entries share rendering code. Each has a stable link and works in both scroll directions. Changing the palette, playback speed or text does not create another entry.

| Group           | First example                                                          | What moves                                                                                          |
| --------------- | ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Type cutting    | [Rays · Refraction](http://127.0.0.1:4480/motion/#rays-refraction)     | Headline sections shift under geometric masks                                                       |
| Glyph journeys  | [Serpent · Vault](http://127.0.0.1:4480/motion/#serpent-vault)         | Letters rotate along sampled paths                                                                  |
| Verse in motion | [Sonnet · Spotlight](http://127.0.0.1:4480/motion/#sonnet-spotlight)   | Attention moves from word to word                                                                   |
| Raster type     | [Pixels · Vortex](http://127.0.0.1:4480/motion/#pixels-vortex)         | Letters dissolve into individual marks                                                              |
| Photo gates     | [Wedges · Sweep](http://127.0.0.1:4480/motion/#wedges-sweep)           | Apertures reveal a second photograph                                                                |
| Optical cuts    | [Fluting · Glide](http://127.0.0.1:4480/motion/#fluting-glide)         | Sections of a photo pan independently                                                               |
| Pen plotter     | [Lissajous · Tracing](http://127.0.0.1:4480/motion/#lissajous-tracing) | Pens follow harmonic curves                                                                         |
| Surface study   | [Trefoil · Tumble](http://127.0.0.1:4480/motion/#trefoil-tumble)       | Projected meshes rotate and deform using gl-matrix                                                  |
| Flow fields     | [Cyclone · Stream](http://127.0.0.1:4480/motion/#cyclone-stream)       | Marks follow changing vector fields                                                                 |
| Isolines        | [Atolls · Thermal](http://127.0.0.1:4480/motion/#atolls-thermal)       | D3 contours trace changing elevations                                                               |
| Modular print   | [Bauhaus · Flip](http://127.0.0.1:4480/motion/#bauhaus-flip)           | Tiled symbols rotate and fold                                                                       |
| Atlas in motion | [Globe · Flyover](http://127.0.0.1:4480/motion/#globe-flyover)         | D3 projections rotate around Natural Earth land geometry from world-atlas. Routes are illustrative. |

![One example per new composition, arranged in the order above](evidence/editions.jpg)

Run `node evidence/player.mjs` with the production preview on port 4480 to test the index and sharing controls. To regenerate the 120 strips of eight thumbnails, run `pnpm exec vp dev --host 127.0.0.1 --port 4491`, then `node evidence/strips.mjs` in a second terminal. This compares five frames with common text and palette settings. It detects identical sampled changes. Similar-looking movements can still differ in the sampled pixels.

One full run while other browser tests were active showed two channel values outside the four-level tolerance for Cyclone · Vanes at 390 × 844. A focused check matched 100 of 100 repeats in default Chrome and another 100 with accelerated 2D canvas disabled. Reproduce this check with `node evidence/repeat.mjs`. The comparison samples a 168 × 96 rendering.

[Playback checks](evidence/studies.json) · [Motion comparison](evidence/editions.json)

### Original 96 studies

Explore [opposing headlines](http://127.0.0.1:4480/motion/#counterflow), [guided reading](http://127.0.0.1:4480/motion/#reading-light), [type on a curve](http://127.0.0.1:4480/motion/#sine-ribbon), [variable type](http://127.0.0.1:4480/motion/#weight-wave), [photographic lettering](http://127.0.0.1:4480/motion/#film-inside-letters), [pressure strokes](http://127.0.0.1:4480/motion/#pressure-trail) and [Voronoi cells](http://127.0.0.1:4480/motion/#voronoi-glass).

In any of the sites, open **Menu → Heading motion** to combine one of 16 heading treatments with your chosen section transition. Original restores the site's typography. Reduced motion bypasses the animated headings.

For reuse, look up a study in `src/lib/motion/catalog.ts`. In the browser, load the fonts as in `src/routes/motion/+page.svelte`, import `prepare` and `draw` from `#lib/motion/render`, await `prepare(study.id)` and call `draw(canvas, study, progress, phrase, palette)` with progress from 0 to 1. The optional palette defaults to the study's own colors. Run `node evidence/studies.mjs` against the local preview on port 4480 to check frame changes, reversibility and layout at three sizes.

![Frames from the 96 motion studies](evidence/motion-index.jpg)

## Originals

![Casa Lume, Sector 27, Pelagic and Northline](evidence/sheet1440-3.jpg)
![Offset, Vesper, Flux Lab and Pace](evidence/sheet1440-7.jpg)

| Site      | Path      | Default transition | Final action                         |
| --------- | --------- | ------------------ | ------------------------------------ |
| Casa Lume | /         | Aperture           | Save a museum itinerary              |
| Sector 27 | /sector/  | Overtake           | Export a race date to a calendar     |
| Pelagic   | /pelagic/ | Dive               | Download selected marine field notes |
| Northline | /north/   | Traverse           | Export a packing checklist           |
| Offset    | /offset/  | Press              | Create a project brief               |
| Vesper    | /vesper/  | Leaves             | Save a fragrance selection           |
| Flux Lab  | /flux/    | Orbit              | Render a WebGL 2 sculpture as PNG    |
| Pace      | /pace/    | Stack              | Export a savings schedule as CSV     |

## Editorial

![Kiri, Dar Sol, Rivet, Break](evidence/all-1440-11.jpg)
![Oma, Loom, Yori, Grove](evidence/all-1440-15.jpg)

| Site    | Path       | Niche               | Transition | Technique           | Result        |
| ------- | ---------- | ------------------- | ---------- | ------------------- | ------------- |
| Kiri    | /kiri/     | Charcoal dining     | Ember      | Light & shadow      | Dinner card   |
| Dar Sol | /dune/     | Desert retreat      | Portico    | Arch masks          | Stay plan     |
| Rivet   | /rivet/    | Performance cycling | Torque     | Wheel rotation      | Build sheet   |
| Break   | /breakers/ | Surf film festival  | Swell      | Wave clipping       | Festival pass |
| Oma     | /clay/     | Studio ceramics     | Kiln       | Rotating still life | Object list   |
| Loom    | /loom/     | Fashion runway      | Pleat      | Fabric folds        | Fitting notes |
| Yori    | /leaf/     | Tea house           | Steep      | Circular masks      | Brew card     |
| Grove   | /grove/    | Forest conservation | Canopy     | Branch reveals      | Field kit     |

## Studios

![Aphelion, Plume, Jolt, Bop](evidence/all-1440-19.jpg)
![Tint, Petal, Trace, Phosphor](evidence/all-1440-23.jpg)

| Site     | Path       | Niche                  | Transition | Technique             | Result     |
| -------- | ---------- | ---------------------- | ---------- | --------------------- | ---------- |
| Aphelion | /orbitals/ | Astronomy lab          | Eclipse    | Three.js · 3D         | Render     |
| Plume    | /plume/    | Generative terrain     | Strata     | Simplex noise         | Print      |
| Jolt     | /kinetic/  | Kinetic typography     | Stamp      | GSAP · type           | Type proof |
| Bop      | /matter/   | Physics playground     | Bounce     | Matter.js · physics   | Snapshot   |
| Tint     | /tint/     | Colour design          | Prism      | Chroma.js · Lab       | Palette    |
| Petal    | /petal/    | Botanical illustration | Bloom      | Polar curves          | Specimen   |
| Trace    | /trace/    | Geometric drawing      | Weave      | Parametric paths      | Plot       |
| Phosphor | /signal/   | Visual synthesizer     | Scan       | Canvas · interference | Capture    |

## Tools

![Gridline, Loopway, Parcel, Tempo](evidence/all-1440-27.jpg)
![Relay, Five, Patch, Folio](evidence/all-1440-31.jpg)

| Site     | Path        | Niche                  | Transition | Technique         | Result       |
| -------- | ----------- | ---------------------- | ---------- | ----------------- | ------------ |
| Gridline | /gridline/  | Energy planning        | Meter      | D3 · power curves | Forecast     |
| Loopway  | /metro/     | Rail journeys          | Tunnel     | SVG route drawing | Ticket       |
| Parcel   | /parcel/    | Packaging design       | Unpack     | CSS 3D folding    | Cut sheet    |
| Tempo    | /tempo/     | Interval training      | Lap        | SVG timers        | Session      |
| Relay    | /desk/      | Project planning       | Shuffle    | Svelte FLIP       | Sprint plan  |
| Five     | /courts/    | Basketball tactics     | Baseline   | SVG play paths    | Play card    |
| Patch    | /garden/    | Garden design          | Seed       | Grid choreography | Planting map |
| Folio    | /pressroom/ | Independent publishing | Binding    | CSS page turns    | Print order  |

These fictional experiences run locally in the browser. The forms create files on your device. They never place orders, reserve tickets or transfer funds.

## Run

```sh
pnpm install --frozen-lockfile
pnpm exec svelte-kit sync
pnpm exec vp dev
```

Open **All sites** to switch worlds. Filter by collection or search by name, topic, transition or technique. Try “Three.js”, “SVG” or “physics”. Use a wheel, swipe or arrow keys to change chapters. Drag the timeline on a wide screen to scrub. In **Menu**, choose a different section transition or reduce motion. A system preference for reduced motion takes priority.

## Reuse

- `src/lib/Stage.svelte` converts native scroll distance into floating-point chapter progress. It owns navigation, settling and keyboard input.
- `src/lib/Panel.svelte` passes the signed distance from a chapter to `transitions/stage.ts`. A distance of zero means the chapter is centered. A positive distance means it is ahead.
- The original eight journeys are separate components. The newer collections use `scenes/editions.ts` for their routes and chapter order. The route in `src/routes/[[edition]]/` selects the renderer. Add an entry and its settings together.
- `Editorial.svelte` composes photo spreads from `editorial.ts`. The layout list, image indices, captions and choices are independent. Each choice is carried into the final download.
- `Studio.svelte` keeps a canvas mounted between edits. `artists.ts` loads the renderer a studio needs and releases resources on exit. The 3D planet has a 2D fallback. Each studio saves a 960 × 960 PNG.
- `Workshop.svelte` uses `plans.ts` for choices and calculations. `Board.svelte` contains the changing diagrams. All three collections end in `Closing.svelte`, with links back to each chapter.
- `transitions/collection.ts` adds 24 reversible effects. The tests exercise both travel directions, reduced motion, bounded velocities and reversals.

## Verify

```sh
pnpm exec vp check
pnpm exec tsc --noEmit
pnpm exec vp test run
pnpm exec vp build
pnpm exec vp preview --host 127.0.0.1 --port 4480 --strictPort
```

With Chrome installed and the preview running, run `node evidence/motion.mjs` in another terminal. It records first-transition frame changes, cumulative layout shifts and active animation callbacks and WebGL contexts across site changes. The last sample at each width returns to Casa Lume for the cleanup check.

Run `node evidence/workflows.mjs` to test the 24 new mobile journeys. The script edits settings, checks text selections or PNG dimensions, then verifies the footer’s return link. Run `node evidence/layouts.mjs` to check the 768 layouts in reduced motion. Chrome viewport simulations do not cover hardware-specific gesture behaviour.

[Downloads](evidence/workflows.json) · [All layouts](evidence/layouts.json) · [Package registry receipts](evidence/stack.json) · [Original eight checks](evidence/verification.json) · [Motion samples](evidence/motion.json)
