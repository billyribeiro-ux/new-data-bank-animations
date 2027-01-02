# Backstretch · Production feasibility

Decision support for STACK-013 at `a431fa93` · Owner review pending

**Film one exchange before building a timeline.** For [F013](../FAMILIES.md#f001), viewers must see the receiving grip close before the giver lets go, then follow the new runner through a change of light.

## What exists

The [tracker](../../../PRODUCTION-TRACKER.md) identifies the [five WebPs](../../../static/atlas50/relay/) as generated. They total **647,888 bytes**. Atlas contains no relay footage, layers, depth maps or 3D scene.

| Frame | Native pixels | What the shot can establish |
| --- | --- | --- |
| [Stadium](../../../static/atlas50/relay/1.webp) | 1536 × 1024 | Sweat, white kit, orange metal, deep shadow to the left. Already mid-stride. |
| [Underpass](../../../static/atlas50/relay/2.webp) and [market](../../../static/atlas50/relay/3.webp) | 760 × 504 each | Shafts of light, then a crowd panning past. Each runner is alone with the baton. |
| [Viaduct](../../../static/atlas50/relay/4.webp) | 760 × 504 | Open palm before transfer. No evidence of the closing grip or release. |
| [Finish](../../../static/atlas50/relay/5.webp) | 760 × 504 | Frontal celebration at the tape. Filling 1920 CSS px requires 2.53× enlargement even before [the push-in](../../../src/lib/atlas50/Relay.svelte). |

## Acquire the performance

Commission a continuous lateral take with two trained adult runners, one marked vermilion baton and unbranded kit. Film approach, contact, release and two strides of separation. Let a real pillar cover the lens on the *next* stride. Match the exit on carrier, hand, direction, lens height and stride phase. Capture an empty pass for compositing and a high-frame-rate detail take.

Review both wide and portrait crops forward, backward and frame by frame without labels. Reject a duplicated baton, slipping grip, sliding foot, cropped wrist or concealed transfer. Extract posters and reduced-motion frames from approved takes. Log releases, location permissions, source IDs, timecodes, grade and permitted uses.

Original still generation is available for lighting studies. No video generator is connected. The directory lists [Higgsfield](https://higgsfield.ai/image-to-video-ai) as uninstalled. Its documentation warns of changes in faces and details. Apply the same contact test to any synthetic footage.

Consider [Adobe Stock](https://stock.adobe.com/license-terms) photos or footage only for [commercially cleared](https://helpx.adobe.com/stock/help/usage-licensing.html) environmental inserts. [Terms §7.1(A,H)](https://www.adobe.com/go/stockterms) restrict standalone access and machine-learning use. Keep stock originals outside the distributable bank. Exclude stock-derived material from model training and evaluation. Secure separate rights for those uses on commissioned work. No media acquired.

## Deliver and test

- [DaVinci Resolve](https://www.blackmagicdesign.com/products/davinciresolve) 21.2.1 is installed for masking and grading, verified by metadata only. FFmpeg and ffprobe 9.0.2 are present. Compare short H.264 MP4s with frequent keyframes against extracted WebP frames around contact. Bound the cache. Twelve decoded 1920 × 1080 RGBA frames occupy about 95 MiB.
- Use native scroll, one pending seek and a poster until the shot is ready. Measure timestamps with [video frame callbacks](https://developer.mozilla.org/en-US/docs/Web/API/HTMLVideoElement/requestVideoFrameCallback), which can run a refresh late. Reserve [WebCodecs](https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API) and a demuxer for measured seek failures.
- Blender was absent from PATH and Applications. [Three.js](https://threejs.org/manual/pages/webgpurenderer) includes WebGPU and WebGL 2 renderers. The filmed cut needs neither live 3D nor depth displacement.
- **Preview caveat** — A GET requesting `bytes=0-63` of [the opening still](http://127.0.0.1:4524/atlas50/relay/1.webp) returned HTTP 200 and all 300,336 bytes without `Content-Range`. Verify [HTTP 206](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Range_requests) on the actual MP4 host before measuring uncached video seeks. This probe tested only the still.

## Keep the current toolchain

All 39 runtime and 27 development pins agree across the [manifest](../../../package.json), [lock importer](../../../pnpm-lock.yaml) and installed manifests. The 19 declared Node engine ranges and 10 peer checks between direct packages pass under the pinned runtime. The default shell selects Node 26.13.1 and an unconfigured pnpm shim. Selecting the existing mise Node and pnpm store binaries for this check gave [Node 26.15.1](https://nodejs.org/en/blog/release/v26.15.1) and [pnpm 12.31.0](https://pnpm.io/installation). No global change needed.

[SvelteKit 3.7.1](https://svelte.dev/docs/kit/migrating-to-sveltekit-3) with Svelte 5.64.0, plugin 7.4.0, [adapter-static 4.0.3](https://svelte.dev/docs/kit/adapter-static), [strict](../../../tsconfig.json) TypeScript 7.1.2 and [Vite+ 1.12.0](https://viteplus.dev/guide/migrate) meet the documented minimums. The CLI reports Vite 8.4.5 via `@voidzero-dev/vite-plus-core` 8.4.5000. GSAP 3.15.1, Lenis 1.3.32, Three.js 0.188.0 and Playwright Core 1.66.1 are installed. `pnpm exec tsc --noEmit --incremental false` passed. This check excludes a fresh production build and Svelte component validation.
