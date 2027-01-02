# Dress Circle · STACK-016

**Recovery study, pending owner review.** A fictional open rehearsal for the audience of a contemporary dance house. The invitation is to choose where to sit, see a passage selected for that sightline and bring a personalized ticket home. No booking, account or payment.

## Design read

- A dark wine playbill printed in pale apricot, scarlet house lights and very fine rules.
- Tall Instrument Serif italic crosses practical Manrope labels. The masthead belongs to the theatre.
- A real fan of individually addressable seats shares the opening with a live photographic preview.
- The distance to the stage chooses a passage. The side of the room changes the framing.
- One measured tip into the stage, then an unhurried programme with short, independent tasks.

## Storyboard before implementation

1. **House lights.** Show the plan and preview together, with a suggested seat. At phone widths the stage and seats stack in one column. The selected row, number, sightline and entry action stay visible. Arrow keys move among available seats. A second visit restores the selection locally.
2. **The rake.** With native scroll or the entry action the selected chair remains lit as the plane rotates away. Other rows fall out of focus through contrast. The actual image of the chosen rehearsal expands from its frame to the edges as the seat chart drops below it. Returning reverses the motion. With motion reduced both states remain available in reading order.
3. **Rehearsal.** At full bleed each seating area opens a different photograph and choreographic idea. A stable return control goes back to the selected chair. The rest reads as a theatre programme built from rehearsal photography, dancer notes, floor marks, wardrobe, lighting, the technician's cues and the chosen ticket. On phone, preserve the focal point and give text its own line.

## Asset and engineering plan

Commission original still studies of a solo, duet and ensemble, plus backstage details and a curtain. Keep stage boards, side light, black wings and a restrained film texture continuous. No frame interpolation or simulated live dance. Use a semantic seat map, Svelte, GSAP for the reversible transformation and native vertical scrolling. Preserve twenty independent section addresses with an index and an isolated mode. Shared state should be recoverable without storage, and missing photography must leave controls usable.

The [previous implementation](../../../../src/lib/atlas50/paint.ts#L132) lit dots over an image. It cannot preserve a seat or reveal its corresponding rehearsal. The recovery test is to choose two rows in different areas, compare the resulting performances, then return to the same numbered chair after reloading.

## Built study

Open [the house](http://127.0.0.1:4519/atlas50/dress-circle/) on the development server. The same route accepts the section fragments `#s1` through `#s20` or an isolated view such as [the floor plan](http://127.0.0.1:4519/atlas50/dress-circle/?solo=6). The Programme button lists each scene and its solo link.

The 90 seats include 68 available choices and 22 unavailable buttons. The suggested B5 opens *Salt*. Try D5 for *Red Thread* and H5 for *The Current*. Press arrow keys to move the selection, then tab to Enter rehearsal. Native scrolling and the entry link use the same crossing. The selected chair stays with the visitor when they return and appears on their downloadable souvenir. Its row within the block and distance to the centre change the framing of the still. The theatre, artists, interviews, schedule and seat availability are fictional.

| Scenes | Programme |
| --- | --- |
| 01–03 | Seat map, selected performance and running order with three direct choices |
| 04–08 | Cast portraits, footwork, a traceable eight-count path, costume studies and a dimmer |
| 09–12 | Duet photograph, both partners’ accounts, pianist’s hand and three stage manager cues |
| 13–16 | Ensemble view, seven entrances controlled by count, a rising curtain and credits |
| 17–20 | Directions to the chosen row, private note, SVG ticket and closing links |

The [implementation](../../../../src/lib/atlas50/theatre) separates the house timeline, programme data, markup and styles. The first anchor stays in document flow and its inner stage sticks. GSAP measures the preview, tips the rows 66° and opens the matching stage frame over 1.24 viewport heights. Scroll position drives a paused timeline in either direction. Motion reduction shows both states in sequence. The programme uses ordinary document scrolling. The native dialog, buttons and inputs work with keyboard navigation. Both the chair and optional note use browser storage. With storage blocked, choices last for this page visit. A missing image shows its descriptive text.

## Media notes

All five [local WebP files](../../../../static/atlas50/theatre) were generated for this study with the built-in image generator. The [original prompts](prompts.json) are keyed to their filenames. The three rehearsal stills are 1672 × 941 each. The two 1536 × 1024 backstage sheets, *house* and *wings*, each contain four photographs framed individually with CSS. FFmpeg encoded the generated assets using libwebp quality 89 and compression level 5. Total encoded size is 848,032 bytes. There is no audio, external media request or live video. The house mark, seating chart, floor plan and ticket use original SVG or CSS. Type comes from the project's installed Instrument Serif and Manrope families.

The [review evidence](../../../../evidence/new-motion/F016) contains the prior opening, programme and solo contact sheets, transition frames, a repeatable Chrome check and its observations. Approval is reserved for the owner.
