# Pulse

[Open Pulse](http://127.0.0.1:4498/pulse/) · [Tour the 50 motions](http://127.0.0.1:4498/pulse/#tour/0) · [Offline ZIP](http://127.0.0.1:4496/pulse.zip) · [Portable player in Git](static/pulse.html)

[![Halo studio on the Pulse home page](evidence/pulse-index.jpg)](http://127.0.0.1:4498/pulse/)

## Try it

Start with **Reel 50**. Use the wheel, swipe or arrow keys to visit each animation. **Full site** opens the corresponding chapter in its original order. On a full site, use **Chapters** to see the entire sequence, play through it or open the motion desk. Every edition has a workshop, three visual studies, colour and tempo controls, an editable print, notes, downloads and an ending.

Use **Solo** to isolate a chapter. The star saves a chapter to **Saved**, where you can reorder the list, play the reel and download it as one HTML file. Saved settings and notes stay in browser storage where available. HTML exports carry the selected sites' settings and notes, so review them before sharing. **Still** downloads the canvas drawing as a PNG. **Loop** downloads a standalone interactive HTML chapter. The workshop also offers still and animated SVG prints.

To use the ZIP offline, extract it and open `pulse.html`. The 50 featured studios and the other editions all run inside the same file. The included CSV uses local preview links on port 4498. If the local servers are offline, use **Reel 50** inside the player or download a fresh section CSV from the offline site to get links for your current path. System reduced motion pauses animation.

## Catalogue

| Directory                | Named editions | Chapter positions |
| ------------------------ | -------------: | ----------------: |
| [Originals](WEBSITES.md) |            200 |             1,936 |
| [Dispatch](DISPATCH.md)  |          1,800 |            43,200 |
| [Vista](VISTA.md)        |         98,000 |         3,332,000 |
| Pulse                    |      4,900,000 |       230,300,000 |
| Combined                 |  **5,000,000** |   **233,677,136** |

The baseline at `06f2559f` contains 100,000 named editions. Pulse pairs each of Vista’s 98,000 topic, studio and colour combinations with 50 lead motions. The 50× multiplier counts named editions across these four directories. The new creative work includes 50 canvas animations in ten families and ten transition masks. The editions share the player, 18 editorial and workshop roles, 14 studio formats, artwork generators and written material. They draw on 350 subjects in 35 fields and 20 art directions. Other collections in the repository use separate inventories.

Each programme contains 20–38 different motion pieces and all 18 editorial and workshop roles. It begins with a cover and ends with credits. Each even length between 38 and 56 occurs 490,000 times. Section totals count appearances across sites. Hash links resolve in the player, allowing the same chapter to open in isolation or within a sequence.

- [Site catalogue](http://127.0.0.1:4496/pulse-sites.csv.gz) contains 4.9 million rows in a compressed CSV. Use a streaming reader to avoid spreadsheet row limits.
- [Section directory](http://127.0.0.1:4496/pulse-chapters/) provides one compressed CSV per topic. Each file contains 658,000 standalone links. Use the edition ID to match entries to the site catalogue.
- [Audit](evidence/pulse-audit.json) records the counts, link checks and chapter distribution. [Section manifest](evidence/pulse-sections.json) records each file’s SHA-256 and row count.
- [Chrome walkthrough](evidence/pulse-browser.json) checks changing pixels on all 50 lead motions and traverses 2,374 chapters across 50 featured sites. The browser and [interaction](evidence/pulse-flow.json) checks sample the gallery. The link audit checks the full catalogue.
- [Offline reel test](evidence/pulse-reel.json) covers saving, forward and reverse navigation and switching back to a full site with networking disabled.

## Featured studios

| No. | Full edition                                                                                             | Family       | Chapters | Standalone animation                                                                 |
| --- | -------------------------------------------------------------------------------------------------------- | ------------ | -------: | ------------------------------------------------------------------------------------ |
| 01  | [Halo · Hollow Dawn Atlas](http://127.0.0.1:4498/pulse/#/halo-hollow-dawn-atlas)                         | Spatial      |       38 | [Halo](http://127.0.0.1:4498/pulse/#/halo-hollow-dawn-atlas/solo/04)                 |
| 02  | [Meridian · Veloce Nitro Works](http://127.0.0.1:4498/pulse/#/meridian-veloce-nitro-works)               | Spatial      |       44 | [Meridian](http://127.0.0.1:4498/pulse/#/meridian-veloce-nitro-works/solo/04)        |
| 03  | [Stairwell · Atrium Chalk Form](http://127.0.0.1:4498/pulse/#/stairwell-atrium-chalk-form)               | Spatial      |       50 | [Stairwell](http://127.0.0.1:4498/pulse/#/stairwell-atrium-chalk-form/solo/04)       |
| 04  | [Helix · Phono Echo Signal](http://127.0.0.1:4498/pulse/#/helix-phono-echo-signal)                       | Spatial      |       56 | [Helix](http://127.0.0.1:4498/pulse/#/helix-phono-echo-signal/solo/04)               |
| 05  | [Gridfall · Carmine Rouge Mode](http://127.0.0.1:4498/pulse/#/gridfall-carmine-rouge-mode)               | Spatial      |       42 | [Gridfall](http://127.0.0.1:4498/pulse/#/gridfall-carmine-rouge-mode/solo/04)        |
| 06  | [Orrery · Apogee Void Observatory](http://127.0.0.1:4498/pulse/#/orrery-apogee-void-observatory)         | Celestial    |       48 | [Orrery](http://127.0.0.1:4498/pulse/#/orrery-apogee-void-observatory/solo/04)       |
| 07  | [Eclipse · Corolla Bud Flora](http://127.0.0.1:4498/pulse/#/eclipse-corolla-bud-flora)                   | Celestial    |       54 | [Eclipse](http://127.0.0.1:4498/pulse/#/eclipse-corolla-bud-flora/solo/04)           |
| 08  | [Meteor · Dissolve Cut Pictures](http://127.0.0.1:4498/pulse/#/meteor-dissolve-cut-pictures)             | Celestial    |       40 | [Meteor](http://127.0.0.1:4498/pulse/#/meteor-dissolve-cut-pictures/solo/04)         |
| 09  | [Pulsar · Offset Lab Ink Type](http://127.0.0.1:4498/pulse/#/pulsar-offset-lab-ink-type)                 | Celestial    |       46 | [Pulsar](http://127.0.0.1:4498/pulse/#/pulsar-offset-lab-ink-type/solo/04)           |
| 10  | [Nova · Baleen Pool Tide](http://127.0.0.1:4498/pulse/#/nova-baleen-pool-tide)                           | Celestial    |       52 | [Nova](http://127.0.0.1:4498/pulse/#/nova-baleen-pool-tide/solo/04)                  |
| 11  | [Undertow · Slip Terra Kiln](http://127.0.0.1:4498/pulse/#/undertow-slip-terra-kiln)                     | Water        |       38 | [Undertow](http://127.0.0.1:4498/pulse/#/undertow-slip-terra-kiln/solo/04)           |
| 12  | [Raindrop · Escapement Chrome Time](http://127.0.0.1:4498/pulse/#/raindrop-escapement-chrome-time)       | Water        |       44 | [Raindrop](http://127.0.0.1:4498/pulse/#/raindrop-escapement-chrome-time/solo/04)    |
| 13  | [Current · Cue Gel Stage](http://127.0.0.1:4498/pulse/#/current-cue-gel-stage)                           | Water        |       50 | [Current](http://127.0.0.1:4498/pulse/#/current-cue-gel-stage/solo/04)               |
| 14  | [Lagoon · Cornice Pine Relief](http://127.0.0.1:4498/pulse/#/lagoon-cornice-pine-relief)                 | Water        |       56 | [Lagoon](http://127.0.0.1:4498/pulse/#/lagoon-cornice-pine-relief/solo/04)           |
| 15  | [Whirlpool · Inlet Rose Atlas](http://127.0.0.1:4498/pulse/#/whirlpool-inlet-rose-atlas)                 | Water        |       56 | [Whirlpool](http://127.0.0.1:4498/pulse/#/whirlpool-inlet-rose-atlas/solo/04)        |
| 16  | [Sunflower · Grid Nine Deep Works](http://127.0.0.1:4498/pulse/#/sunflower-grid-nine-deep-works)         | Botanical    |       42 | [Sunflower](http://127.0.0.1:4498/pulse/#/sunflower-grid-nine-deep-works/solo/04)    |
| 17  | [Anemone · Corner Mist Form](http://127.0.0.1:4498/pulse/#/anemone-corner-mist-form)                     | Botanical    |       48 | [Anemone](http://127.0.0.1:4498/pulse/#/anemone-corner-mist-form/solo/04)            |
| 18  | [Orchid · Flutter Heat Signal](http://127.0.0.1:4498/pulse/#/orchid-flutter-heat-signal)                 | Botanical    |       54 | [Orchid](http://127.0.0.1:4498/pulse/#/orchid-flutter-heat-signal/solo/04)           |
| 19  | [Sapling · Dart Plum Mode](http://127.0.0.1:4498/pulse/#/sapling-dart-plum-mode)                         | Botanical    |       40 | [Sapling](http://127.0.0.1:4498/pulse/#/sapling-dart-plum-mode/solo/04)              |
| 20  | [Pollen · Blue Shift Salt Observatory](http://127.0.0.1:4498/pulse/#/pollen-blue-shift-salt-observatory) | Botanical    |       46 | [Pollen](http://127.0.0.1:4498/pulse/#/pollen-blue-shift-salt-observatory/solo/04)   |
| 21  | [Moire · Dahlia Dawn Flora](http://127.0.0.1:4498/pulse/#/moire-dahlia-dawn-flora)                       | Optical      |       52 | [Moire](http://127.0.0.1:4498/pulse/#/moire-dahlia-dawn-flora/solo/04)               |
| 22  | [Iris · Grain Nitro Pictures](http://127.0.0.1:4498/pulse/#/iris-grain-nitro-pictures)                   | Optical      |       38 | [Iris](http://127.0.0.1:4498/pulse/#/iris-grain-nitro-pictures/solo/04)              |
| 23  | [Tunnel · Dot Gain Chalk Type](http://127.0.0.1:4498/pulse/#/tunnel-dot-gain-chalk-type)                 | Optical      |       44 | [Tunnel](http://127.0.0.1:4498/pulse/#/tunnel-dot-gain-chalk-type/solo/04)           |
| 24  | [Prism · Abyss Echo Tide](http://127.0.0.1:4498/pulse/#/prism-abyss-echo-tide)                           | Optical      |       50 | [Prism](http://127.0.0.1:4498/pulse/#/prism-abyss-echo-tide/solo/04)                 |
| 25  | [Fresnel · Kiln Club Rouge Kiln](http://127.0.0.1:4498/pulse/#/fresnel-kiln-club-rouge-kiln)             | Optical      |       56 | [Fresnel](http://127.0.0.1:4498/pulse/#/fresnel-kiln-club-rouge-kiln/solo/04)        |
| 26  | [Arcade · Second Hand Void Time](http://127.0.0.1:4498/pulse/#/arcade-second-hand-void-time)             | Architecture |       42 | [Arcade](http://127.0.0.1:4498/pulse/#/arcade-second-hand-void-time/solo/04)         |
| 27  | [Brut · Balcony Bud Stage](http://127.0.0.1:4498/pulse/#/brut-balcony-bud-stage)                         | Architecture |       48 | [Brut](http://127.0.0.1:4498/pulse/#/brut-balcony-bud-stage/solo/04)                 |
| 28  | [Scaffold · Nival Cut Relief](http://127.0.0.1:4498/pulse/#/scaffold-nival-cut-relief)                   | Architecture |       54 | [Scaffold](http://127.0.0.1:4498/pulse/#/scaffold-nival-cut-relief/solo/04)          |
| 29  | [Facade · Far Shore Ink Atlas](http://127.0.0.1:4498/pulse/#/facade-far-shore-ink-atlas)                 | Architecture |       54 | [Facade](http://127.0.0.1:4498/pulse/#/facade-far-shore-ink-atlas/solo/04)           |
| 30  | [Cantilever · Hairpin Pool Works](http://127.0.0.1:4498/pulse/#/cantilever-hairpin-pool-works)           | Architecture |       40 | [Cantilever](http://127.0.0.1:4498/pulse/#/cantilever-hairpin-pool-works/solo/04)    |
| 31  | [Flock · In Situ Terra Form](http://127.0.0.1:4498/pulse/#/flock-in-situ-terra-form)                     | Particles    |       46 | [Flock](http://127.0.0.1:4498/pulse/#/flock-in-situ-terra-form/solo/04)              |
| 32  | [Dust · Hertz Chrome Signal](http://127.0.0.1:4498/pulse/#/dust-hertz-chrome-signal)                     | Particles    |       52 | [Dust](http://127.0.0.1:4498/pulse/#/dust-hertz-chrome-signal/solo/04)               |
| 33  | [Lattice · Loam Gel Mode](http://127.0.0.1:4498/pulse/#/lattice-loam-gel-mode)                           | Particles    |       38 | [Lattice](http://127.0.0.1:4498/pulse/#/lattice-loam-gel-mode/solo/04)               |
| 34  | [Fountain · Vela Pine Observatory](http://127.0.0.1:4498/pulse/#/fountain-vela-pine-observatory)         | Particles    |       44 | [Fountain](http://127.0.0.1:4498/pulse/#/fountain-vela-pine-observatory/solo/04)     |
| 35  | [Magnet · Iris Rose Flora](http://127.0.0.1:4498/pulse/#/magnet-iris-rose-flora)                         | Particles    |       50 | [Magnet](http://127.0.0.1:4498/pulse/#/magnet-iris-rose-flora/solo/04)               |
| 36  | [Echo · Scope Deep Pictures](http://127.0.0.1:4498/pulse/#/echo-scope-deep-pictures)                     | Kinetic type |       56 | [Echo](http://127.0.0.1:4498/pulse/#/echo-scope-deep-pictures/solo/04)               |
| 37  | [Carousel · Vector Mist Type](http://127.0.0.1:4498/pulse/#/carousel-vector-mist-type)                   | Kinetic type |       42 | [Carousel](http://127.0.0.1:4498/pulse/#/carousel-vector-mist-type/solo/04)          |
| 38  | [Ticker · Cove Heat Tide](http://127.0.0.1:4498/pulse/#/ticker-cove-heat-tide)                           | Kinetic type |       48 | [Ticker](http://127.0.0.1:4498/pulse/#/ticker-cove-heat-tide/solo/04)                |
| 39  | [Elastic · Glaze Plum Kiln](http://127.0.0.1:4498/pulse/#/elastic-glaze-plum-kiln)                       | Kinetic type |       54 | [Elastic](http://127.0.0.1:4498/pulse/#/elastic-glaze-plum-kiln/solo/04)             |
| 40  | [Monogram · Calibre Club Salt Time](http://127.0.0.1:4498/pulse/#/monogram-calibre-club-salt-time)       | Kinetic type |       40 | [Monogram](http://127.0.0.1:4498/pulse/#/monogram-calibre-club-salt-time/solo/04)    |
| 41  | [Pendulum · Interlude Dawn Stage](http://127.0.0.1:4498/pulse/#/pendulum-interlude-dawn-stage)           | Time         |       46 | [Pendulum](http://127.0.0.1:4498/pulse/#/pendulum-interlude-dawn-stage/solo/04)      |
| 42  | [Escapement · Highline Nitro Relief](http://127.0.0.1:4498/pulse/#/escapement-highline-nitro-relief)     | Time         |       52 | [Escapement](http://127.0.0.1:4498/pulse/#/escapement-highline-nitro-relief/solo/04) |
| 43  | [Sweep · Curl Chalk Atlas](http://127.0.0.1:4498/pulse/#/sweep-curl-chalk-atlas)                         | Time         |       52 | [Sweep](http://127.0.0.1:4498/pulse/#/sweep-curl-chalk-atlas/solo/04)                |
| 44  | [Hourglass · Marque Echo Works](http://127.0.0.1:4498/pulse/#/hourglass-marque-echo-works)               | Time         |       38 | [Hourglass](http://127.0.0.1:4498/pulse/#/hourglass-marque-echo-works/solo/04)       |
| 45  | [Chronicle · Relief Rouge Form](http://127.0.0.1:4498/pulse/#/chronicle-relief-rouge-form)               | Time         |       44 | [Chronicle](http://127.0.0.1:4498/pulse/#/chronicle-relief-rouge-form/solo/04)       |
| 46  | [Loom · Room Tone Void Signal](http://127.0.0.1:4498/pulse/#/loom-room-tone-void-signal)                 | Textile      |       50 | [Loom](http://127.0.0.1:4498/pulse/#/loom-room-tone-void-signal/solo/04)             |
| 47  | [Pleats · Seam Bud Mode](http://127.0.0.1:4498/pulse/#/pleats-seam-bud-mode)                             | Textile      |       56 | [Pleats](http://127.0.0.1:4498/pulse/#/pleats-seam-bud-mode/solo/04)                 |
| 48  | [Braid · Transit Cut Observatory](http://127.0.0.1:4498/pulse/#/braid-transit-cut-observatory)           | Textile      |       42 | [Braid](http://127.0.0.1:4498/pulse/#/braid-transit-cut-observatory/solo/04)         |
| 49  | [Fringe · Orchid Ink Flora](http://127.0.0.1:4498/pulse/#/fringe-orchid-ink-flora)                       | Textile      |       48 | [Fringe](http://127.0.0.1:4498/pulse/#/fringe-orchid-ink-flora/solo/04)              |
| 50  | [Quilt · Backlot Pool Pictures](http://127.0.0.1:4498/pulse/#/quilt-backlot-pool-pictures)               | Textile      |       54 | [Quilt](http://127.0.0.1:4498/pulse/#/quilt-backlot-pool-pictures/solo/04)           |

## Reproduce locally

Run these commands from the project root after installing the locked dependencies. The first group uses Node, Vite+ and local Chrome. The complete site and section catalogues use about 2.03 GB in the ignored build directory. Regenerate them after running the full static site build if it replaces that directory.

```sh
node evidence/pulse-export.mjs
node evidence/pulse-reel.mjs
node evidence/pulse-audit.mjs
node evidence/pulse-sections.mjs
python3 -m http.server 4498 --bind 127.0.0.1 --directory build
```

In another terminal, run the browser and code checks and start the local download server.

```sh
node evidence/pulse-browser.mjs
node evidence/pulse-flow.mjs
pnpm exec vp fmt evidence/pulse-*.json
pnpm exec vp check
pnpm exec tsc --noEmit
pnpm exec vp test run
python3 -m http.server 4496 --bind 127.0.0.1 --directory build/offline
```

For live editing, use `pnpm exec vp dev --host 127.0.0.1 --port 4494` and [open the SvelteKit route](http://127.0.0.1:4494/pulse/). The standalone exporter writes `static/pulse.html`, which supplies the offline player used by the SvelteKit download buttons. Rebuild it after editing the source.
