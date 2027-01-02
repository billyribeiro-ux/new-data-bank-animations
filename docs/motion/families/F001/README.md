# F001 · Slipstream Press

[First ten](../../PILOTS.md) · [Technique catalog](../../REFERENCES.md) · [Register](../../FAMILIES.md)

**[First pilot approved · 1 January 2027](../../../../PRODUCTION-TRACKER.md).** A sports newspaper where the evidence of a decisive moment becomes the navigation. Preserve the energy of a live event and the slow attention of an editor studying a print. This is a family of editorial interactions. Cycling is the subject of the first site only.

## What belongs together

The following is a proposed logical layout. The pilot follows the repository route structure. See the tracker for its actual section list and code paths. Keep the physical source in the appropriate SvelteKit, asset and evidence directories when building. The family index links to those files without copies or symlinks.

```text
F001/
  README.md                           family definition, exclusions and review links
  S01-velodrome/
    brief.md                          audience, task, art, copy, asset sources
    storyboard.md                     desktop and phone frames with timing
    sections/01-press-box/            entry, action, exit, standalone preview
    transitions/02-wheel-to-proof/    transition owned by this site
    assets/rive/signature.riv         original inspection mark if K05 is selected
    assets/rive/circuits.riv          original course diagram if K06 is selected
    assets/rive/page-transition.riv   optional route cover if K09 is selected
    review.md                         evidence links and verdict
  S02-finish-wire/
  S03-tide-desk/
```

Shared controller code, decoder setup and keyboard tests belong outside the families. Keep art, type choices, camera work and scene order local. Promote a technical helper only after two sites need it. Never make an empty folder count as a design.

## Three directions within one family

| Site | Identity | Primary interaction | Ending |
| --- | --- | --- | --- |
| S01 Velodrome | Tobacco-brown newsprint, vermilion grease pencil, hard flash photography, dense condensed figures | Follow a wheel into horizontal proof sheets, then inspect the decisive lap | Print a race ticket with the chosen moment |
| S02 Finish Wire | Powder-blue timing slips, black razor lines, monospaced columns, no moving hero | Drag a vertical slit through a finish exposure and pin competing interpretations | Assemble a side-by-side adjudication report |
| S03 Tide Desk | Sailcloth, bruised purple storm charts, handwritten corrections, expanses of white | Alternate a navigator’s log and shoreline photographs by adjusting a tide rule | Annotate a fold-out chart and share its route |

Only S01 enters the first pilot group. S02 and S03 are future briefs. If any uses the same hero, route controls or proof-sheet sequence, redraw it before production.

## S01 storyboard for the first transition

1. **At rest.** A wheel fills the right two thirds. The left edge holds the date, race number and a small headline. On phone the wheel sits above the first line. Its hub stays visible.
2. **Midway.** Across an initial two viewport heights, a diagonal crop follows the white lane line. The hub travels to a black printer’s registration dot on a proof sheet. At halfway the two marks should overlap, without a dissolve hiding a jump.
3. **Arrival.** The sheet rests on warm paper with a legible caption. A grease-pencil mark draws once after arrival. Scrolling back restores the photo. A deep link opens the complete annotation. On phone, the proofs form an ordinary vertical sequence with individual next and previous links.

## S01 section map

Each row proposes a separately addressable section, a purpose and a handoff. Technique IDs link conceptually to the [catalog](../../REFERENCES.md). Use the least expensive combination that preserves the effect.

| ID | Visitor action and handoff | Tools |
| --- | --- | --- |
| 01 Press box | Select the race edition from a bordered masthead | K10 |
| 02 Banking | Inspect the starting geometry as a wheel fills the crop | K02 |
| 03 First proof | Follow the wheel into the editor’s contact sheet | K07 |
| 04 Sign-off | Read the official’s note beneath a drawn inspection mark | K05 |
| 05 Course | Choose a sector on a diagram or equivalent list | K06 |
| 06 Riders | Compare two starting positions across aligned lanes | K08 |
| 07 Warm-up | Watch a captioned preparation clip and inspect a drawn pedal arc | K11 |
| 08 Breakaway | Move sideways through staggered pictures at different distances | K07, K08 |
| 09 Pursuit | Freeze the gap and read the distance scale against the image | SVG |
| 10 Bell | Hold on the bell before a large lap numeral changes column width | SplitText |
| 11 Finish | Scrub a short finish clip or select one of three stills | HTML video |
| 12 Verdict | Compare the selected frame with a labelled finish diagram | SVG, K08 |
| 13 Workshop | Enter a separate mechanic’s notebook and return to the selected frame | K09 if routed |
| 14 Corrections | Open timing adjustments as marginal notes | HTML details |
| 15 Ticket | Save the chosen frame reference on a print-ready ticket | CSS print |
| 16 Back page | Reach full results, credits, replay and the next issue | K10 |

**First proof of quality.** Show sections 02–04 together and in isolation. Capture both directions, a fast jump, the phone crop and the reduced-motion reading view. Ask a reviewer to identify what the wheel became and where to find the course. If either answer is unclear, revise the composition before adding another effect.
