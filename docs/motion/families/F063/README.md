# Carbon Copies · F063 · Site 01

A station clerk has three objects, three sheets of paper and the final train of the night. Recover one piece of lost property. The choices a visitor makes at the counter travel through to a return slip they can print. A tactile introduction to mechanical duplication for curious visitors. Fictional people and records, entirely local.

## Three keyframes

- **Counter.** On ivory, twin black Cs and a tight, oversize title face a real-looking olive machine. The platen cuts into the right margin. A signal red arrow takes us down to the incoming objects. On a phone the title leads and the typewriter enters from the lower edge. The forms feeding out of it become the colours of the rest of the piece.
- **Strike.** Sheets slide apart under the pressure of each keystroke. Paper white, salmon and yellow. Read the same words through three densities of ink. PixiJS should draw the actual carbon marks, including the gaps in a weak strike. The phone stack stays vertical and shows every copy. With reduced motion keep the ink and remove the recoil.
- **Release.** Match an identifying detail to a claimant. A station date stamp lands. The claim slip detaches at a line of punched holes and can be printed. Restore the form by changing the object. On a phone lay the stamp below the details. Leave a clean way back to the desk.

## Structure

A continuous working document with a short index of forms. Native scrolling. The foreground is interactive stationery. The visitor steers with object choice, pressure, text, matching evidence and routing decisions. Direct links serve a working example so no preceding interaction is mandatory. The closest approved pilot is Errata. That site corrects published copy. Here the original can be correct and the copy illegible. The user's job is to preserve a physical signal.

Original art direction draws on the print transformations in the [reference study](../../REFERENCES.md) and the tactile change of scale in the [Norris analysis](../../backstretch/REFERENCES.md). No third-party brand, artwork or code.

## Working edition · 2 January 2027

[Open Carbon Copies](http://127.0.0.1:4526/carbon/) · [Try the typewriter](http://127.0.0.1:4526/carbon/?solo=7) · [Review recording](../../../../evidence/new-motion/F063/review.mp4) · [Test log](../../../../evidence/new-motion/desk/tasks.json)

| Scenes | Work at the counter |
| --- | --- |
| 01–04 | Enter East Station. Choose the headphones, umbrella or camera. Read the guard’s entry. Turn the private tag to find the evidence. |
| 05–06 | See where the ribbon meets the platen. Separate the original, passenger copy and store copy. |
| 07–09 | Type a description and set pressure. Read the negative on the spent carbon. Check legibility and retype a faint record. |
| 10–11 | Compare the guard’s note to three passenger telegrams. A mismatch blocks the stamp. A new description invalidates the stamp. |
| 12–13 | Read the board. Punch the platform that will put the parcel on the right train. A wrong punch can be corrected. |
| 14–15 | Print a one-page release for the matched case. Return to the station for a new case or leave for the desk. |

Use #s1 through #s15 or ?solo=1 through ?solo=15. Later isolated views open a local sample for the requested task. The main story keeps the user’s case in session storage. The [controller and fictional records](../../../../src/lib/carbon/station.ts) keep one native scroll position. CSS view timelines introduce the forms. The pressure-sensitive [PixiJS filter](../../../../src/lib/carbon/ink.ts) draws three text layers into one transparent canvas only when the text or pressure changes. A fixed pattern of fine and coarse fibres breaks up each impression. The 40% threshold is a game rule. The pressure slider changes the proof of the whole line. WebGL2 is optional. [The component](../../../../src/lib/carbon/Docket.svelte) restores three HTML impressions if the graphics context fails.

All four [photographic assets](../../../../static/carbon/) are original generated studies, encoded once as WebP with FFmpeg, quality 89. The desk, lost items, ribbon and train total 842,738 bytes. The desk image was also the reference for the ribbon. [Generation prompts](prompts.json). Fonts are local Archivo Black, Space Mono and Manrope. No external data, real transactions or audio.

An independent desktop and phone review caught the timetable revealing the answer and the passenger being cropped off the end. The board now waits for verification to highlight a service, and the phone cut keeps the passenger and paper in view. Test the physical phone keyboard against the lower copy before signing off. Awaiting owner review.

