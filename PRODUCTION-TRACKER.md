# Creative Stack production tracker

1 January 2027 · 12 pilots · 245 addressable sections · 2 approved stacks · 10 awaiting review · 488 unbuilt candidates

The [register](docs/motion/FAMILIES.md) holds 500 candidates. F001 corresponds to STACK-001. Build one pilot per stack before expanding toward the proposed 20 sites per stack. Legacy work and section previews are excluded from the website count.

| Order | Stack | Site | Sections | Status | Owner decision |
| --- | --- | --- | ---: | --- | --- |
| 01 | STACK-001 · Slipstream Press | [SITE-001 · Velodrome](http://127.0.0.1:4524/velodrome/) | 20 | Accepted | Approved 1 January 2027 |
| 02 | STACK-002 · Blackwater Editions | [SITE-001 · The Tidal Field](http://127.0.0.1:4524/blackwater/) | 25 | Accepted | Approved 1 January 2027 |
| 03 | STACK-003 · Borrowed Wings | [SITE-001](http://127.0.0.1:4524/proofs/wings/) | 20 | Ready for review | Pending |
| 04 | STACK-004 · Hour House | [SITE-001](http://127.0.0.1:4524/proofs/hour/) | 20 | Ready for review | Pending |
| 05 | STACK-005 · Clay Weather | [SITE-001](http://127.0.0.1:4524/proofs/clay/) | 20 | Ready for review | Pending |
| 06 | STACK-006 · Narrow Measure | [SITE-001](http://127.0.0.1:4524/proofs/measure/) | 20 | Ready for review | Pending |
| 07 | STACK-007 · Deadweight | [SITE-001](http://127.0.0.1:4524/proofs/weight/) | 20 | Ready for review | Pending |
| 08 | STACK-008 · Last Crossing | [SITE-001](http://127.0.0.1:4524/proofs/crossing/) | 20 | Ready for review | Pending |
| 09 | STACK-009 · Moss Radio | [SITE-001](http://127.0.0.1:4524/proofs/moss/) | 20 | Ready for review | Pending |
| 10 | STACK-010 · Cold Glass | [SITE-001](http://127.0.0.1:4524/proofs/glass/) | 20 | Ready for review | Pending |
| 11 | STACK-011 · Quarry Cut | [SITE-001](http://127.0.0.1:4524/proofs/quarry/) | 20 | Ready for review | Pending |
| 12 | STACK-012 · Errata | [SITE-001](http://127.0.0.1:4524/proofs/errata/) | 20 | Ready for review | Pending |

## Batch 01 · Awaiting owner review

[Review desk](http://127.0.0.1:4524/proofs/) · [Source](src/routes/proofs/) · [Checks](evidence/new-motion/batch-01/check.mjs) · [Results and section titles](evidence/new-motion/batch-01/result.json)

The desk saves decisions and notes locally in this browser. Export feedback to keep a copy. It does not change the register automatically. Further batches await owner approval.

These ten prototypes contain 200 addressable sections including short entries, control panels and individual story beats. They share an index, isolated-view handling and a scroll controller. The images are generated illustrations and photographic studies. Clay Weather uses still poses with stepped transitions. Last Crossing is a branching still-photo story. Cold Glass refracts a photograph with GLSL. Deadweight uses a damped spring model. Moss Radio uses user-triggered synthetic noise. All venues, bookings and schedules are illustrative.

The isolated build includes the two earlier pilots and the ten new sites. Checks in 159.0.8154.113 exercised an interaction in each desktop site, persistence and export on the desk, and 200 isolated views with reduced motion at 390 × 844. These checks verify availability and selected behaviour. Review artistic quality, touch response, performance and cross-browser behaviour separately. The lazy Three.js chunk exceeded the 500 kB minified warning threshold.

## Approved pilot · Blackwater Editions

[Live site](http://127.0.0.1:4524/blackwater/) · [Source](src/routes/blackwater/) · [Art](static/blackwater/) · [Desktop](evidence/new-motion/F002/cover.jpg) · [Phone viewport](evidence/new-motion/F002/mobile.jpg) · [WebGL fallback](evidence/new-motion/F002/fallback.jpg) · [Regression test](evidence/new-motion/F002/check.mjs)

Move the pointer through the copper on the cover. Try a pigment in 04, inspect the sewing pattern in 11, then open the cloth cover in 14. Choose a binding in 22, enter a name in 23 and save a personal PNG in 24. The book and publisher are fictional. Generated marbling and four studio and landscape illustrations form the artwork. The flowing surface uses a 256 × 256 WGSL height field, pigment transport and refraction. WebGL2 uses a simpler distortion. Reduced motion keeps a still surface. The book is built with CSS perspective and SVG detailing.

On 1 January the two pilots passed a separate Vite+ production build. Chrome checked WebGPU, WebGL2 with WebGPU disabled, the chapter index, repeated jumps between the opening and the pull, binding controls, download and all 25 isolated sections at 390 × 844 with reduced motion. The test also measures clearance for Velodrome. Run with both routes served on port 4524 using `node evidence/new-motion/F002/check.mjs`. Set BASE to the local server root, including its trailing slash, to use another port. Physical devices, other browsers and frame times remain unverified.

| Section | Full story | Isolated |
| --- | --- | --- |
| 01 | [Frontispiece](http://127.0.0.1:4524/blackwater/#leaf-1) | [Open](http://127.0.0.1:4524/blackwater/?solo=1) |
| 02 | [The bookplate](http://127.0.0.1:4524/blackwater/#leaf-2) | [Open](http://127.0.0.1:4524/blackwater/?solo=2) |
| 03 | [Publisher’s note](http://127.0.0.1:4524/blackwater/#leaf-3) | [Open](http://127.0.0.1:4524/blackwater/?solo=3) |
| 04 | [Pigment bath](http://127.0.0.1:4524/blackwater/#leaf-4) | [Open](http://127.0.0.1:4524/blackwater/?solo=4) |
| 05 | [The pull](http://127.0.0.1:4524/blackwater/#leaf-5) | [Open](http://127.0.0.1:4524/blackwater/?solo=5) |
| 06 | [Tide atlas](http://127.0.0.1:4524/blackwater/#leaf-6) | [Open](http://127.0.0.1:4524/blackwater/?solo=6) |
| 07 | [Salt flats](http://127.0.0.1:4524/blackwater/#leaf-7) | [Open](http://127.0.0.1:4524/blackwater/?solo=7) |
| 08 | [The headland](http://127.0.0.1:4524/blackwater/#leaf-8) | [Open](http://127.0.0.1:4524/blackwater/?solo=8) |
| 09 | [Field notebook](http://127.0.0.1:4524/blackwater/#leaf-9) | [Open](http://127.0.0.1:4524/blackwater/?solo=9) |
| 10 | [Paper mill](http://127.0.0.1:4524/blackwater/#leaf-10) | [Open](http://127.0.0.1:4524/blackwater/?solo=10) |
| 11 | [Thread count](http://127.0.0.1:4524/blackwater/#leaf-11) | [Open](http://127.0.0.1:4524/blackwater/?solo=11) |
| 12 | [The binding](http://127.0.0.1:4524/blackwater/#leaf-12) | [Open](http://127.0.0.1:4524/blackwater/?solo=12) |
| 13 | [Spine proof](http://127.0.0.1:4524/blackwater/#leaf-13) | [Open](http://127.0.0.1:4524/blackwater/?solo=13) |
| 14 | [Opening leaf](http://127.0.0.1:4524/blackwater/#leaf-14) | [Open](http://127.0.0.1:4524/blackwater/?solo=14) |
| 15 | [Low water](http://127.0.0.1:4524/blackwater/#leaf-15) | [Open](http://127.0.0.1:4524/blackwater/?solo=15) |
| 16 | [Soundings](http://127.0.0.1:4524/blackwater/#leaf-16) | [Open](http://127.0.0.1:4524/blackwater/?solo=16) |
| 17 | [The return](http://127.0.0.1:4524/blackwater/#leaf-17) | [Open](http://127.0.0.1:4524/blackwater/?solo=17) |
| 18 | [Three states](http://127.0.0.1:4524/blackwater/#leaf-18) | [Open](http://127.0.0.1:4524/blackwater/?solo=18) |
| 19 | [Reading copy](http://127.0.0.1:4524/blackwater/#leaf-19) | [Open](http://127.0.0.1:4524/blackwater/?solo=19) |
| 20 | [Collector’s copy](http://127.0.0.1:4524/blackwater/#leaf-20) | [Open](http://127.0.0.1:4524/blackwater/?solo=20) |
| 21 | [Studio proof](http://127.0.0.1:4524/blackwater/#leaf-21) | [Open](http://127.0.0.1:4524/blackwater/?solo=21) |
| 22 | [Compare](http://127.0.0.1:4524/blackwater/#leaf-22) | [Open](http://127.0.0.1:4524/blackwater/?solo=22) |
| 23 | [Your inscription](http://127.0.0.1:4524/blackwater/#leaf-23) | [Open](http://127.0.0.1:4524/blackwater/?solo=23) |
| 24 | [Ex libris](http://127.0.0.1:4524/blackwater/#leaf-24) | [Open](http://127.0.0.1:4524/blackwater/?solo=24) |
| 25 | [Colophon](http://127.0.0.1:4524/blackwater/#leaf-25) | [Open](http://127.0.0.1:4524/blackwater/?solo=25) |

## Approved pilot · Velodrome

The owner approved the creative work after reviewing section 03. Keep that decision separate from technical verification. This pilot establishes F001. Its 20 isolated views belong to the same website.

**Resolved · Section 03.** The [original overlap](evidence/new-motion/F001/proof-1079x1000.jpg) is gone. At rest, MILANO now clears the tilted photograph by 51 CSS pixels at [1079 × 1000](evidence/new-motion/F002/fixed.jpg), 38 at 1360 × 830 and 179 at 390 × 844.

## Review links

[Development route](http://127.0.0.1:4519/velodrome/) · [Source](src/routes/velodrome/) · [Artwork](static/velodrome/) · [Desktop cover](evidence/new-motion/F001/cover.jpg) · [Mobile ticket](evidence/new-motion/F001/ticket-mobile.jpg) · [Browser test](evidence/new-motion/F001/check.mjs)

Start with the wheel transition, then try the horizontal sequence in 09 and stop the replay at either rider’s finish in 13. Pick a photograph in 16 and save the numbered SVG in 19. The index arrow beside each title opens an independent reading view. These views deliberately remove pinned transitions between sections.

| Section | Full story | Isolated |
| --- | --- | --- |
| 01 | [Cover](http://127.0.0.1:4524/velodrome/#cover) | [Open](http://127.0.0.1:4524/velodrome/?solo=1) |
| 02 | [The distance](http://127.0.0.1:4524/velodrome/#hub) | [Open](http://127.0.0.1:4524/velodrome/?solo=2) |
| 03 | [First proof](http://127.0.0.1:4524/velodrome/#proof) | [Open](http://127.0.0.1:4524/velodrome/?solo=3) |
| 04 | [Dispatch](http://127.0.0.1:4524/velodrome/#dispatch) | [Open](http://127.0.0.1:4524/velodrome/?solo=4) |
| 05 | [The oval](http://127.0.0.1:4524/velodrome/#course) | [Open](http://127.0.0.1:4524/velodrome/?solo=5) |
| 06 | [The rivals](http://127.0.0.1:4524/velodrome/#riders) | [Open](http://127.0.0.1:4524/velodrome/?solo=6) |
| 07 | [Gear table](http://127.0.0.1:4524/velodrome/#drive) | [Open](http://127.0.0.1:4524/velodrome/?solo=7) |
| 08 | [The start](http://127.0.0.1:4524/velodrome/#release) | [Open](http://127.0.0.1:4524/velodrome/?solo=8) |
| 09 | [Breakaway](http://127.0.0.1:4524/velodrome/#break) | [Open](http://127.0.0.1:4524/velodrome/?solo=9) |
| 10 | [The chase](http://127.0.0.1:4524/velodrome/#chase) | [Open](http://127.0.0.1:4524/velodrome/?solo=10) |
| 11 | [The bell](http://127.0.0.1:4524/velodrome/#bell) | [Open](http://127.0.0.1:4524/velodrome/?solo=11) |
| 12 | [Last 200](http://127.0.0.1:4524/velodrome/#sprint) | [Open](http://127.0.0.1:4524/velodrome/?solo=12) |
| 13 | [Photo finish](http://127.0.0.1:4524/velodrome/#line) | [Open](http://127.0.0.1:4524/velodrome/?solo=13) |
| 14 | [The verdict](http://127.0.0.1:4524/velodrome/#result) | [Open](http://127.0.0.1:4524/velodrome/?solo=14) |
| 15 | [Workshop](http://127.0.0.1:4524/velodrome/#bench) | [Open](http://127.0.0.1:4524/velodrome/?solo=15) |
| 16 | [Contact sheet](http://127.0.0.1:4524/velodrome/#roll) | [Open](http://127.0.0.1:4524/velodrome/?solo=16) |
| 17 | [After the line](http://127.0.0.1:4524/velodrome/#voices) | [Open](http://127.0.0.1:4524/velodrome/?solo=17) |
| 18 | [Press notes](http://127.0.0.1:4524/velodrome/#notes) | [Open](http://127.0.0.1:4524/velodrome/?solo=18) |
| 19 | [Race ticket](http://127.0.0.1:4524/velodrome/#ticket) | [Open](http://127.0.0.1:4524/velodrome/?solo=19) |
| 20 | [Back page](http://127.0.0.1:4524/velodrome/#credits) | [Open](http://127.0.0.1:4524/velodrome/?solo=20) |

## Implementation and evidence

- The race, venue, characters and times are fictional. Three generated image assets contain one cutout and eight photographic studies. The static artwork totals 1,030,192 bytes. The audio is a user-triggered synthesized bell.
- Svelte 5.64.0, SvelteKit 3.7.1, TypeScript 7.1.2 in strict mode, Vite+ 1.12.0, GSAP 3.15.1 and Lenis 1.3.32. No new package dependencies. The pilot uses CSS, SVG, GSAP and a scroll controller. The optional Rive files in the original brief were not needed.
- Passed the project TypeScript command, scoped Oxlint and an isolated static production build with Node 26.15.1. The full legacy build was left alone. Chrome checked the production site at 1360 × 830 and 390 × 844, including direct links, gear changes, sector selection, replay, ticket download, reduced motion and all 20 isolated views.
- To rerun from the repository root, use `pnpm run dev` on the desired port and run `VELODROME_URL=http://127.0.0.1:4519/velodrome/ node evidence/new-motion/F001/check.mjs` with the corresponding address. The production preview on 4524 is a local session.
- Pending technical checks include Firefox, WebKit, physical phone testing and frame-time measurements.
