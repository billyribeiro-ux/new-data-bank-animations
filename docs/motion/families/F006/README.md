# F006 · Narrow Measure

[S01 · Narrow Measure](http://127.0.0.1:4524/proofs/measure/) is approved and unchanged. **S02 · Broadsheet** is a separate site for gig promoters who need to get a bill onto the wall. Pending owner review.

## Design read

Direction — Grainy risograph print meets kinetic typography.  
Motion personality — Swiss precise, hand pulled ink.  
Signature — A visitor pulls a squeegee across a poster they have typeset and watches the second ink register.  
Supporting layer — A fan of posters opens as the masthead compresses. Held swatches lift. Paper settles on selection.  
Stack — Native scroll for direct manipulation, Svelte, an original SVG print plate, CSS variable fonts and a single high resolution raster export.

The first site studies a reader's pocket poem. This one asks what a passerby can read across the street. Type width changes the proportions of a real bill. The printer chooses composition, artwork, substrate and spot ink, aligns it and tests the evidence on a venue wall. The register takes its cue from the printer's rule study in [K11](../../REFERENCES.md), used here as a physical blade that deposits a chosen colour. No source art comes from that reference.

## Storyboard before production

| Frame | Desktop, 1440 × 900 | Phone, 390 × 844 |
| --- | --- | --- |
| Window | Huge two-line black masthead at left. A mustard gig poster with a halftone horn player lies above two contrasting sheets at right. Read the bill, pick up a print. | Masthead above the fan. Keep the horn and the act name in the crop. Enter via a hand-sized button. |
| Type bed | A live print is held alongside the copy, venue and letterpress controls. Width and weight move on two axes. The inked name retains its two lines. | Plate and work are stacked, with local samples beside each tool. Expose a native control for each axis. |
| Second pull | On a dark press, move the blade down the print. A clean black plate becomes the final two-ink gig bill. Reverse draws the blade back. | Keep the whole print reachable, drag a horizontal lever, or finish with one press. A static finished proof is available regardless of dexterity. |

The three briefs, the voice of the print shop, the two optical plates, the press, the venue and the ink swatches are original. A generated monochrome performer plate is planned. Use the locally pinned variable typeface and one high contrast body face. The screenprint is a visual simulation. The output is an RGB file for personal printing.

## Delivered route and transitions

[Broadsheet](http://127.0.0.1:4519/broadsheet/) has 16 sections. Append `#sN` for a location in the workshop or `?solo=N` to isolate it. All 16 are linked from Index. Selection and edits persist for the current tab if session storage is available. No account or network service receives the copy.

| N | Station | What changes |
| --- | --- | --- |
| 1 | Shop window | The masthead contracts. Three live prints move from the counter to measured positions on the rack. |
| 2 | Tonight’s bill | Choose a complete sample gig. The phone rack pans horizontally with native snap. |
| 3 | Headliner | Enter two act lines and reverse their order. The current proof follows on desktop. |
| 4 | Box office | Edit the venue, town, date and doors on a ticket stub. |
| 5 | Type bed | Move independent width and weight controls. Compare the act initials with the full bill. |
| 6 | Billing order | Redistribute a fixed headline height between two lines. Restore equal billing in one press. |
| 7 | Image plate | Swap the optical plates or enlarge the horn crop. |
| 8 | Paper stock | Pull one of six stock samples from the shelf. |
| 9 | Second ink | Check a spot overprint on the chosen paper. |
| 10 | Registration | Align the second plate or choose a deliberate horizontal offset. |
| 11 | Pull a print | Drag the blade, use arrow keys or finish the pull in one press. |
| 12 | Street test | Compare the current bill in three crops of the same club wall. |
| 13 | Compare proofs | Pin a draft, make changes and swap two versions. |
| 14 | Preflight | Check missing fields, long copy and plate availability. Links return to the relevant controls. |
| 15 | Print room | Download the actual customised PNG or print the SVG on a 10 × 14 inch page. |
| 16 | Colophon | Read image and type credits. Start another bill or visit the first family study. |

[Route](../../../../src/routes/broadsheet/) · [Print engine](../../../../src/lib/broadsheet/) · [Assets](../../../../static/broadsheet/). The typeface is Roboto Flex, OFL 1.1 via Fontsource Variable 6.0.2. The generated horn plate and empty club façade are original ImageGen studies converted to WebP, 426,172 and 217,550 bytes respectively. The latter loads lazily. Orbit and Tide are original live SVG drawings. The paper screen grain is procedural and omitted in export. The wall is a photographic mockup. Browser printing depends on paper settings. Artwork remains RGB with no CMYK separation or physical press calibration.

Svelte 5 and SvelteKit prerender the workshop. The TypeScript controller measures stationary sheet parents, updates transforms on native scroll and releases its observer and pending animation frame on teardown. The desktop transition spans the actual shop window height. On phones, the fan opens above a swipeable rack. Proof in the mobile header opens the live print at any time. Reduced motion removes the deal and animated transitions. Print and PNG output both derive from the same editable SVG. The PNG file uses the embedded local font and horn, rasterised only on demand.

## Verification

[Reproducible Chrome test](../../../../evidence/new-motion/F006/broadsheet/check.mjs) · [Results](../../../../evidence/new-motion/F006/broadsheet/checks.json) · [Cover](../../../../evidence/new-motion/F006/broadsheet/cover.jpg) · [Mid-deal](../../../../evidence/new-motion/F006/broadsheet/deal.jpg) · [Rack](../../../../evidence/new-motion/F006/broadsheet/rack.jpg) · [Phone](../../../../evidence/new-motion/F006/broadsheet/phone.jpg) · [Press](../../../../evidence/new-motion/F006/broadsheet/phone-press.jpg) · [Street](../../../../evidence/new-motion/F006/broadsheet/street.jpg).

Run `node evidence/new-motion/F006/broadsheet/check.mjs` with the local route served. BASE accepts the full route with a trailing slash. Running the script refreshes only this folder's evidence. Chrome 159.0.8154.113, Node 26.15.1. The dev-server run measured 16.7 ms p95 and 33.5 ms maximum over 100 animation-frame intervals during a scripted forward and reverse deal. This is a headless scheduling sample, not a physical display benchmark. The script checks ten layouts and all 16 isolated views, touch emulation, motion reduction, first-load and post-reload SVG updates, direct links, history, keyboard control, swapping proofs, missing plate substitution, 2,400 × 3,360 PNG output and one-page PDF dimensions.

Visual review exposed touching letters, a nested SVG crop that hid the horn and a partially clipped phone press. Adjusted the display axes and spacing, scoped the crop transform to the outer sheet and resized the mobile press. Verified the exported PNG with a custom act name. TypeScript and scoped Oxlint passed in this checkout. Other browser engines, physical devices, actual ink output, screen readers, non-Latin typography, sustained memory, video capture and a production timing trace remain unverified. Owner sign-off pending.
