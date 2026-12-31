# Paper and Volume

[Open Paper](http://127.0.0.1:4514/paper/) · [Open Volume](http://127.0.0.1:4515/volume/)

Start at [Tide](http://127.0.0.1:4514/paper/tide-0000/) and scroll past the lighthouse to steer the beam. In [Iris](http://127.0.0.1:4515/volume/iris-3642/?chapter=3), drag **Aperture** to open the leaves around the lens.

| Paper · 2D                                                                                                                                  | Volume · 3D                                                                                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Paper gallery](evidence/paper-index.jpg)                                                                                                  | ![Volume gallery](evidence/volume-index.jpg)                                                                                                 |
| [Site list](http://127.0.0.1:4514/sites.csv) · [Section lists](http://127.0.0.1:4514/directories/) · [ZIP](http://127.0.0.1:4514/paper.zip) | [Site list](http://127.0.0.1:4515/sites.csv) · [Section lists](http://127.0.0.1:4515/directories/) · [ZIP](http://127.0.0.1:4515/volume.zip) |

These links use two local servers. See [Running the collections](#running-the-collections) for a fresh checkout.

## Try all 24 controls

Each link opens a standalone control. Use **Full site** to return to that exact point in the story. Wheel, touch, arrow keys and the bottom arrows move through the journey. The page remains pinned while the subjects move. **Home** and **End** jump to the first and last stops. Keyboard shortcuts yield to focused controls.

| Paper                                                                      | Volume                                                                     |
| -------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| [Tide](http://127.0.0.1:4514/paper/tide-0000/?solo=03) · Beacon bearing    | [Gyro](http://127.0.0.1:4515/volume/gyro-0000/?solo=03) · Axis tilt        |
| [Drift](http://127.0.0.1:4514/paper/drift-1111/?solo=03) · Flight height   | [Spire](http://127.0.0.1:4515/volume/spire-1111/?solo=03) · Floor twist    |
| [Pines](http://127.0.0.1:4514/paper/pines-2222/?solo=03) · Snowfall        | [Iris](http://127.0.0.1:4515/volume/iris-2222/?solo=03) · Aperture         |
| [Dune](http://127.0.0.1:4514/paper/dune-3333/?solo=03) · Wind ripples      | [Cradle](http://127.0.0.1:4515/volume/cradle-3333/?solo=03) · Swing arc    |
| [Jetty](http://127.0.0.1:4514/paper/jetty-4444/?solo=03) · Sail position   | [Petal](http://127.0.0.1:4515/volume/petal-4444/?solo=03) · Bloom angle    |
| [Peak](http://127.0.0.1:4514/paper/peak-5555/?solo=03) · Cable travel      | [Rotor](http://127.0.0.1:4515/volume/rotor-5555/?solo=03) · Blade pitch    |
| [Neon](http://127.0.0.1:4514/paper/neon-6666/?solo=03) · Train position    | [Coil](http://127.0.0.1:4515/volume/coil-6666/?solo=03) · Winding          |
| [Falls](http://127.0.0.1:4514/paper/falls-7777/?solo=03) · Water volume    | [Prism](http://127.0.0.1:4515/volume/prism-7777/?solo=03) · Separation     |
| [Halo](http://127.0.0.1:4514/paper/halo-8888/?solo=03) · Aurora strength   | [Loom](http://127.0.0.1:4515/volume/loom-8888/?solo=03) · Amplitude        |
| [Grove](http://127.0.0.1:4514/paper/grove-9999/?solo=03) · Sun height      | [Vault](http://127.0.0.1:4515/volume/vault-9999/?solo=03) · Roof span      |
| [Reed](http://127.0.0.1:4514/paper/reed-0000/?solo=03) · School radius     | [Orrery](http://127.0.0.1:4515/volume/orrery-0000/?solo=03) · Orbit spread |
| [Orbit](http://127.0.0.1:4514/paper/orbit-1111/?solo=03) · Telescope angle | [Relay](http://127.0.0.1:4515/volume/relay-1111/?solo=03) · Elbow bend     |

Each stop opens with a cover and a short story. The third section adjusts the artwork. The fourth lets you **Collect** the subject and **Save PNG**. The last stop includes replay, a link to another edition and a JSON download of collected subjects and settings. Changes stay in browser storage on this origin. The star on a gallery card saves a whole edition separately.

Use **48 scenes** on a gallery card to find any chapter or export a CSV. The last gallery filter can change every result to a standalone link, for example [control 3](http://127.0.0.1:4514/paper/?section=3) or [print 48](http://127.0.0.1:4515/volume/?section=48). Subject filters refer to the cover. The selected chapter may feature another subject.

## What is counted

| Collection                                 | Edition pages | Linked section positions |
| ------------------------------------------ | ------------: | -----------------------: |
| [Flagships](evidence/flagships-build.json) |           120 |                    2,514 |
| [Overture](evidence/overture-build.json)   |        12,000 |                  360,000 |
| [Meridian](evidence/meridian-build.json)   |       120,000 |                5,760,000 |
| [Paper](evidence/paper-build.json)         |       120,000 |                5,760,000 |
| [Volume](evidence/volume-build.json)       |       120,000 |                5,760,000 |
| **These five collections**                 |   **372,120** |           **17,642,514** |

The two new collections add **240,000 generated editions** and **11,520,000 section positions**. Each uses 12 authored subjects × 10 route settings × 10 palettes × 10 typographic treatments × 10 transitions. Each edition visits every subject once, with four sections per visit. The four digits in a slug select the route, palette, type and transition in that order. The full ID also seeds the subject permutation and the artwork.

The pages share [one player](src/lib/editions/Story.svelte), the same four section layouts and [scroll physics](src/lib/flagships/timeline.ts). Standalone links such as `?solo=03` and in-story links such as `?chapter=3` address the same content. Counts describe routes and positions. They do not measure the number of original artworks, bespoke layouts or visually reviewed pages.

- [Paper](src/lib/editions/landscapes.ts) draws layered shapes, gradients, grain and moving elements on Canvas 2D.
- [Volume](src/lib/editions/machines.ts) uses Three.js, a perspective camera, physically based materials, a studio environment and articulated meshes. The gallery uses rendered thumbnails to avoid keeping multiple GPU contexts open. The player loads the 3D engine on demand.
- Motion can be paused. Reduced motion suppresses automatic animation and snaps between sections. If rendering fails, a static subject and palette preview remains available. Volume needs WebGL 2 for moving models, live control feedback and PNG capture.
- Each offline package contains its own site list and 12 CSVs grouped by opening subject. Each CSV holds 480,000 section rows. The URLs in those files use the local ports above. The player generates per-edition CSVs for its current origin.

## Running the collections

With dependencies installed, the main Vite development server serves both route trees. Use `pnpm exec vp dev --host 127.0.0.1` and append `/paper/` or `/volume/` to the displayed URL.

The full static builds use a Node version with native TypeScript support and Python 3. Run them one at a time to reduce disk contention. Each builds in a temporary SvelteKit project, verifies page counts and creates a ZIP64 archive before replacing the same collection's previous generated release. The repository stores source, artwork and evidence. The expanded sites, bulk CSVs and ZIPs stay under the ignored `build/offline/` directory.

```sh
node evidence/editions-build.mjs paper
node evidence/editions-build.mjs volume
```

Run each server in its own terminal. After extracting an archive you can also run the command in its START.txt file.

```sh
python3 -m http.server 4514 --bind 127.0.0.1 --directory build/offline/paper-dist
python3 -m http.server 4515 --bind 127.0.0.1 --directory build/offline/volume-dist
```

## Verification

- [Paper artwork](evidence/paper-art.json) and [Volume artwork](evidence/volume-art.json) record hashes of all 120 subject and palette previews per collection. At the first palette, five render probes per subject compare the initial image, control limits, elapsed time and scroll position.
- [Paper ZIP](evidence/paper-package.json) and [Volume ZIP](evidence/volume-package.json) record archive bytes, file counts and SHA-256. Every extracted member was compared byte for byte with its build. Build timestamps and rendering environments can change hashes.
- [Paper browser checks](evidence/paper-browser.json) and [Volume browser checks](evidence/volume-browser.json) record the sampled editions, engines, viewports and exports. Chrome traverses 12 editions per collection under reduced motion and exercises every control. Three live playback samples per collection run in Chrome, plus one each in WebKit and Firefox. Phone sizes use browser viewports.
- [Local download checks](evidence/editions-release.json) verify the guide pages, ZIP digests, all site list rows and every solo and full chapter URL pair in the served directories. This checks address construction and transfer integrity. Browser playback is sampled separately.
- [Transition checks](evidence/editions-transitions.json) compare nine sampled positions across each of the ten scene transitions in both collections using a held scroll gesture in Chrome.

To regenerate the tracked thumbnails after editing the renderers, run `node evidence/editions-art.mjs paper` and `node evidence/editions-art.mjs volume` before building. Browser scripts use local Chrome and Playwright's WebKit and Firefox installations.

```sh
pnpm exec tsc --noEmit
pnpm exec vp test run
pnpm exec vp check
node evidence/editions-browser.mjs paper
node evidence/editions-browser.mjs volume
node evidence/editions-transitions.mjs
node evidence/editions-release.mjs
pnpm exec vp fmt evidence/editions-*.json evidence/paper-*.json evidence/volume-*.json
```
