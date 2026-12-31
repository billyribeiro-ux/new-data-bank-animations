# Overture

[Gallery](http://127.0.0.1:4511/overture/) · [Site directory](http://127.0.0.1:4511/sites.csv) · [Scene directory](http://127.0.0.1:4511/scenes.csv) · [Local bundle](http://127.0.0.1:4511/overture.zip)

![Exhibition gallery](evidence/overture-index.jpg)

## What is in this collection

Overture adds 12,000 generated exhibition websites with 30 chapters each. All 12,000 sites have their own prerendered HTML page. Each of the 360,000 chapter positions has a standalone link and a link into the full scrolling experience. JavaScript selects the chapter and runs the artwork. The standalone links share the HTML of their parent exhibition.

| Inventory                                           | Website pages | Chapter positions |
| --------------------------------------------------- | ------------: | ----------------: |
| [Flagships baseline](evidence/flagships-build.json) |           120 |             2,514 |
| [Overture addition](evidence/overture-build.json)   |        12,000 |           360,000 |
| Combined                                            |        12,120 |           362,514 |

These counts cover just the two collections. Each Overture site combines one of 120 original [subject briefs](src/lib/overture/subjects.ts) in 24 fields with one of ten visitor programmes and one of ten [visual systems](src/lib/overture/art.ts). The programmes change the visitor prompts, duration, schedule, estimates and presentation. The visual systems control geometry, palette, type and movement. The twelve artwork studies have a different sequence in every edition. The sites share a player, planning workflow and chapter components. The counts measure editions and navigable positions, not independent commissions or distinct animation techniques.

## Explore

- [Undertow](http://127.0.0.1:4511/overture/undertow-open-lagoon/) pairs oceanography with a moving mesh.
- [Pollen](http://127.0.0.1:4511/overture/pollen-night-ember/) uses curved filaments for a botany night tour.
- [Ochre](http://127.0.0.1:4511/overture/ochre-play-moss/) combines a geology trail with a spiral of petals.
- [Concertina](http://127.0.0.1:4511/overture/concertina-film-carbon/) is a paper arts programme with a rotating star field.
- [Modulo](http://127.0.0.1:4511/overture/modulo-tour-pool/?solo=20) opens directly in the sketchbook. Draw a line and use **Full site** to enter the story at chapter 20. The next chapter exports the layered print.

Filter by field, programme or motion. The last menu lets you open the same chapter role across different editions. Paste an exact site slug into the search field to jump to that edition. The scene picker on each card exports a 30-row CSV.

Scroll, swipe or use arrows, Page Up, Page Down, Home and End. Reverse the wheel to interrupt a chapter move. The pause control stops continuous artwork movement. Reduced motion skips timed travel. Choose rooms, set the group size and date, then export a local itinerary. Dates and prices are fictional. No booking or payment is made. Saved choices use browser storage on the current origin.

## Evidence and scope

| Check                                             | Coverage                                                                                                                                                      |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Build and archive](evidence/overture-build.json) | 12,000 distinct HTML hashes, 12,000 distinct orders, exactly 30 roles per site, 360,000 standalone addresses and every ZIP entry compared after extraction    |
| [Opening artwork](evidence/overture-art.json)     | 12,000 different SHA-256 digests of 96 × 96 RGBA thumbnails rendered in Chrome at time zero without type                                                      |
| [Walkthrough](evidence/overture-walk.json)        | A sample of one edition per subject in Chrome with reduced motion, 3,600 chapter checks and 1,800 control checks across alternating desktop and mobile widths |
| [Live motion](evidence/overture-live.json)        | All ten motion families sampled in Chrome, Firefox and WebKit with changing canvas pixels, wheel reversal and chapter navigation                              |
| [End-to-end flow](evidence/overture-flow.json)    | Chrome mobile emulation with search, saved site, CSV, standalone return, touch swipes, SVG drawing, PNG dimensions and JSON itinerary                         |
| [Unit tests](src/lib/overture/overture.test.ts)   | Exhaustive catalog and route invariants plus restoration, scheduling and estimate checks                                                                      |

A different pixel digest establishes that two sampled frames differ. It does not rate their visual similarity. The browser suite uses automation and emulation. Physical devices, assistive technology and individual editorial reviews remain outside the verified coverage.

## Local build

The repository contains the sources, tests, sample captures and reports. The preview, CSV directories and archive are generated under the ignored folder `build/offline/overture-dist`. Serve the extracted archive at the origin root. The CSV links use port 4511.

Use Node with TypeScript stripping, pnpm and the repository lockfile. The browser checks use installed Chrome and Playwright's Firefox and WebKit.

```sh
pnpm install --frozen-lockfile
pnpm exec vp test run
pnpm exec tsc --noEmit
node evidence/overture-build.mjs
python3 -m http.server 4511 --bind 127.0.0.1 --directory build/offline/overture-dist
```

With the server running, the following commands refresh the evidence in a second terminal.

```sh
pnpm exec playwright-core install firefox webkit
node evidence/overture-art.mjs
node evidence/overture-walk.mjs
node evidence/overture-live.mjs
node evidence/overture-flow.mjs
pnpm exec vp fmt evidence/overture-*.json
pnpm exec vp check
```
