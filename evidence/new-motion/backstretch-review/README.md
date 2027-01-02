# Backstretch · Audit of the rejected build

**STACK-013 only · 1 January 2027 EST · a431fa93**  
[Decision board](../../../docs/motion/backstretch/index.html) · [Current site](http://127.0.0.1:4524/atlas50/backstretch/) · [Screen recording](tests/walkthrough.mp4) · [References](../../../docs/motion/backstretch/REFERENCES.md)

## Decision

Retire both runner drawings from the proposed reconstruction. Keep the opening’s light, pace, physical texture, clear silhouette and single orange focal point as a standard for new footage. The most important failure occurs at the handoff. The shot, chapter, progress display and runner identity disagree about what happened. Even a perfect rendering of the present drawing would still tell the wrong story.

## What I saw

[Desktop comparisons](frames/cuts-1280.jpg) · [Portrait comparisons](frames/cuts-390.jpg) · [Entire desktop sequence](frames/1280x800.jpg) · [Entire phone sequence](frames/390x844.jpg)

In the comparison sheets, read each row left to right. Labels give the zero-based scene position and the actual scroll offset. These are captures from the running preview, including its interface.

| Moment at 1280 × 800 | Composited image | Why it matters |
| --- | --- | --- |
| 0 → 158 → 290 px | A facial profile, sweat, specular orange metal and a sweeping background read as one exposure. A diagonal edge cuts the body apart. At 290 px a photographic baton tip remains at far right while a second, outlined one travels with the drawing. | The viewer loses the only object they are asked to follow. The photographic runner is already sprinting when the next caption announces the start. |
| 528 → 1,584 px | The blocks are absent. The athlete stays side-on in a fixed patch of frame. Floodlights and lane stripes repeat. At [First exchange](http://127.0.0.1:4524/atlas50/backstretch/#s4) the display says 171 m, with a gap between athletes. | The start, establishment of the course and approach to a second person have the same angle and stride. The link misses the event. |
| 1,785 → 1,848 → 1,911 px | Stadium, then hands on a featureless charcoal field, then underpass. The chapter changes to Underpass at contact. The same thing happens at 3,960, 6,072 and 8,184 px for Market, Viaduct and Cinder oval. | The screen loses ground, horizon and location just as the viewer needs them to judge speed and grip. These are background fills behind the people. No physical foreground object passes the lens. |
| 2,255 → 2,265 px | Eli vanishes in the middle of the composition. Two runners are still visible in the small strip. | The two diagrams use different thresholds. At full size the outgoing athlete should run out of frame or lose focus naturally. |
| 4,224 → 5,808 px | Stalls slide past in a repeated strip. The copy promises a crate, a dropped shoulder and a turn. The camera neither encounters the obstruction nor has to change its path. | The text carries physical events the eye cannot verify. |
| 6,336 → 8,448 px | Trusses replace awnings. The body follows the same cycle through the claimed climb, gust and acceleration. The last pass leads back to the opening floodlights. | The route has scenery, yet little evidence of grade, wind, effort or evolving perspective. |
| 9,768 → 9,958 → 10,032 px | A diagonal stripe meets the runner. The wipe reveals Nia celebrating in white before Home straight ends. A drawn runner in orange has just disappeared. The finish has a different lens, orientation, kit and level of detail. | The tape break itself is missing. At full scroll the orange footer pushes part of the face off screen. Replay works, but the ending sends the viewer back to the bank without a team resolution. |

### Where it comes from

- The [route](../../../src/routes/atlas50/%5Bslug%5D/+page.svelte#L97) branches to [Relay](../../../src/lib/atlas50/Relay.svelte#L148) for 013. The [catalogue](../../../src/lib/atlas50/book.ts#L1) supplies five groups of four labels. Normal motion requests only stills 1 and 5. The [main drawing](../../../src/lib/atlas50/sprint.ts#L57) and [course diagram](../../../src/lib/atlas50/course.ts#L35) are separate. Changing the shared Atlas painter would miss this pilot.
- Nineteen equal spans of 66svh put the end of the race at 12.54 viewport heights of travel. At 1280 × 800 that is 19 × 528 px. With the footer the entire document is 10,992 px, with 10,192 px scrollable. Nominal playback is 19 × 2.8 seconds. That is editorial time. The metre display implies continuous distance without corresponding photography or physical pace.
- The opening layer exists until position 0.68. The [polygon](../../../src/lib/atlas50/Relay.svelte#L365) has already moved completely outside the screen when the cut value falls to 15/130. Its last sliver disappears near position 0.602, about 318 px or 1.68 s at 1×. The return starts near 18.717. **About 95.3% of the race span has no visible full-size photograph.** This is a geometric estimate of the interval with zero coverage, excluding the footer. It does not count partially covered frames as absent.
- [Sprint](../../../src/lib/atlas50/sprint.ts#L134) moves the background through four full-width charcoal fills. A single repeating phase drives every runner. A [branch at ±0.78 step](../../../src/lib/atlas50/sprint.ts#L229) removes one athlete. The position of a single line is blended between hands. The lower diagram uses a different reach window and phase. [Caption rounding](../../../src/lib/atlas50/Relay.svelte#L42) selects the next leg halfway between the integer link positions. At 1280 px the four exchange links show 171, 375, 575 and 775 m, while contact happens at 200, 400, 600 and 800 m. Fractional CSS pixels can change which label wins on the exact boundary.
- The [older frame test](../batch-02/frames.mjs#L12) reduced the underlying canvas to 96 × 60. It excluded the photos, captions, course and mask. All 76 comparisons could change without any change to the visible photograph. The [older walk](../batch-02/walk.json) describes a different revision of 013.

### Responsive review

The [capture run](frames/views.json) recorded 54 positions per viewport, including all 20 direct story positions, 19 halfway positions, close samples around each exchange, the opening, disappearance, finish and footer. I inspected all ten sequences as contact sheets and reviewed selected faults at larger scale. Captions were advanced to their settled state for comparison. The [recording](tests/walkthrough.mp4) shows real caption timing during 2× playback and a wheel reversal. It is silent, sampled and compressed at 960 × 600 and 25 fps.

| Views | Assessment |
| --- | --- |
| [1920 × 1080](frames/1920x1080.jpg) · [1440 × 900](frames/1440x900.jpg) · [1280 × 800](frames/1280x800.jpg) | The left text field survives. The even side-on scale and abrupt change of material dominate. The finish source is only 760 px wide. |
| [1024 × 768](frames/1024x768.jpg) · [768 × 1024](frames/768x1024.jpg) | The narrower landscape frame partly loses the receiver during approach. Portrait moves the race high above a large dark lower field. |
| [430 × 932](frames/430x932.jpg) · [390 × 844](frames/390x844.jpg) · [375 × 812](frames/375x812.jpg) | At the underpass the ceiling occupies much of the top. The small athletes, distant labels and second runner strip compete. Inactive course buttons measured 13 × 35 CSS px at 390. |
| [320 × 568](frames/320x568.jpg) · [844 × 390 landscape](frames/844x390.jpg) | Short portrait hides the moving runner label. Short landscape drops the lower drawing and the eyebrow. The layout clears the controls, but identity depends more heavily on copy. |

Automated bounds checks found no horizontal overflow, tested text-edge spill, or collision of the copy with header or course at sampled positions. That limited result says nothing about whether a hand, eye or opponent is obscured.

[Reduced desktop](frames/quiet-1280.jpg) · [Reduced mobile](frames/quiet-390.jpg). Four captions reuse each still. 04 shows only Eli. 09 and 12 show Teo alone. 17 shows the finish at 829 m. A missing image in [reduced 04](tests/missing.jpg) exposes the rejected drawing and broken-image text behind the header.

## Browser and timing log

[Measurements](tests/measurements.json) · [Desktop frame times](tests/1280x800.csv) · [Mobile frame times](tests/390x844.csv) · [Chrome trace, gzip](tests/exchange.trace.json.gz)

Headless Chrome 159.0.8154.113 on macOS, pinned Node 26.15.1, loopback HTTP. Unthrottled single runs. The frame samples use browser animation timestamps. They are separate from the recording and the tracing pass.

| Sample | Duration | rAF samples | p50 / p95 / max gap | First contentful paint | Largest individual shift without recent input |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1280 × 800, DPR 1, complete 1× playback | 53.261 s | 3,193 | 16.7 / 16.7 / 16.8 ms | 64 ms | 0.0276 |
| 390 × 844, DPR 3, start through first exchange | 13.071 s | 782 | 16.7 / 16.8 / 16.8 ms | 56 ms | 0.0575 |

Initial navigation plus resource transfer entries totalled 680,160 bytes for each run. These local measurements include browser-reported overhead. First contentful paint may precede the image. The mobile shift occurred about 2.30 s after navigation, near the first caption change. Shift values above are individual events, not cumulative layout shift. A separate ~4.5 s trace across the first handoff contained 270 DrawFrame events, p95 gap 18.0 ms, and 271 AnimationFrame::Presentation events, p95 gap 18.3 ms. Neither callback rates nor a headless compositor predict physical phone delivery or future video decoding.

| Exercise | Result |
| --- | --- |
| Scroll | A 120 px wheel event interrupted play. Twenty-four small 6 px wheel deltas moved the playhead. A large forward wheel followed by reversal went from 602 m back to 221 m. These are synthetic trackpad-like deltas. |
| Keyboard | Arrow keys moved 04 → 05 → 04. Escape closed the index. Focused Play + Space twice advanced from 11 to 22 m and kept playing. Enter paused. The window handler stops on Space before native activation toggles play again. End stayed near 221 m just after reversal. Separate settled checks reached the footer with End and returned to zero with Home. |
| Navigation | All 20 fragments matched their section names. Reload retained 04. All 20 solo URLs in each motion mode exposed the right section and return href at 390 × 844. The last link reopened 20. Index and chapter clicks preserved history length, consistent with replaceState, so individual jumps lack independent Back entries. |
| Playback and touch | Speed labels cycled through 1.5×, 2×, 0.5× and 1×. Measured full 1× and recorded 2×. A tap started play and an emulated touch swipe stopped it. The footer replay link returned to zero. Rates 0.5× and 1.5× were not timed. |
| Resize | Market at 425 m reset to 852 m after 1280 × 800 → 844 × 390. Emulated phone rotation 390 × 844 → 844 × 390 rewrote #s9 to #s18 and 904 m. The pixel offset stayed constant while the step changed. |
| Failures | No normal capture errors. Blocking WebPs produced the failure above. With scripting disabled, #s10 still displayed the opening at 0 m. The 12 script requests marked csp in the log belong to that disabled-JS test. |
| Cleanup | After the initial 04 solo load and five review desk round trips with forced collection, heap was 3.54 → 3.49 MB, ending with the same 435 nodes, 43 listeners and two documents. These are full document navigations. SPA remounts, native/GPU memory and long-session leaks remain unproven. |

**Limits.** One browser engine. No physical touch, hardware trackpad, screen reader, high-refresh display, Firefox, Safari, real network throttling or production video. No fresh application build or change to the running server. The proposed work has no measured results.

## Recovery record

- The working tree started clean on main. Local HEAD, origin/main and GitHub’s live main ref all matched a431fa93f39e474abbbe67b99fdaed5d400281d2. No AGENTS.md surfaced. Ports 4519–4524 had listeners. The project’s port 4524 returned 200 from a Python static server with root .vite/velodrome.6WSsXd/build. Both Atlas source directories in its staging tree matched the checkout. The served relay asset directory matched static/atlas50/relay.
- Counting section elements in the static pilot output gave 20 + 25 + 10 × 20 + 50 × 20 = 1,245 across 62 pilots. These are addresses. The owner has approved 001–012 only. The tracker and static audit predate the rejection of this version.
- [Independent batch check](baseline/README.md). Of 49 shared sites, 44 load one artwork and five load none. In 26 the five drawings within that site matched exactly at controlled inputs. Document height was 45.23 screens, including the initial screen. This verification did not re-review or modify other pilots.
- [Independent critique and proposed proof](../../../docs/motion/backstretch/DIRECTION.md) · [Tools and media](../../../docs/motion/backstretch/PRODUCTION.md).

To repeat, serve that build on 4524 and run the following from the repository root with Chrome and the pinned Node. Each command creates a new temporary output directory unless OUT is set. The screencast also needs FFmpeg.

```sh
node evidence/new-motion/backstretch-review/capture.mjs
node evidence/new-motion/backstretch-review/exercise.mjs profile
node evidence/new-motion/backstretch-review/record.mjs
node evidence/new-motion/backstretch-review/baseline/verify.mjs
```

Open the [board](../../../docs/motion/backstretch/index.html) directly in a browser. For the dedicated local viewer run `node evidence/new-motion/backstretch-review/preview.mjs` from this checkout and visit [port 4525](http://127.0.0.1:4525/). The viewer only reads this review packet and its two installed fonts. The pilot on port 4524 remains separate.
