# Tools and dependencies

[Production agreement](../../MOTION-PLAN.md) · [Family register](FAMILIES.md) · [First ten](PILOTS.md)

The bank hosts in SvelteKit. A plain JavaScript module can consume the same controller in a custom SPA. [Webflow](https://help.webflow.com/hc/en-us/articles/40538857574419-Use-GSAP-in-Webflow) is a separate authoring and delivery option. Pick a single owner for each Webflow interaction and confirm which GSAP plugins the page already loads before attaching an embed. Test the published preview, resize behaviour and navigation cleanup. No Webflow account or project changes form part of this plan.

## Medium key and working palette

| Register medium | Start with | Decision and fallback |
| --- | --- | --- |
| GSAP | GSAP timelines, [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/), [Lenis](https://github.com/darkroomengineering/lenis) when smoothing helps | Pin the stage while sections transform. Return to unpinned landmarks with skip links. |
| DOM | Svelte, CSS scroll timelines where supported, Web Animations, View Transitions, [SplitText](https://gsap.com/docs/v3/Plugins/SplitText/) | Use words, lines or selected characters. Keep a single accessible reading and intact links. Rebuild line breaks when fonts or width change. Use Motion or Anime.js for independent small gestures. |
| SVG | Native paths, DrawSVGPlugin, MorphSVGPlugin, MotionPathPlugin, Flubber, svg-path-properties | Match path topology and keep an intact final illustration. Test a pre-authored Lottie when complex timing is fixed. |
| Canvas | Canvas 2D, OffscreenCanvas where supported, perfect-freehand, Rough.js, simplex-noise, OpenType.js | Store editable pressure samples, seeds and path order. Use a finished drawing plus captions if live rendering fails. Check font parsing and embedding rights. |
| PixiJS | PixiJS sprites, masks, meshes, authored pose sheets | Animate silhouette and contact poses. Consider Rive for branching gestures. Retain key poses in a static sequence. |
| Film | HTML5 video, [requestVideoFrameCallback](https://developer.mozilla.org/en-US/docs/Web/API/HTMLVideoElement/requestVideoFrameCallback), poster and caption tracks | Use short seekable encodes. Coalesce seeks and discard stale work on reversal. Use [WebCodecs](https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API) with a tested demuxer only for precise frame control. Show stills and transcript if blocked. |
| Three.js | Three.js, glTF/GLB, real meshes, skinning, lighting, instancing and level of detail | Budget draw calls, decoded textures and shadows. Static render, accessible selection controls and an alternative product view survive GPU loss. |
| GLSL | [WebGL2](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API), GLSL ES, OGL or Three.js, gl-matrix | Use fragment passes, depth, signed distance fields and ping-pong textures. Detect framebuffer support and fall back to a lighter pass or poster. |
| WGSL | [WebGPU](https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API) compute and render passes with WGSL, or [Three.js WebGPU and TSL](https://threejs.org/manual/pages/webgpurenderer) | Request a device, check limits and handle device loss. A compute pipeline needs an explicit alternative. Use a WebGL2 approximation, baked sequence or still. |
| Physics | @dimforge/rapier3d-compat for rigid bodies in 3D, matter-js for 2D, custom constraints for deformables | Fixed steps with capped catch-up. Restore checkpoints for reverse playback. Provide direct state controls for visitors who cannot drag. |
| D3 | D3 modules below, TopoJSON, world-atlas and chroma-js | Use data scales and layouts with DOM, SVG or Canvas. Supply underlying values, units and a table. |

Other installed GSAP modules to try where justified include Flip for spatial continuity, Draggable and InertiaPlugin for a physical dial, Observer for a bounded gesture area, ScrollToPlugin for native navigation, CustomEase for timing and ScrambleTextPlugin for transient labels. Keep ScrollSmoother out of a Lenis scene. Tempus is an alternative clock for a standalone experiment. Never run two clocks on one simulation.

## Additional candidates and asset pipeline

These are proposals. Pin a tested version for the chosen host only after checking licence, asset rights, compatibility, bundle cost, cleanup and fallback. None was added to the manifest for this plan.

| Tool | Intended test | Pass condition |
| --- | --- | --- |
| [Rive](https://rive.app/docs/runtimes/web/web-js) with `@rive-app/webgl2` or `@rive-app/canvas` | F005, original .riv rig with idle, react, wait and recover states | A second input interrupts cleanly. Keyboard and touch reach the same poses. [Webflow option](https://help.webflow.com/hc/en-us/articles/50272089911059-Control-Rive-animations-with-Interactions-with-GSAP) |
| [LottieFiles](https://docs.lottiefiles.com/en) with `@lottiefiles/dotlottie-web` or [lottie-web](https://github.com/airbnb/lottie-web) | F003, test a short line-art loop from an original vector export | Compare masks and stroke order with the source at five progress values. Use one player. [Webflow option](https://help.webflow.com/hc/en-us/articles/47347661565203-Using-Lottie-actions-in-Interactions-with-GSAP) |
| Blender, [glTF Transform](https://gltf-transform.dev/) CLI and [Basis Universal](https://github.com/BinomialLLC/basis_universal) | F004 and F010, bake lighting, export glTF, encode textures in KTX2 | Compare ETC1S for colour against UASTC for detailed normal maps. Inspect mip seams, text, colour space, transfer size, transcode delay and GPU memory on mobile. |
| [KTX2Loader](https://threejs.org/docs/pages/KTX2Loader.html) and [DRACOLoader](https://threejs.org/docs/pages/DRACOLoader.html) from Three.js addons, Meshopt alternative | F004, GLTFLoader with device-aware texture transcoding and a geometry decoder | Compare raw geometry, Draco and Meshopt for file size and time to first useful frame. Choose one geometry path per asset. KTX2 holds texture payloads. Draco compresses geometry. Ship decoder assets matching the pinned loaders. |
| [Threlte](https://threlte.xyz/docs/reference/core/getting-started) `@threlte/core`, [three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh) | F141, declarative scene or accelerated picking in dense interiors | Use either independently if scene ownership or raycast time improves. |
| [postprocessing](https://github.com/pmndrs/postprocessing), [webgpu-utils](https://github.com/greggman/webgpu-utils) | F010 WebGL compositing or F002 WGSL buffer layouts | Measure extra render passes and verify output with effects disabled. |
| [MapLibre GL JS](https://github.com/maplibre/maplibre-gl-js) | F329, interactive spatial data | Use only when tiled geography adds value. Record licensing and provide a list view. |
| Blender, hand-drawn cels, vector editor, After Effects with Bodymovin, FFmpeg | Artwork, pose sheets, vector exports, seekable clips and contact sheets | Retain editable masters and provenance. Compare export with original at actual phone size. |

## Liquid effects have different requirements

- **F002 pigment.** Inject velocity and dye separately. Advect, estimate divergence, iterate pressure, subtract the gradient and composite the dye over paper. Test fixed simulation steps, capped resolution and seeded checkpoints. On a fast reverse seek, use cached states or the baked pass. Do not integrate negative time.
- **F021 meniscus and F030 magnification.** Start with analytic distance fields and refracted UV coordinates. Clamp samples at borders. Keep text readable in a separate layer.
- **F024 paper and F032 wax.** Model fibre direction or cooling as a persistent mask. Compare an actual hand-painted baseline before approving the shader.
- **F034 caustics and F040 waves.** Separate the height field, normals and projected light. Inspect shallow angles and edges. Supply a still with the same diagram and labels.
- **F010 glass.** Reflect the room in the ribs and distort only the background sample. Keep the focus cursor and essential labels crisp. Compare a mesh pass with the cheaper screen-space implementation.

## Installed baseline

Checked locally on 1 January 2027 against [package.json](../../package.json) and the installed package manifests. The [lockfile](../../pnpm-lock.yaml) records the dependency graph. These are pinned inputs, with no claim that they are the latest registry versions. Node 26.15.1 and pnpm@12.31.0 are the project targets. The inspection shell reported Node 26.13.1, so select the project runtime for a future build.

### Runtime (39)

| Direct dependency | Manifest pin |
| --- | --- |
| `@dimforge/rapier3d-compat` | `0.21.0` |
| `@fontsource-variable/roboto-flex` | `6.0.2` |
| `@fontsource/archivo-black` | `6.0.1` |
| `@fontsource/barlow-condensed` | `6.0.3` |
| `@fontsource/bodoni-moda` | `6.0.2` |
| `@fontsource/instrument-serif` | `6.0.1` |
| `@fontsource/manrope` | `6.0.1` |
| `@fontsource/space-grotesk` | `6.0.2` |
| `@fontsource/space-mono` | `6.0.2` |
| `animejs` | `5.1.0` |
| `chroma-js` | `3.3.2` |
| `d3-chord` | `3.0.2` |
| `d3-contour` | `4.0.3` |
| `d3-delaunay` | `6.0.6` |
| `d3-ease` | `3.0.2` |
| `d3-force` | `3.0.1` |
| `d3-geo` | `3.1.2` |
| `d3-hierarchy` | `3.1.3` |
| `d3-interpolate` | `3.0.2` |
| `d3-polygon` | `3.0.2` |
| `d3-scale-chromatic` | `3.1.1` |
| `d3-shape` | `3.2.1` |
| `flubber` | `0.4.2` |
| `gl-matrix` | `3.4.4` |
| `gsap` | `3.15.1` |
| `lenis` | `1.3.32` |
| `matter-js` | `0.20.0` |
| `motion` | `15.1.0` |
| `ogl` | `1.0.11` |
| `opentype.js` | `2.0.2` |
| `perfect-freehand` | `1.2.3` |
| `pixi.js` | `8.24.0` |
| `roughjs` | `4.6.6` |
| `simplex-noise` | `4.0.3` |
| `svg-path-properties` | `2.2.1` |
| `tempus` | `1.0.0` |
| `three` | `0.188.0` |
| `topojson-client` | `3.1.0` |
| `world-atlas` | `2.0.2` |

### Build, type support and verification (27)

| Direct dependency | Manifest pin |
| --- | --- |
| `@sveltejs/adapter-static` | `4.0.3` |
| `@sveltejs/kit` | `3.7.1` |
| `@sveltejs/vite-plugin-svelte` | `7.4.0` |
| `@types/chroma-js` | `3.1.3` |
| `@types/d3-chord` | `3.0.6` |
| `@types/d3-contour` | `3.0.6` |
| `@types/d3-delaunay` | `6.0.4` |
| `@types/d3-ease` | `3.0.2` |
| `@types/d3-force` | `3.0.10` |
| `@types/d3-geo` | `3.1.1` |
| `@types/d3-hierarchy` | `3.1.7` |
| `@types/d3-interpolate` | `3.0.4` |
| `@types/d3-polygon` | `3.0.2` |
| `@types/d3-scale-chromatic` | `3.1.0` |
| `@types/d3-shape` | `3.2.0` |
| `@types/flubber` | `0.4.0` |
| `@types/matter-js` | `0.20.2` |
| `@types/opentype.js` | `1.3.10` |
| `@types/three` | `0.188.0` |
| `@types/topojson-client` | `3.1.5` |
| `@types/topojson-specification` | `1.0.5` |
| `fflate` | `0.8.4` |
| `playwright-core` | `1.66.1` |
| `svelte` | `5.64.0` |
| `typescript` | `7.1.2` |
| `vite` | `npm:@voidzero-dev/vite-plus-core@8.4.5000` |
| `vite-plus` | `1.12.0` |
