# Backstretch · What changes when you scroll

[Direction board](index.html) · [Browser observations](../../../evidence/new-motion/backstretch-review/references.json) · [Feasibility](PRODUCTION.md)

I opened the eight requested URLs in disposable Chrome 159 sessions on 1 January 2027 EST. Each returned HTTP 200. I compared the rendered pages at 1440 × 900 and emulated touch 390 × 844. I sampled the opening, then 8%, 29%, 55%, 82% and 99% of available document travel, with a finer sequence on Norris. Samples were taken about 1.15 seconds after each jump. I used wheel input as a second pass on Leclerc. The recorded offsets are actual positions. A percentage is a viewing position, never a claim about the author’s cue timing. No reference assets or source code were imported.

## Lando Norris

[Homepage](https://landonorris.com/) · [Studio account](https://www.itsoffbrand.com/our-work/lando-norris)

The desktop document measured 13,583 CSS pixels including the viewport. The phone document measured 10,081. The opening portrait stays recognizable as its relationship with type, negative space and the page changes. These are observations from the new visit.

| Position | Desktop | Phone |
| --- | --- | --- |
| 0 → 2% | A fragment of equipment moves across the face. The outer dark field is already visible at the edges. | The face is larger relative to the screen. Controls sit in opposite top corners. |
| 4 → 9% | A smaller, darker portrait sits over wide lines of text. A luminous signature crosses both. | A narrow portrait retains the face. The signature was further along on the return visit to 9% than on the outward pass. |
| 17% | Stepped bars cover part of a large typographic statement. A small photograph enters below. | The statement forms a tight centred block with an image already entering. |
| 27 → 40% | Staggered photographs change scale and position. A large travel image takes the lead as the field becomes light. | Photographs climb through a vertical sequence. The next choice is already legible by 40%. |
| 49 → 58% | Two profiles frame a choice between racing and life outside it. The following tight crop gives way to a dark helmet collection. | The choice and crop occupy separate vertical space. A two-column collection follows. |
| 72 → 88% | A horizontal helmet lineup gives way to partner marks and a social section. | The collection is a grid. The footer is already approaching at 88%. |
| 99% | The helmet returns between two link groups inside a contoured frame. | Stacked link groups sit above the returning helmet. |

**What I would borrow.** A subject can change its role while keeping the viewer oriented. Begin with Eli’s face as the point of attention. Transfer attention to his hand and let Mara’s shoulder take its place. At the finish, put the now-still baton within reach of all five runners. Make it lead to an index of exchanges. The signature, acid colour, helmet and layout belong to the reference.

**What is known about production.** OFF+BRAND lists Webflow, Rive, WebGL, 3D and motion among its services on the project. The sampled DOM contained 21 canvases. Image element counts grew from 133 to 198. Resource timing entries grew from 59 to 122 on desktop. Deferred work is plausible. These counts do not identify which engine, files, caching policy, easing or rendering rates produced any shot. The return to 9% is a reason to make our own grip frame deterministic.

## Seven other visits

| Site | Observed on desktop and phone | Application to 013 |
| --- | --- | --- |
| [Noomo Storytelling](https://storytelling.noomoagency.com/) | Feather detail, an outstretched wing, then a complete bird change the scale of one subject. The pale field darkens toward violet and glass. A mobile start prompt sits below the title. Two ImageData errors appeared in the mobile session, although the bird rendered. | Let a grip detail establish direction before widening to two runners. Use light falloff in the tunnel to change the exposure. Avoid a mandatory intro. |
| [Charles Leclerc](https://charlesleclerc.com/en/) | At scrollY zero the hero film changed shots behind tall type. Desktop document jumps stayed at zero. After dismissing the cookie notice with Deny, wheel input advanced through white biography spreads, racing footage, an eye close-up and night-track images. Mobile document jumps reached a single column with inline photos. | A running film and an input-driven event can look alike in stills. Test by stopping input at contact. Let human-scale material interrupt spectacle. Keep chapters accessible independently. |
| [Noomo](https://noomoagency.com/) | A magenta jellyfish and later a bottle overlap large black type in a pale field. The scene gives way to team copy and ordinary form fields. Mobile project samples stack image, description and action. The first mobile capture had overprinted text, so the settled opening is uncertain. | Let the runner interrupt the campaign title once. Keep action labels outside the image and reserve an unpinned footer. |
| [Autopilot](https://www.joinautopilot.com/landing) | A row of device views leads to selectable portfolios, lists and a compact how-to sequence. On phone a single central device has neighbours clipped at the edges. The main action stays near the top. | Keep one playback action easy to reach. The current landing page differed from the more theatrical preview in OFF+BRAND’s work grid. It offers little evidence for a cinematic transition. |
| [Content Architecture](https://www.contentarchitecture.dev/) | A revolving field of letters, dot-built imagery, a large estimate and broken light/dark edges share one typographic texture. The opening split stacks on phone. A later subscribe box covered some copy. | Give the whole film one material vocabulary. Keep even a useful prompt away from the critical action. |
| [OFF+BRAND](https://www.itsoffbrand.com/) | A spectral disc sits behind the headline, moves off axis beside projects, then fills a broad colour field. Phone replaces the dense image swarm with a clearer vertical succession. | Recompose rather than shrink. Shift the scale of the baton and the amount of space around the runners. |
| [OFF+BRAND work](https://www.itsoffbrand.com/our-work) | The opening heading gives way to two staggered columns with small plus marks. The phone version uses one large project per row. The contact ending is shared with the homepage. | An index can do a different job from the film. Give each handoff a recognizable still and one clearly named route back. |

### Loading and performance limits

The browser log records counts at the first and last samples. For example, the OFF+BRAND homepage went from 67 to 191 resource entries on desktop and 67 to 82 on phone. Storytelling stayed at 67 on desktop throughout the sampled range. These readings include time passing and may miss the actual loading peak. They are no basis for a speed ranking. The performance trace in this review is for Backstretch only.

## Additional production references

- [Podium, Awwwards Site of the Day](https://www.awwwards.com/sites/podium). On [the live site](https://podium.global/) the opening white aperture grew to reveal athletics images, a rock returned at the contact ending and phone projects formed a vertical sequence. [The designers’ account](https://tympanus.net/codrops/2026/06/23/podium-building-a-website-where-running-becomes-storytelling/) explains the decision to let media carry transitions. The transferable idea is a recurring physical subject with a job at both ends.
- [La Nieve, FWA winner](https://thefwa.com/w/la-nieve). The award page showed a monochrome slope and an almost lost figure. It describes real-time camera and lighting under direct control. I inspected the award entry only. Its lesson is to choose the one variable the audience should control. For the relay that is the instant of possession.
- [Infinity Socks, CSS Design Awards Special Kudos](https://cssdesignawards.com/sites/infinity-socks/50747/). The listing describes a photo-derived object revealing four construction details. Useful precedent for material close-ups. This is a listing-level observation, with no test of its live renderer.
- [Nike After Dark, Mouthwash Studio](https://mouthwash.studio/project/nike-after-dark/). The case study moves from city names to hard red type over monochrome athletes, then shows layouts in context on devices. The studio also describes the registration task. For 013 the equally concrete task is to find and replay a specific pass. Reserve the strongest colour for the actual object.
