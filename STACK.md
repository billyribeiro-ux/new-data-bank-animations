# Animation bank · Current stack and first audit

**Recorded 2027-01-01 18:13:30 EST (UTC−05:00)** in America/New_York · 2027-01-01 23:13:30 UTC  
[**new-data-bank-animations**](https://github.com/billyribeiro-ux/new-data-bank-animations) · `main` · [`23efba52`](https://github.com/billyribeiro-ux/new-data-bank-animations/commit/23efba520a711611db48f63f002899833b43a48b)

## Current development environment

The [manifest](package.json), [lockfile](pnpm-lock.yaml) and installed packages agree on **all 66 direct dependencies**. The repository declares 39 runtime packages and 27 development packages. The versions below describe this checkout on the recorded date.

| Layer                      | Verified version or configuration                                                                                                                                   |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Runtime                    | Node.js 26.15.1, pnpm 12.31.0, ES modules                                                                                                                           |
| Application                | Svelte 5.64.0, SvelteKit 3.7.1, TypeScript 7.1.2 with [strict mode](tsconfig.json)                                                                                  |
| Build                      | Vite+ 1.12.0, Svelte Vite plugin 7.4.0, Rolldown 1.5.1                                                                                                              |
| Vite resolution            | The CLI reports Vite 8.4.5. The `vite` dependency resolves to `@voidzero-dev/vite-plus-core` 8.4.5000.                                                              |
| Delivery                   | SvelteKit adapter-static 4.0.3, prerender concurrency 12, [Wildlight middleware](wildlight-server.ts) for development and preview                                   |
| Motion                     | Lenis 1.3.32, GSAP 3.15.1 with ScrollTrigger, Motion 15.1.0, Anime.js 5.1.0, Tempus 1.0.0                                                                           |
| Rendering                  | Three.js 0.188.0, PixiJS 8.24.0, OGL 1.0.11, gl-matrix 3.4.4, Canvas 2D, SVG and WebGL                                                                              |
| Physics                    | Rapier 3D compat 0.21.0, Matter.js 0.20.0                                                                                                                           |
| Drawing                    | Rough.js 4.6.6, perfect-freehand 1.2.3, Flubber 0.4.2, simplex-noise 4.0.3, svg-path-properties 2.0.2                                                               |
| Data and color             | 11 D3 modules, TopoJSON Client 3.1.0, world-atlas 2.0.2, chroma-js 3.3.2                                                                                            |
| Typography                 | OpenType.js 2.0.2, Fontsource Roboto Flex Variable 6.0.2 plus Archivo Black, Barlow Condensed, Bodoni Moda, Instrument Serif, Manrope, Space Grotesk and Space Mono |
| Verification and packaging | Vitest 5.1.2, Playwright Core 1.66.1, Oxlint 1.99.0, Oxfmt 0.84.0, fflate 0.8.4                                                                                     |

[Build configuration](vite.config.ts) · [Workspace settings](pnpm-workspace.yaml) · [Lens scroll engine](src/lib/lens/transport.ts) · [WebGPU and WebCodecs lab checks](evidence/lens-lab.json)

**Checked on this revision.** TypeScript passed with `--noEmit`. All 796 unit tests passed across 36 test files. To repeat the checks from the repository root, run the following commands.

```sh
node --version
pnpm --version
pnpm exec vp --version
pnpm exec tsc --noEmit
pnpm exec vp test run
```

Use `pnpm run dev` to preview the source. The [December registry snapshot](evidence/stack.json) and the [Lens ZIP](evidence/lens-provenance.json) both describe Svelte 5.63.0 and SvelteKit 3.7.0. The local ZIP matched its recorded SHA-256 digest. Before using that archive to assess the refreshed stack, rebuild it and rerun the browser checks. This audit left the archive intact.

## First audit of websites and reusable sections

**Start with the section picker.** The [picker](src/routes/sections/+page.svelte) links out to Lens, but the [shared catalogue](src/lib/sections.ts) has no Lens entry. It builds links with `section=`. [Lens](src/lib/lens/score.ts) expects `chapter=` for a story or `solo=` for an isolated scene. The [three independent sites](evidence/lens-features-data.mjs) also use section anchors or chapter numbers.

Add a URL resolver for each collection and preserve existing numeric bank IDs. Verify that someone can save a mixed sequence, reload it, open each item directly and return in the same order. This would make the existing work easier to reuse before the next batch.

### What is already covered

These are selected saved build reports. A chapter position may reuse a template or effect, so counts describe navigable content. The reports cover different collections and builds.

| Collection                            | Recorded projects | Recorded sections or positions | Evidence                                                |
| ------------------------------------- | ----------------: | -----------------------------: | ------------------------------------------------------- |
| Flagships                             |               120 |                          2,514 | [Build](evidence/flagships-build.json)                  |
| Festival                              |               200 |                         12,800 | [100 2D and 100 3D sites](evidence/festival-build.json) |
| Duet                                  |             2,000 |                      1,280,000 | [Paired editions](evidence/duet-build.json)             |
| Lens stories                          |               500 |                         12,000 | [20 shared families](evidence/lens-build.json)          |
| Breakwater, Atlas of the Sun and Axis |                 3 |                             16 | [Independent site checks](evidence/lens-features.json)  |

The [Lens similarity audit](evidence/lens-similarity.json) found 12,000 distinct chapter bodies. Its 11,000 interior positions use 440 templates, each repeated 25 times. Ten poster pairs still meet the 0.95 correlation threshold. This comparison measures thumbnail composition and cannot establish motion quality or creative originality.

### What the source shows

The first pass parsed all **188 tracked Svelte components** in `src`, `scenes` and `transitions` with the Svelte compiler. There are 94 page components in 34 top-level route directories. Dynamic routes can each serve many projects.

| Native element or attribute | Component files containing it |
| --------------------------- | ----------------------------: |
| Range input                 |                            53 |
| Canvas                      |                            30 |
| Footer                      |                            29 |
| Dialog                      |                            25 |
| Form                        |                             3 |
| Table                       |                             0 |
| Static email or file input  |                             0 |
| Explicit `aria-invalid`     |                             0 |

The forms support a [project brief](scenes/Agency.svelte), a [visit itinerary](scenes/House.svelte) and the [Relay library](src/routes/relay/+page.svelte). Counts include literal Svelte elements. Dynamically generated DOM, custom widgets and static HTML require separate review.

### Three proposed builds

| Priority | Website and section sequence                                                                                                                        | Motion and interaction to prove                                                                                                                       |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1        | **Night train reservations** — route map, timetable, carriage cutaway, seat choice, passenger details, review, ticket, footer                       | Keep the selected journey visible as the map becomes a seat plan. Support unavailable seats, inline corrections, backtracking and keyboard selection. |
| 2        | **Independent camera shop** — exploded lens, sample viewer, specification table, side-by-side comparison, configuration, cart, order review, footer | Match the lens aperture to the comparison wipe. Preserve the chosen model and options when switching between 3D and table views.                      |
| 3        | **Print submission studio** — exhibition wall, artist brief, file selection, crop, paper proof, accessibility description, review, receipt, footer  | Let a local image move from a flat crop to a folded proof. Include invalid-file recovery, undo and a static preview for reduced motion.               |

Keep each site independently art-directed. Give each reusable section a stable direct link, keyboard access, a reduced-motion layout and a defined return state. Start with local demo data and clearly label simulated bookings or orders. Record the route, input method and viewport for every tested flow. Physical phones and 120 Hz displays remain unverified.
