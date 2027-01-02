# F015 · Return Address

Creative proposal and production log · STACK-015 · SITE-001 · Owner approval pending

**Direction** — Immersive WebGL studio and a printed railway timetable, with a miniature set in lacquer red, blue spruce, paper and brass.  
**Movement** — Editorial cinematic. Reverse the journey of a misdelivered letter, from a single house to the airfield.  
**Signature** — A brass flap lifts, the envelope tilts on edge, and we slip through a working letterbox into a room of sorting machinery.  
**Supporting layer** — Letterpress labels, one chapter index, a route choice and a printable dispatch record.  
**Stack** — Native scroll and a measured Svelte document driving one Three.js perspective camera. All movement can be rewound.

## Audience and task

For visitors to a fictional postal museum. No one lives at Number Six anymore. Return the letter to its writer, who spends half the year on an island and half on the mainland. Pick a forwarding address, follow the corresponding pigeonhole and collect a dispatch receipt. All place names, addresses, services and events are fictional. No personal data or delivery request leaves the device.

The [earlier study](../../../../static/atlas50/audit.html#s15) repeats an illustration of a shrinking envelope. This production calls for an actual aperture, multiple scales of architecture, rotating conveyors and a choice whose consequences remain visible after the input has gone.

## Storyboard and motion plan

| Stop | Action | Camera and connection |
| --- | --- | --- |
| 01 | Unclaimed letter | Airmail paper in a deep red door. Read the title at left. |
| 02 | The vacant house | Tilt around the corner of the stamp. Find the six. |
| 03 | Brass hinge | The flap lifts and the letter turns edge on. |
| 04 | The aperture | Cross the sill with the dark edges just above and below the lens. |
| 05 | Night desk | Follow the falling envelope toward the clerk’s table. |
| 06 | Forwarding order | Select an island or mainland address. Change the letter in place. |
| 07 | Cancellation | The rubber die falls and leaves a circular return mark. |
| 08 | Register | Rise from the press to find an illuminated pigeonhole. |
| 09 | The sort | Pass between the wooden partitions of the selected route. |
| 10 | Exchange floor | Pull above parcel trains into a taller vaulted hall. |
| 11 | Rollers | Drop near the roller bed to inspect the paper travelling against the other mail. |
| 12 | Transfer | Follow the selected side of the belts and the crossing freight. |
| 13 | The climb | Look down the conveyor and rise toward the gallery. |
| 14 | Gantry | Pass the steel at the entrance of a hangar. |
| 15 | Dispatch clock | Look up at the time over the freighting floor. |
| 16 | The bay | Find the appropriate departure lane among the loading carts. |
| 17 | Apron | The roof disappears and the runway lamps lead to the aircraft. |
| 18 | Air mail | Meet the propeller and the nose of the plane. |
| 19 | Departure | Follow the aircraft as it starts its run. |
| 20 | Receipt | Download the selected address and dispatch details or trace the route again. |

**Desktop keyframes** — Keep the slot to the right of the title at 01, sweep the rows of desks beneath the lens at 10, hold the runway horizon behind the receipt at 20. **Portrait** — Move the focus to the upper half and set the copy below the handoff. For reduced motion and graphics failure, give the same route choices in an unpinned reading edition.

## Asset plan

Author the miniature in code from original meshes, lit and instanced in Three.js. Draw a postal emblem, lighthouse and tree stamps, ink, paper fibres and hand-set signage locally. Keep all print and useful controls in HTML or SVG. No borrowed imagery, models, film or audio. Use existing type packages.

## Production and review

Open [the story](http://127.0.0.1:4519/atlas50/return-address/), [the forwarding desk](http://127.0.0.1:4519/atlas50/return-address/#s6) or [the exchange alone](http://127.0.0.1:4519/atlas50/return-address/?solo=10). Scroll either way, use the arrow keys, or choose a stop in the index. Muir Island is the default. Choosing Port Alder changes the postmark, pigeonhole, conveyor, dispatch clock, service and receipt for this tab. The souvenir is a local SVG.

- [Page and input](../../../../src/lib/atlas50/post/ReturnAddress.svelte) use a sticky viewport, 20 measured sections and native scroll. Explicit jumps add history. Passive position changes replace the current hash. Reduced motion and WebGL failure retain the controls in a reading edition. Without scripting, the server renders the story text.
- [Set](../../../../src/lib/atlas50/post/depot.ts) and [camera](../../../../src/lib/atlas50/post/flight.ts) share a position on one reversible path. Repeated steel, paper and timber use instanced geometry. A moving shadow camera, local lamps and a generated Three.js room environment light the scene. The renderer loads on demand, skips unchanged frames and disposes GPU resources on teardown.
- [Print artwork](../../../../src/lib/atlas50/post/ink.ts) and [copy and ticket](../../../../src/lib/atlas50/post/route.ts) are original to the project. Fonts come from the existing Fontsource packages for Bodoni Moda, Instrument Serif, Space Mono, Manrope and Barlow Condensed. No network asset calls, additional packages, audio or external media were needed.

## Evidence

[Desktop, Muir Island](../../../../evidence/new-motion/F015/desktop.jpg) and [portrait, Port Alder](../../../../evidence/new-motion/F015/mobile.jpg) show all 20 stops and 19 intervening midpoint frames in reading order. Review also the [reading edition](../../../../evidence/new-motion/F015/reading.jpg) and [Chrome results](../../../../evidence/new-motion/F015/results.json). During review we lowered the brass six, cleared the air mail print, raised the crossbar above the pigeonhole signs, adjusted paper contact on the slope and separated the cart from the propeller.

Run `node evidence/new-motion/F015/check.mjs` against port 4519 or set `BASE` to a local origin with a trailing slash. Use `node evidence/new-motion/F015/inspect.mjs 1280x800 0,0.5,1` for the first two stops and midpoint. Set `SECOND=1` for the alternative address and `OUT` to change the capture directory.

Chrome 159 passed 200 layout checks across ten viewport sizes, wheel and arrow controls, index navigation, back and forward, reload, route persistence, download, replay, touch emulation, simulated WebGL loss and 20 reduced-motion solo URLs. A separate WebGL check confirmed one section and positive draw counts for each of the 20 solo URLs. There were no browser warnings or errors in the final run. The 144-frame accelerated round trip at 1280 × 800 recorded a median and 95th percentile of 16.7 ms between animation frames. This measures local browser cadence. Testing on physical phones, Safari and low-power GPUs remains open. Creative approval remains with the owner.
