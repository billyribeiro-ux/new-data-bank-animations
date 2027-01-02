# Motion collection · proposed production agreement

1 January 2027 · New Data Bank Animations · [Production tracker](PRODUCTION-TRACKER.md) · Baseline `c1d9a1bc`

**Aim for 500 distinct visual families.** Start with one original website in each of ten directions. Review those ten together before expanding the line. The target is 20 independently designed sites per Creative Stack. The tracker records current builds and approvals. The existing collection stays available, unchanged and outside every new count.

| Document | Use it to decide |
| --- | --- |
| [Family register](docs/motion/FAMILIES.md) | Which visual idea, action and medium will we test? |
| [Tools and dependencies](docs/motion/TOOLS.md) | Which libraries are installed, which are optional, and which renderer earns its cost? |
| [Lando Norris and GPT-6.3 Astra studies](docs/motion/REFERENCES.md) | What did we observe and how will an original work interpret it? |
| [First ten site briefs](docs/motion/PILOTS.md) | Which sections, interactions and fallback belong in each pilot? |

## What we share

Share the plumbing for accessible links, quality settings, asset loading, chapter progress, cleanup, measurement and tests. Give each site its own composition, navigation, editorial voice, opening, motion direction, materials and ending. A central poster, floating controls and 24 repeated title cards would immediately reproduce the old problem.

- **Delivery.** Keep Svelte 5, SvelteKit 3, TypeScript and Vite+ as the bank host. Build the controller as framework-independent TypeScript with a vanilla JS interface. It can mount on a plain page, remount on SPA navigation or attach to a Webflow page. Choose one host per site. Use Webflow for designer-owned pages and CMS work, with an isolated embed for custom scenes. Verify a real Webflow integration separately before claiming support.
- **Direction.** For a pinned editorial story, start with GSAP + ScrollTrigger, optional Lenis, SplitText, HTML video and SVG. Add Rive for stateful acting or Lottie for authored timeline playback where needed. Let a native page stay native when pauses and reading matter. A WebGL or WebGPU pass must change the story, material or interaction.
- **Depth.** Plan 15–40 meaningful sections per full site, including a functional ending and footer. Count a section once when it serves a distinct purpose and has a stable link. A beat, variant, transition, screen size or replay does not add another section. Provide isolated previews that can seek directly into each section without playing its predecessors.
- **Art.** Design three keyframes at phone and desktop sizes before coding. Draw the silhouette, reading order, point of interaction and transition between frames. Use original or licensed media and document its origin. Each reference informs a technique. All subjects, compositions, copy and assets are developed independently.

## Chapter and section timeline controller

1. Render the complete semantic document in reading order, including an index, skip links and real section IDs. Each chapter declares an ID, label, measured start and end, optional hold, entry and exit cues, media dependencies, and still alternative.
2. Use one scroll source. Native scroll is the baseline. For precision pinning, ScrollTrigger measures the spans and supplies progress to the controller. If Lenis is enabled with GSAP, disable its automatic frame loop, advance it from the GSAP ticker in milliseconds and connect its scroll event to ScrollTrigger updates. Never layer a second smoother over it.
3. Compute local progress as `clamp((position - start) / (end - start), 0, 1)` for positive spans. For zero length, switch state at the boundary. The controller owns the chapter ID and progress. A paused GSAP timeline, video adapter, SVG stroke, Lottie frame or camera reads that same state. Only one writer per animated property. Rive receives events or bounded inputs for its own internal state.
4. Start a long transition around 1.5–2.5 viewport heights of travel. Prototype a 20% exit, 50% transformation and 30% quiet arrival. Adjust by content and device. Allow continuous reversal, fast skipping and immediate control after a jump. Avoid stacking scrub delay on Lenis inertia. Keep the focused target visible, allow touch scrolling and never trap the wheel.
5. An explicit chapter selection pushes a history entry. Passive scrolling can replace the current fragment at stable boundaries. Back, forward, reload and solo previews seek straight to the correct state. A new gesture cancels a pending programmatic scroll. Recompute after fonts, media sizing or rotation and retain the active chapter fraction.
6. Revert split text before re-splitting. Dispose observers, ticker callbacks, GSAP contexts, media, decoder work, Rive and Lottie instances, textures and render targets on unmount. Pause background work offscreen. If motion is reduced, remove pinning and continuous camera travel, display the key states with ordinary links and keep the same tasks reachable.

## Decision order

| Step | Deliverable | Decision |
| --- | --- | --- |
| 1 | F001, F002 and F003 each get three keyframes and one reversible transition test | Review editorial motion, fluid simulation and hand drawing side by side. Stop and rework any interchangeable pair. |
| 2 | Finish the first three complete sites, including isolated sections | Verify the site tasks, reading pace, mobile and low-power views. Review together before engineering more shared code. |
| 3 | Build F004–F010 individually | Screen ten openings, middles and endings without logos. Compare navigation and action as well as imagery. |
| 4 | Promote, merge or retire each direction with reasons | Commission the next most different briefs. Later sites in one family must take on a new task, structure and choreography. |

**Stages** — Idea → Storyboard → Prototype → Full site → Reviewed → Accepted. Merged and retired rows stay in the record. Acceptance requires a complete site and creative review with the owner. Multiple sites within one family increment the website count only.

## Evidence for each decision

Use one folder per site under `evidence/new-motion/<family>/<site>/` when production starts. Keep a brief, media rights, package versions, section list, live and isolated URLs, before/middle/after frames, forward and reverse recordings, device details, timing trace, test output and a signed-off review note. Link from the register. Never add the same media to multiple folders.

- Compare the nearest existing entries on silhouette, navigation, story order, dominant gesture, art medium and transition logic. Hide branding and colour in a second pass. Matching action, layout and transition after swapping the artwork is grounds to merge. Record the nearest match and what the visitor actually does differently. Pixel similarity is a review aid only.
- Test keyboard, touch, wheel, trackpad, deep links, back/forward, interrupted seeks, rotation, motion reduction, missing assets and GPU loss. Include Chromium, Firefox and WebKit, plus a real phone before mobile sign-off. Record which were actually tested. Require readable content, visible focus, a way to pause continuous motion and a complete fallback.
- Proposed starting budgets on named test devices are 60 fps on the reference desktop, 30 fps on the lower-power phone, and at most 2 MB compressed initial transfer before optional media. Record p95 frame time during the hardest transition, bytes by asset, first useful frame and memory after five route changes. Reduce simulation resolution and effects before reducing legibility. Explain any exception in the review.
- Run project checks and production build against the pinned toolchain. Verify the release preview and stash no unresolved browser errors behind a recording. Log every unfinished check as pending.

**Production update, 2 January 2027** — Work resumed across the three tracks at the owner’s request. [The study desk](http://127.0.0.1:4526/motion-desk/) holds individual rebuilds for 015 and 016, the new 063 pilot and a second F006 site. A separate Backstretch study tests one pass. All new work awaits review. The [current tracker](PRODUCTION-TRACKER.md) separates section counts from owner approvals.

**Review update, 1 January 2027** — STACK-001 through STACK-012 are approved. STACK-013 through STACK-062 await [owner review](PRODUCTION-TRACKER.md). Pause expansion here.
