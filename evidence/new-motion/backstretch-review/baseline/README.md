# Independent baseline for the Backstretch decision

The figures below describe the shared renderer used by 014–062. Backstretch uses a separate route branch. The owner rejected its current execution. This baseline checks the historical audit and makes no approval decisions.

## Source and running build

The [Svelte route](../../../../src/routes/atlas50/%5Bslug%5D/+page.svelte#L97) sends 013 to Relay and every other slug through one template. Across both viewports every shared route had five groups of four sections with matching [catalogue](../../../../src/lib/atlas50/book.ts) labels. Each section contains art and copy. Every fourth contains a range input. The 13 design classes and seven wipe classes use that same hierarchy. A modulo expression selects the wipe, independently of the story.

In normal motion the [section height](../../../../src/lib/atlas50/stage.css#L91) is 225svh. Twenty sections plus a minimum 23svh footer give **45.23 viewport heights of document and 44.23 of possible scroll**. Subtract one viewport because it starts on screen. Reduced motion uses another layout.

[Motion](../../../../src/lib/atlas50/motion.ts#L5) creates one image per site and passes it to each active canvas. Across the shared sites, **44 loaded one WebP each**, with 44 distinct resource paths. IDs 049, 052, 054, 057 and 058 loaded none. The [drawing code](../../../../src/lib/atlas50/paint.ts#L104) paints the same source behind each site's overlays. These figures exclude review cards. All 49 use Canvas 2D for the main drawing, although only six list Canvas as their first medium in the [register](../../../../docs/motion/FAMILIES.md#f001). The medium is a proposal. The missing action is the substantive problem.

## Controlled comparisons

I compared the five chapter drawings **within** each pilot. Each draw used the source function from this checkout, a fresh 720 × 720 Canvas 2D context, its decoded image where applicable, fixed y of 0.46, time 1.25 and empty pointer history. I compared all RGBA pixels for equality. At each of the prior x values (0.31 and 0.73) and an extra x of 0.50, I got the same distribution.

| Distinct canvases per five chapters | Original | Diagnostic with only canvas text suppressed |
| --- | ---: | ---: |
| 1 | 26 | 33 |
| 2 | 1 | 0 |
| 5 | 22 | 16 |

The extra seven matches were 021, 023, 026, 031, 032, 042 and 048. The diagnostic replaced only `fillText` on the disposable contexts. There was no change to the sites. Of the 16 still showing variation, all use [chapter-seeded randomness](../../../../src/lib/atlas50/paint.ts#L21). Reading the source, only [025](../../../../src/lib/atlas50/paint.ts#L244) in that group also uses the chapter index directly for a non-text geometric formula. This explains why even five distinct arrays can tell the same story five times. Under ordinary use time, input, scrolling, CSS and DOM copy also change. No claim of identical complete webpages follows from this test.

The independent reduced-motion pass fired input events on all 245 range controls at 1280 × 800 after three warm-up samples. Every control changed pixels between 0 and 37. Comparing 0 with 100 yielded 26 exact matches and 29 when rounding the percentage of changed pixels to three decimals. Cyclic controls can naturally return to the same frame. All 49 fragments stayed empty after programmatic native scrolling between the controls.

## Why the earlier checks missed the failure

The [original test](../../batch-02/check.mjs) permits animation time to advance between slider samples. Even a genuine change induced by a control need not do the promised job. For example, [015 and 016](../../../../src/lib/atlas50/paint.ts#L118) use scaled rectangles and a rotating envelope, then proximity-highlighted seats and a lens, respectively. The shared [input state](../../../../src/lib/atlas50/motion.ts#L12) records two coordinates and up to 48 points per canvas. Those two branches have no sorting-hall traversal or persistent seat-to-rehearsal choice.

For 013, the [old sampling loop](../../batch-02/frames.mjs) downsamples the race canvas alone. The actual photograph is a [separate clipped layer](../../../../src/lib/atlas50/Relay.svelte#L151). Movement underneath it counts even when hidden. Likewise the [relay smoke test](../../batch-02/backstretch.mjs) checks opacity at one canvas pixel for the interior scenes. Neither test can see the double baton during the opening wipe or judge whether contact reads as a believable exchange. Review the entire composited frame on either side of contact, while paused and in reverse.

## Reproduction and limits

[Results](results.json) · [Probe](verify.mjs) · [Historical audit](../../batch-02/AUDIT.md)

Run `node evidence/new-motion/backstretch-review/baseline/verify.mjs` from the repository root with the existing Atlas build on port 4524. It prints JSON and does not update old evidence. The run used Node 26.15.1 and headless Chrome 159.0.8154.113 on macOS at revision `a431fa93`. The live audit HTML matched the checked-out file byte for byte. No page exceptions or HTTP responses of 400 or higher appeared during this probe.

| CSS viewport | Documents | Document height | Measured maximum scroll |
| --- | ---: | ---: | ---: |
| 1280 × 800 | 49 | 36,184 px | 35,384 px |
| 390 × 844 | 49 | 38,174 px | 37,330 px |

These are desktop browser viewports. This focused recheck did not repeat the earlier 1,000 solo loads, perform a fresh individual artistic review of 014–062 or benchmark devices. The historical walk's 17.35-screen figure for 013 belongs to the previous implementation.
