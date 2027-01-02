# Atlas 013–062 audit · 1 January 2027

[Read the individual findings and proposed acceptance tests](http://127.0.0.1:4524/atlas50/audit.html) or open the [report source](../../../static/atlas50/audit.html).

The starting point was e044d321. No site is counted as newly approved. The 49 common pilots were audited in place. Only 013 was revised.

## Evidence

Run the scripts with Node 26 from this directory while serving the production build on port 4524. BASE may override the Atlas root URL, including the trailing slash.

- [walk.mjs](walk.mjs) and [walk.json](walk.json) capture the baseline. The two passes sampled 2,000 section positions, 1,900 transition midpoints and 100 footers. The 013 baseline used five photos over 17.35 screens. The other 49 each occupied 45.23 screens. A rerun will now see the shorter 013.
- [controls.mjs](controls.mjs) and [controls.json](controls.json) measure the percentage of RGB pixels changed on all 245 sliders at reduced motion. Each pair compares 0 with 37 and 0 with 100. Cyclic controls can return to their starting pose. Browser readback is warmed up before measurement. A percentage rounded to zero may hide tiny changes.
- [frames.mjs](frames.mjs) and [frames.json](frames.json) compare each of five chapter canvases at two fixed inputs. 26 sites produced a single drawing across chapters at both inputs. The test compares every RGBA pixel and excludes the DOM. Different drawings can still repeat a concept.
- [check.mjs](check.mjs) and [recheck.json](recheck.json) cover all 50 current pilots and 1,000 reduced-motion solo views including the updated 013. The earlier [result.json](result.json) is historical. Index, export and slider smoke tests cannot certify a creative brief.
- [backstretch.mjs](backstretch.mjs) and [backstretch.json](backstretch.json) cover 013 at four sizes, including touch emulation and full playback at 2×. The normal timeline now spans 19 × 2.8 = 53.2 seconds nominally, previously 19 × 4.25 = 80.75 seconds. The opening photo clears after 0.68 × 2.8 = 1.904 seconds. The finish image enters over the last 0.32 step. At 1280 × 800 the new scroll step is 528 px. Of 77 quarter-step samples 72 had no photo overlay. All 76 adjacent samples changed on the race canvas. This checks content movement, not real-time frame delivery.

## Decision

Hold expansion. Prioritize 015 and 016, then review each missing action in the report. Manual visual approval, physical touch devices, frame-time traces, assistive technology and other browsers remain outstanding. The initial production build retains the large chunk warning.
