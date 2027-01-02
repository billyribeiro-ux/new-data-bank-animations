# Reference studies and technique catalog

[Agreement](../../MOTION-PLAN.md) · [Tools](TOOLS.md) · [Family register](FAMILIES.md) · [Worked example](families/F001/README.md)

## Reusable techniques

These are proposed combinations. The three .riv names are local conventions for future original assets. No matching files were present in the repository scan. A technique can serve many families. Each site loads only what its scenes use.

| ID | Combination | Job | Proof before reuse |
| --- | --- | --- | --- |
| K01 | Custom vanilla JS + CSS + Rive | Translate pointer, keyboard and chapter events into state-machine inputs | Interrupt inspection midway, restore focus and return to idle. Keep an HTML control. |
| K02 | Three.js + GLSL + depth maps | Give a layered still limited camera translation | Inspect depth edges, disocclusion and cropping. Use real geometry for large moves. Fallback to the still. |
| K03 | WebGL2 + custom GLSL | Distort a background through moving water or heat | Clamp texture edges, leave navigation stable and disable distortion independently. |
| K04 | Three.js + GSAP ScrollTrigger + optional Lenis | Scrub a physical camera through named poses | Compare a direct jump with forward and reverse arrival at each pose. |
| K05 | GSAP + `signature.riv` | Trigger a bespoke maker’s mark at an editorial pause | One cue, one drawing, a stable finished state on deep link. Use original lettering. |
| K06 | GSAP + `circuits.riv` | Highlight a route segment when its corresponding chapter becomes current | Select sectors out of order. Provide an equivalent HTML itinerary. |
| K07 | CSS masks or clip-path + GSAP | Carry a focal point between two different layouts | Check corners at portrait and ultrawide ratios. Replace masking with a cut on weak devices. |
| K08 | GSAP + CSS opacity and transforms | Sequence restrained entrances, caption handoffs and exits | Keep reading order and focus intact. Remove invisible interactive targets from navigation. |
| K09 | SPA router + `page-transition.riv` | Cover the old view, swap once the destination is ready, then uncover | Back, cancel, failure and missing Rive must all release the overlay. Announce the new heading. |
| K10 | Native CSS gradients and border framing | Give chapters a visual edge without a renderer | Check contrast in high-contrast mode and at 200% zoom. |
| K11 | GSAP + SplitText + HTML video + SVG or Lottie | Align an editorial line break to a filmed gesture and a drawn annotation | Check text after font load, stalled playback and reverse seek. Retain poster and captions. |
| K12 | WebGPU + WGSL compute | Simulate moving dye, granular flow or a flock | Test device loss, deterministic reset and a lightweight equivalent. |
| K13 | Three.js + KTX2/Basis Universal + Draco | Deliver a textured interactive object | Record decoder overhead and on-device visual differences against the uncompressed master. |
| K14 | Webflow Interactions + GSAP or a custom JS embed | Author a CMS-driven feature with a custom interactive insert | Only one owner for each property and timeline. Verify a real Webflow preview separately. |

## Lando Norris study

Inspected the [public homepage](https://landonorris.com/) in Chrome at 1400 × 850 on 1 January 2027. The page reported 13,004 CSS pixels of height and 12 section elements. Percentages are sampled positions within available scroll distance. These snapshots show composition. They do not identify the site's runtime, filenames, easing or exact cue times. [OFF+BRAND’s project account](https://www.itsoffbrand.com/our-work/lando-norris) provides design context.

| Scroll | Visible composition | Original experiment |
| --- | --- | --- |
| 0% | Portrait with equipment overlapping the face | F001 wheel shadow crosses printed race numbers, K02 |
| 4% | Image now framed against dark oversized type | Contract a banked track into a proof sheet, K07 |
| 9% | Large signature overlaps the type and smaller photograph | Draw an original mechanic’s inspection mark, K05 |
| 17% | Staggered coloured bars cover lines of copy | F006 hide and release individual clauses with printer’s rules, K11 |
| 27% | Scattered photographs inside the horizontal track | F001 move between staggered race proofs, K08 |
| 40% | Different leading image, small archival stills and a quote | Keep the quote stationary while evidence moves behind it, K11 |
| 58% | Large crop gives way to a dark object archive | F010 carry a bottle highlight into the index border, K07 |
| 72% | Objects in detailed frames above a curved boundary | F010 rotate one sample in its own plinth, K10 and K13 |
| 88% | Partner strip, oversized graphic and inset social media | F003 move contributor marks around one field recording, K08 |
| 99% | Framed footer with a central object and flanking links | F001 finish with a race ticket and two routes out, K10 |

## GPT-6.3 Astra study list

Published projects inform these experiments. Their original tools vary. The browser implementations below are proposals.

| Source | Principle to test | Assignment |
| --- | --- | --- |
| [Glass Armonica](https://developers.openai.com/showcase/glass-armonica) | One gesture produces aligned refraction, surface movement and feedback | F010 focus ring |
| [Afterlight](https://developers.openai.com/showcase/afterlight) | Separate fixed indirect light from changing surface reflections | F004 sunlit atrium |
| [Abyss](https://developers.openai.com/showcase/abyss) | Living movement should disturb the surrounding environment | F262 seagrass recovery |
| [The Bell Pond](https://developers.openai.com/showcase/the-bell-pond) | A direct manipulation changes a legible light path | F047 mirror cabinet |
| [Two Taps](https://developers.openai.com/showcase/two-taps) | A held pose lets the viewer anticipate a reply | F005 forecast pause |
| [Silk](https://developers.openai.com/showcase/silk) | A tiny interface detail motivates a change of scale | F221 woven edge |
| [A Little Longer](https://developers.openai.com/showcase/a-little-longer) | Follow a single light source across connected shots | F004 room sequence |
| [Yule Studio](https://developers.openai.com/showcase/yule-studio) | Separate background painting, character poses and atmosphere | F005 practical stage |
