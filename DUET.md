# Duet

[Open the gallery](http://127.0.0.1:4518/duet/) · [2D](http://127.0.0.1:4518/duet/?medium=2D) · [3D](http://127.0.0.1:4518/duet/?medium=3D) · [Project directory](http://127.0.0.1:4518/sites.csv) · [Download the offline edition](http://127.0.0.1:4518/duet.zip)

![Two animated subjects in the Panda pass project](evidence/duet-panda-pass.jpg)

## Start here

Try [Panda pass](http://127.0.0.1:4518/duet/panda-pass/) for illustrated animals, [Groove finder](http://127.0.0.1:4518/duet/groove-finder/) for a camera and a turntable or [Robot eye in the Mirage reel](http://127.0.0.1:4518/duet/robot-eye/?chapter=449) for a mirrored composition.

- Scroll, swipe or use the arrow keys to move the pinned stage. Home and End go to the first and last positions. Pause freezes motion. The player respects reduced motion.
- The ten segments jump to Overture, Drift, Blueprint, Tempo, Eclipse, Type, Weather, Mirage, Afterglow and Encore. **Scenes** opens a reel index with a direct link for each stop.
- To compare the same shot across projects, set **Reel** and **Solo scene** in the gallery. Try [Type covers](http://127.0.0.1:4518/duet/?solo=321). **Solo** isolates a position, and **Full** rejoins the same point in the scrolling sequence.
- Adjust scale, balance, colour, finish, tracking and pace. Save a 1440 × 1800 PNG from a print scene. Star favourite positions and export a JSON settings file or the CSV of links. Stars and settings stay in local browser storage when available.
- Live models need WebGL. If unavailable, the player uses the poster for the subject pair and keeps the timeline and compositing effects available.

## Counting the work

The baseline is [Festival](FESTIVAL.md). Duet is a separate collection. Every Duet page has its own title, path, ordered cast and rendered poster. The pages share a Svelte player and reuse Festival's 100 illustrations and 100 models. Two independently animated subjects are composited on one of ten sets. The 2,000 ordered pairings represent 1,100 pairs if lead and partner are interchangeable.

| Measure                            | Festival |      Duet |
| ---------------------------------- | -------: | --------: |
| 2D project pages                   |      100 |     1,000 |
| 3D project pages                   |      100 |     1,000 |
| Browsable categories               |       20 |       200 |
| Positions per project              |       64 |       640 |
| Total positions                    |   12,800 | 1,280,000 |
| Colour palettes                    |       20 |       200 |
| Typography presets or combinations |       10 |       100 |
| Effect presets or combinations     |       16 |       160 |
| Transition presets or combinations |        8 |        80 |

Each reel follows the same 64-shot structure of eight acts with eight stops. A position counts once across its full and solo URLs. Counts include controls, credits, indexes and export screens. They measure addressable states within the shared player. The 160 effect combinations pair 16 base effects with 10 overlays. The 80 transition combinations pair eight masks with ten travel paths. Each reel also has its own choreography and six new direction prompts alongside Festival's 120 subject notes. The 100 typography combinations pair ten styles with ten treatments.

## Verification

- [Build](evidence/duet-build.json) checks all 2,000 prerendered pages, poster digests and both URLs in every scene row. It compares every ZIP member with its source bytes.
- [Server](evidence/duet-serve.json) checks the served ZIP digest, all 2,000 project responses and all 84 gallery pages at 375 × 812, including decoding every preview.
- [Art](evidence/duet-art.json) records four raster probes per pairing at initial pose, elapsed time, changed scroll and changed form. See [illustration samples](evidence/duet-2D.jpg) and [model samples](evidence/duet-3D.jpg).
- [Browser traversal](evidence/duet-audit.json) covers 13,952 stops across 200 projects, one per category. It tests one reel on 198 projects and all ten reels on two. The sample includes 100 phone and 100 desktop viewports. It checks section numbers, links, headings, pixels and overflow. The full set of 1.28 million positions has directory validation only beyond this sample.
- [Motion](evidence/duet-motion.json) samples each mask and travel combination at nine points in a forward and reverse gesture on two projects.
- [Playback](evidence/duet-live.json) checks Chrome, WebKit and Firefox. Chrome also exercises bookmarks, CSV, JSON, PNG and the WebGL fallback.

## Reproduce locally

Use the repository's Node and pnpm toolchain. The checked-in posters are ready to build. To regenerate them, run `node evidence/duet-art.mjs` with Chrome installed before building. The isolated build replaces only its own previous Duet release.

```sh
pnpm exec vp test run
pnpm exec tsc --noEmit
node evidence/duet-build.mjs
python3 -m http.server 4518 --bind 127.0.0.1 --directory build/offline/duet-dist
```

With the server running, use a second terminal for browser verification. These scripts use Playwright Core with Chrome and the Playwright WebKit and Firefox browsers.

```sh
node evidence/duet-serve.mjs
node evidence/duet-audit.mjs
node evidence/duet-motion.mjs
node evidence/duet-live.mjs
pnpm exec vp fmt evidence/duet-*.json
pnpm exec vp check
```

The release contains `sites.csv` and twenty scene directories, `2D-01.csv` through `2D-10.csv` and `3D-01.csv` through `3D-10.csv`. Each directory holds 100 projects and 64,000 rows. The local ZIP is generated under the ignored build directory. To use it on another machine, extract it and follow `START.txt` inside. The included directory links use port 4518.
