# Lens

[Gallery](http://127.0.0.1:4520/lens/) · [First 50](http://127.0.0.1:4520/lens/?picks=1) · [Motion studies](http://127.0.0.1:4520/lens/studio/) · [Technology lab](http://127.0.0.1:4520/lens/lab/) · [Recordings](http://127.0.0.1:4522/) · [Offline ZIP](http://127.0.0.1:4520/lens.zip)

![A selection from the twenty art directions](evidence/lens-contact.jpg)

## Try a film

1. Board [Night Ferry](http://127.0.0.1:4520/lens/night-ferry/) for an orbital camera move. A wheel gesture advances the scene and eases toward the nearest chapter. Scroll back to reverse it. Use arrows, Page Up, Page Down, Home or End for precise navigation.
2. Try [Splice House](http://127.0.0.1:4520/lens/splice-house/?chapter=8) to scrub through film-light footage. The 25 projects in this family each use a separate silent H.264 overlay. The other families animate in real time.
3. Use **Chapters** to jump between stops and **Solo** to isolate one. Open the bottom-right controls to change the track, mask, velocity response and time scale. Download a PNG of the WebGL artwork, a JSON settings snapshot or all 24 links. The PNG omits DOM type and the separate video layer.
4. Use the [project directory](http://127.0.0.1:4520/films.csv) or [section directory](http://127.0.0.1:4520/chapters.csv) to select another project. The gallery offers a saved list in browser storage and a selector to compare one chapter across projects.

## What the counts represent

The 500 static project pages share one Svelte 5 player. Twenty procedural art directions and twenty editorial arcs each support 25 variations with their own names, subject pairs, opening lines, closing lines and palettes. The first 50 are a cross-section of those families. Every project follows a 24-position structure. The [build report](evidence/lens-build.json) counts **12,000 positions** and **5,568 distinct title and body pairs**. Solo and full URLs refer to the same position.

[Transport](src/lib/lens/transport.ts) synchronizes Lenis 1.3.32 and ScrollTrigger through the GSAP ticker. Reduced motion switches to native scrolling and discrete artwork poses. The WebGL2 renderer uses Three.js. Without WebGL2, the player draws a simplified animated Canvas monogram. The visual subjects are stylized procedural models, drawings and effects. The technology labs are separate from the 500 stories.

| Motion studies            | Count | Implementation                                                                  |
| ------------------------- | ----: | ------------------------------------------------------------------------------- |
| Transitions               |   250 | 25 mask geometries × 10 transforms                                              |
| Scroll choreography       |   100 | 10 camera-layer moves × 10 timing curves                                        |
| Animated type             |   100 | 10 glyph transforms × 10 timing patterns                                        |
| Camera paths              |    50 | [Camera functions](src/lib/lens/art/camera.ts)                                  |
| Surface shader components |   100 | Five stages with 20 expressions each in [finish.ts](src/lib/lens/art/finish.ts) |

The [studio](http://127.0.0.1:4520/lens/studio/) exposes the 600 studies with a scrubber, direct links and recipe downloads. Shader studies show each component in an example material. The particle group uses its own shader. See the [motion functions](src/lib/lens/score.ts), [recipe index](src/lib/lens/catalog.ts) and [live study checks](evidence/lens-studies.json).

[PixiJS](http://127.0.0.1:4520/lens/lab/?mode=pixi), [Rapier](http://127.0.0.1:4520/lens/lab/?mode=rapier), [SVG](http://127.0.0.1:4520/lens/lab/?mode=svg), [OGL](http://127.0.0.1:4520/lens/lab/?mode=ogl), [WebGPU](http://127.0.0.1:4520/lens/lab/?mode=webgpu) and [WebCodecs](http://127.0.0.1:4520/lens/lab/?mode=webcodecs) each run with Lenis on the Tempus clock. All six rendered without fallback in the [Chrome test](evidence/lens-lab.json).

## Evidence and limits

- [Posters](evidence/lens-art.json) record 500 distinct file hashes and four pixel probes per project. [Chapter traversal](evidence/lens-audit.json) exercises all 12,000 positions in Chrome under reduced motion with keyboard input. It alternates 390 × 844 and 1280 × 800 viewports and checks each title, WebGL raster, chapter number, solo link and overflow.
- [Cross-browser run](evidence/lens-live.json) covers two representative stories in Chrome, Firefox and WebKit. It includes wheel reversal, pause, chapter navigation and changing reduced-motion settings. Chrome also checks the gallery, exports and fallback.
- [Desktop performance](evidence/lens-performance.json) samples animation callbacks on the first 50 projects in Chrome on an Apple M3 Ultra at 1440 × 900. Each run traverses the first transition forward and back. Median rate was 60 FPS. All 50 had a 95th-percentile interval of at most 17 ms. 47 of 50 stayed under 1% estimated missed 60 Hz refreshes during concurrent work. Night Ferry, Split Apex and Splice House passed the [separate retest](evidence/lens-retest.json). One small layout shift was measured on the first pass. No physical phone or 120 Hz display test was available. Callback intervals estimate frame pacing and cannot certify device presentation.
- [Release checks](evidence/lens-release.json) cover all 500 project responses, all 500 recording URLs and gallery previews, ZIP integrity and 12 repeated gallery returns with Chrome garbage collection. The latter is a bounded check of document, node and listener counts.
- [Twenty recordings](evidence/lens-record.json) use browser wheel events, one full traversal per group at 960 × 540 and 24 fps. [480 compact recordings](evidence/lens-compact.json) use synthetic held scroll and are retimed to seven seconds at 640 × 360 and 12 fps. These are accelerated reviews. A heading-fit adjustment followed the first twenty captures. The MP4s are generated locally and remain outside Git and the web ZIP.
- [Revalidation](evidence/lens-revalidation.json) compares 20 older bank scenes with their corrected in-memory previews across 160 Chrome tests. The originals passed 60 of 80. A pending callback remained after unmount in all 20 reduced-motion cases. The isolated preview guards the exact source hashes and disables idle ScrollTrigger in that branch. Its 80 runs passed. The original sources and their previous verdicts are unchanged. Open [the corrected previews](http://127.0.0.1:4521/) with the separate preview server running.

## Reproduce locally

Use the pinned Node and pnpm toolchain with Chrome, Playwright Firefox and WebKit, Python 3, FFmpeg and ffprobe. The posters and overlay assets are tracked. To regenerate them before building, use `node evidence/lens-art.mjs` and `node evidence/lens-reels.mjs`.

```sh
pnpm exec vp check
pnpm exec tsc --noEmit
pnpm exec vp test run
node evidence/lens-build.mjs
node evidence/lens-serve.mjs
```

The isolated static release is in `build/offline/lens-dist`. The extracted ZIP also works on a local server following its START.txt. In another terminal, with port 4520 running, run the checks and generate the optional recording gallery.

```sh
node evidence/lens-audit.mjs
node evidence/lens-live.mjs
node evidence/lens-lab.mjs
node evidence/lens-studies.mjs
node evidence/lens-performance.mjs
node evidence/lens-performance.mjs --retest
node evidence/lens-record.mjs
node evidence/lens-compact.mjs
node evidence/lens-bank.mjs
python3 -m http.server 4522 --bind 127.0.0.1 --directory build/offline/lens-recordings
```

With both servers running, `node evidence/lens-release.mjs` verifies the served results. The separate `node evidence/lens-revalidation.mjs --preview` uses the existing model bank and its verifier fonts. Omit `--preview` to repeat the original versus corrected checks. Format the generated reports with `pnpm exec vp fmt evidence/lens-*.json` before committing.

## Bank integration

After a clean commit, `node evidence/lens-bank.mjs --export` writes a new revision-specific directory in the sibling `model-data-bank/projects` folder. It refuses to overwrite an existing export. Four physical JSONL tables hold projects, positions, reusable studies and deduplicated text. Position records reference the text and study IDs. The manifest records the source revision, release digest and table digests. Assets remain in the original repository and the recording directory. The export creates no symlinks, changes no gold labels and does not train or modify a model.
