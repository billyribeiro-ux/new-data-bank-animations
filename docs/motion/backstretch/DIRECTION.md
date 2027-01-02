# Backstretch · Direction for owner review

[Visual board](index.html) · [Current-build audit](../../../evidence/new-motion/backstretch-review/README.md) · [Reference research](REFERENCES.md) · [Production feasibility](PRODUCTION.md) · [Study and prompt](STUDY.md)

**Recommendation for STACK-013**  
Test **The Camera Changes Hands** with one filmed exchange. The current site is rejected. The proposal has no approval. No shoot, rights purchase or rebuild has been commissioned.

## Three films that would make three different sites

All three keep the fictional kilometre, five adult athletes, four passes and five locations in the [film brief](../FAMILIES.md#f001). Each row on the visual board represents a separate interpretation.

### A · The Camera Changes Hands

A sports campaign for people who want to feel how a relay works. A runner has the camera’s attention for exactly as long as they carry the baton. At first the camera can barely keep up with Eli. As Mara extends her hand the lens stops gaining on him. For a few frames both athletes share the composition. His fingers lift. She takes the frame with her. At the finish the camera finally stops, and the team comes back into it.

**The visitor controls time.** Scroll through each transfer, stop on the shared grip, reverse it or follow the receiver. An exchange index jumps straight to the instant of contact. The opening title has weight and width, with cool silver highlights on skin and one vermilion cylinder. Lettering leaves with the first shoulder. Each later name arrives once the new runner has established a stride. No labels cover the hands.

**Production risk.** The shot fails if a wrist is hidden, the camera changes subject too early or the phone crop separates the hands. One properly photographed take can test every one of those risks. The rest of the kilometre is condensed with visible editorial cuts between strides.

### B · Blind Side

A dual portrait of trust for a spectator curious about the moment before a pass. A hard, pale sky and direct flash isolate two different states. On the left, the giver is breathing hard. On the right, a receiver tries to hear a call without looking back. Compact first-person lines sit along the outer margins. The boundary disappears **before** contact as a synchronized two-shot takes over. Only the giver’s view includes the baton during the split.

**The visitor chooses whose cue to follow.** At a stopped approach, choose Give or Receive by keyboard or tap. The active portrait expands. A field-recorded footfall or call and its written equivalent identify the cue. Play forward to see when the receiver actually moves, then replay the other side without losing the instant. On phones use stacked portraits, followed by a full-width shared shot. The ending pairs what each runner expected with what their teammate did.

**Production risk.** Two cameras with matching timecode, a shared wide shot and interviews are needed. A split can compete with the grip. It also approaches [Last Crossing](../PILOTS.md#f008) if perspective changes become a narrator switch. Keep attention on the decision to move.

### C · The City Watches

A city portrait for a visitor who prefers discovering a route. Warm, desaturated dawn colour. The camera waits at five inhabited vantage points. A track official lowers a flag. A market worker turns before we see a runner. Wind lifts a vendor’s awning. At the river the athlete is briefly small against the whole span. Empty space belongs to the world the team is crossing. Location names sit in the architecture’s negative space like a quiet film credit.

**The visitor chooses where to stand.** Start at any location in a photographic route index. Scroll from the first sign of an approaching runner through a close pass at a stationary foreground camera. A real person or post briefly occludes the departure. Carry the movement into the next location. On phones use a separate angle sighted down the route. The ending lets the visitor return to a witness and see the seconds after the runners left.

**Production risk.** Five working environments, extras, permits, weather and matched light. In the wide view the baton can disappear. Each transfer still needs a foreground view. The city could become the subject at the expense of the relay.

## Why A goes first

| Criterion | A | B | C |
| --- | --- | --- | --- |
| Can a muted visitor identify the carrier? | Framing follows possession | Requires disciplined split and merge | Vulnerable in distant views |
| What changes when scrolling reverses? | Grip, weight and camera allegiance reverse together | Two reactions become comparable | The witnesses anticipate the runner again |
| Does a small proof test the premise? | One pass, one practical cover | Needs synchronized portraits, cue and master | Needs two connected locations to prove space |
| How does it differ from an approved stack? | Possession drives camera movement, unlike Velodrome’s print inspection | Risk of repeating Last Crossing | Place drives the edit, with no branching narrator |

On [Norris](REFERENCES.md#lando-norris) the same face can hold the page, become a photograph and cede the space to lettering. In [Podium](REFERENCES.md#additional-production-references) a visual motif returns with a different purpose at the end. A takes both lessons into the action itself. The viewer should know who has the baton even with names, distance and colour removed. B and C are viable alternatives if the commission changes to a portrait or a city story. Combining all three would dilute that test.

## A · Proposed edit

- **Direction** — A monochrome sports editorial. Dense blacks with detail in fabric, bright rim light, unbranded white and graphite kit. Use one physically marked vermilion baton. Grade skin, concrete and metal together. Track the actual cylinder if selective colour is needed.
- **Motion** — Cinematic pacing. Force comes from foot strikes, parallax in the exposure, changes in camera speed and the time spent on a transfer. The image moves as soon as the visitor advances.
- **Signature** — The camera changes runner after the giver releases. In reverse, it finds the giver again through the same frames.
- **Supporting layer** — One custom narrow upright wordmark, a restrained humanist sans for copy, tabular numerals only for leg markers. A clear focus state and short press response. Retire the permanent dashboard, both drawn runners and the simulated metre counter.
- **Stack** — SvelteKit semantic pages, a native scroll coordinate, local shot timing in TypeScript and filmed media. A sticky frame only where the shot calls for it. Start without a smoother or a live 3D renderer.

### First proof · stadium to underpass

The following is a shooting brief. Fractions are proposed positions over **one approximately 1.35-screen trial span**, adjustable after footage review. They are not time measurements. Lock a single photographed transfer from reach through separation. Record 50/60 fps coverage and a high-frame-rate option for the grip. Choose once in the edit. Avoid interpolated fingers. Rehearse with the athletes to agree the passing side, hand sequence and sightline.

| Cue | Wide frame | Phone frame | Timing and UI |
| --- | --- | --- | --- |
| 0–22% · close | Shoulder-height lateral track. Eli in white on the left, Mara in graphite entering ahead at the right. Near rail passes faster than stands. | Wider inset of the same take or a synchronized portrait camera. Keep both wrists inside the inner frame. | Start on a moving stride. The index retracts to one reachable button. |
| 22–46% · reach | Settle the free end of the baton near centre. Shoulder motion slows in the composition while the ground continues its sweep. | Allow faces to leave the portrait if necessary. Protect fingers and both baton ends. | Spend more travel per source frame. No text arrives over the gesture. |
| 46–60% · shared | Receiver’s fingers close, giver remains in contact. The old grip starts to open. One uninterrupted exposure. | Same event, both wrists and contrast behind the fingers. A wide inset is preferable to a crop through a hand. | Set the exchange anchor from the actual shared-grip frame. Expose previous/contact/next frames with buttons. |
| 60–82% · release | Eli’s hand falls behind. Take up Mara’s acceleration. Show a complete unsupported stride and let Eli drift naturally towards the edge. | Preserve the space her arm moves into. Her shoulder becomes the centre. | The new name and leg enter **after** release and the first stride. |
| 82–100% · departure | On a later stride a real concrete pier passes close to the lens. Match the exit on hand, shoulder height, direction and foot phase. Tunnel light travels over the same kit. | Use the actual foreground pass in the portrait angle. Keep the point of reappearance predictable. | Cut only after possession is clear. Reverse through identical source frames, including the pier. |

The opening comes from the new footage. Keep the cover’s face, sharp orange cylinder and dark air around the headline. Start tight on Eli held at the blocks, with a breath lifting the vest. A grip insert cuts on pressure to the spike and then the first drive. The typography clears into the space he leaves. This resolves the current jump backwards from a sprint to a start.

### Route and transitions if the proof holds

These are editorial units, with starter scroll lengths in viewport heights. Angles within one event are coverage. Final navigation and section count follow the cut.

| Place | Distinct material and action | Exit | Starting travel |
| --- | --- | --- | --- |
| Stadium | Set, grip, launch, first approach. A low 28–35 mm view rises into a 50 mm lateral track. Establish the gap before closing it. | Eli → Mara. Hold the grip in the master. One settled stride, then the concrete pier. | 1.6 + 1.35 |
| Underpass | Exposure changes along the runner. A profile nearly becomes a silhouette, then clears. The waiting hand is lit before the face. | Mara → Teo in the last stripe of sun. His near shoulder crosses the lens as he turns into the street. | 0.85 + 0.95 |
| Market | Let a long lens compress carts and spectators. A shoulder slips around a real obstacle. A shorter lens reveals Jules matching pace. | Teo → Jules in a clear gap. Cloth fills one edge after release and cuts on its snap to wind on the bridge. | 1.1 + 0.8 |
| Viaduct | Open the frame and horizon. Record a gust moving the kit, then narrow to the last two hands. Reserve the longest slowdown for this release. | Jules → Nia. A passing truss shadows her face. Cut from the next foot strike to cinder at the stadium entrance. | 0.75 + 1.55 |
| Oval | A low bend reveals the other four beyond the tape. Acceleration outruns the pan. Hold the chest breaking the tape through recoil. Let the camera stop. | Let teammates enter the frame and hands settle around the baton. A contact still opens the four-exchange index. | 1.25 + 0.9 |
| After the line | Ordinary reading flow with team, shoot credits, accessibility options, replay, exchange links, copy link and return to Atlas. | Each exit has a name and destination. | Unpinned |

### Asset order and controller contract

1. **Before a timeline**, secure one two-runner take and its portrait solution, a matched passage into shade, a clean environment plate, room tone if useful, and a chart for grading. Log performer, costume, baton mark and hand, shot ID, lens height, frame rate, timecode, colour transform, crop, release and usage scope. [Tools, sourcing and rights](PRODUCTION.md) cover commissioned, licensed and synthetic options. The [study](STUDY.md) is for framing only.
2. **Edit the action first.** Mark approach, first shared grip, last shared grip, sole possession and clear exit by source frame. Author a wide and a phone edit with the same events. Use the same take for a poster and its first moving frame. Deliver still alternatives from those events, short seekable clips and optionally a narrow frame sequence for contact. Record the permission for each derivative. No generated human rig or transformed still is a substitute for the performance.
3. **Give scroll one owner.** A measured document offset maps into a shot’s local frame table. Playback advances that same offset. A gesture immediately cancels programmatic advancement. Pause freezes the requested pose. Queue the latest desired frame, discard obsolete completions on reversal and hold the last valid image until its replacement is ready. Preload adjacent material based on direction. On a large jump seek directly into the destination. No catch-up parade of skipped shots.
4. **Make the event addressable.** Preserve #s1–#s20 and ?solo=1–20 through a reviewed mapping to the new cut. In particular 04, 08, 12 and 16 must resolve to contact. Use an explicit history entry for a chosen jump, passive replacement for reading progress, and a shot ID plus local fraction across resize, reload and return. Keep native keys and focus on controls intact. Use no viewport-wide drag capture. Stop listeners, animation work and decoder jobs on exit.
5. **Design the quiet version first.** No pinning. Supply an ordered reading view, a distinct shared-grip still for each pass, optional before/after controls with descriptive labels, and a finish image only at the finish. If a frame fails, retain a relevant poster or legible text, a retry and the next link. Server-render the headings, routes and credits. Any audio is opt-in, with equivalent text.
6. **Inspect before expansion.** Compare the same instant by slow approach, fast reversal, direct URL, isolated view, resize and reload. Test both crops with labels off. Check 1× and interrupted playback, a delayed seek, missing media and reduced motion. Start with the bank’s 2 MB compressed initial budget. On named hardware measure input-to-presented-frame latency, p95 frame intervals, layout movement, bytes and memory after five exits. Aim for 60 fps on the reference desktop and 30 on a lower-power phone. Report misses and actual devices.

## Independent critique and decision

A second reviewer challenged three things on the board. The top photograph shows an open palm **before** contact. A conventional full-height phone crop would cut through the grip. The last wide would lose the runner entirely. The proposed master, portrait coverage and foreground pass respond to those concerns. The reviewer also asked for different body states in B, visible witnesses in C and an ending where the camera stops chasing. None of those future shots is claimed as finished.

**Review question for the first proof** — With the copy hidden and sound off, can a new viewer point to the last frame both athletes hold the baton, identify who carries it next and explain where they went? If direction, grip or location requires a caption, recut or reshoot. Owner review of that proof precedes a full reconstruction.
