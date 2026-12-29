# Forma

[Open the gallery](http://127.0.0.1:4498/forma/) · [Tour the sculptures](http://127.0.0.1:4498/forma/#tour/0) · [Offline player and featured CSV](http://127.0.0.1:4496/forma.zip) · [45 OBJ meshes](http://127.0.0.1:4496/forma-meshes.zip) · [Chapter index](http://127.0.0.1:4496/forma-index/)

[![Aureole in the Forma gallery](evidence/forma-index.jpg)](http://127.0.0.1:4498/forma/)

## Explore and reuse

**Tour 45** visits the lead sculpture from each featured edition. Use the wheel, swipe or press the arrow keys to advance. **Full site** opens the current work in its original sequence. In a full site, scroll gestures move one chapter at a time. The transition finishes before the next gesture takes effect. The player respects reduced motion. **Chapters** opens the table of contents, pause and autoplay controls, and offline exports.

Choose **Solo** to isolate a section. Star chapters from different sites and return to **Saved** to arrange a reel. Download one section, a whole site or the reel as a self-contained HTML file. Browser storage keeps settings and notes on this device when available. HTML downloads include the saved settings and notes for their editions.

Open **Sculpt** to adjust the bend and freeze a frame. OBJ exports contain object-space triangles for the shape at that frame. The file omits the shader, camera and animation. Some shapes are open surfaces. Check the mesh before using it for fabrication. For a transparent image with the material and camera applied, use PNG. WebGL 2 renders the lit surfaces. The Canvas fallback draws a simpler view of the mesh.

| [Bellows](http://127.0.0.1:4498/forma/#tour/7) | [Ribbon](http://127.0.0.1:4498/forma/#tour/23) | [Turbine](http://127.0.0.1:4498/forma/#tour/41) |
| ---------------------------------------------- | ---------------------------------------------- | ----------------------------------------------- |
| ![Bellows](evidence/forma-7.jpg)               | ![Ribbon](evidence/forma-23.jpg)               | ![Turbine](evidence/forma-41.jpg)               |

## What the counts measure

| Collection                                                                                                                          | Named editions | Section positions |
| ----------------------------------------------------------------------------------------------------------------------------------- | -------------: | ----------------: |
| [Originals](WEBSITES.md)                                                                                                            |            200 |             1,936 |
| [Dispatch](DISPATCH.md)                                                                                                             |          1,800 |            43,200 |
| [Vista](VISTA.md)                                                                                                                   |         98,000 |         3,332,000 |
| [Pulse](PULSE.md)                                                                                                                   |      4,900,000 |       230,300,000 |
| Subtotal at [e9174dc6](https://github.com/billyribeiro-ux/new-data-bank-animations/commit/e9174dc6e8dbecb4d9ca7ce4c83f2fa17eabb835) |      5,000,000 |       233,677,136 |
| Forma                                                                                                                               |     45,000,000 |     2,103,094,224 |
| **Combined**                                                                                                                        | **50,000,000** | **2,336,771,360** |

Both totals are 10× the previous inventory across these named collections. An edition is a deterministic combination of 45 lead sculptures, 400 subjects, 10 palettes, 10 camera paths, 5 finishes and 5 formats. The editions share a player, artwork, layouts and text. The 45 new animated forms span nine families. Subjects include 350 from Vista and 50 new ones across glass, wind, dunes, paper folding and optics.

A section position is one appearance in an edition. Each sequence contains 26–36 distinct sculptures and 16 editorial or interactive chapters, from opening to credits. The length calculation distributes 42–51 positions evenly and adds one sculpture to 10,594,224 sequences to hit the section target. The [inventory audit](evidence/forma-audit.json) includes the resulting length distribution, chapter frequencies and file checksums.

## Find any chapter

Search by edition number (0–44,999,999), subject or field. Use the chapter filter for standalone links. The button beneath each thumbnail opens the full list. **Chapter CSV** in the Export chapter lists the individual links for that edition.

The [compressed catalogue](http://127.0.0.1:4496/forma-index/) has 45 files of one million rows each. Every character in a row’s sequence column represents one chapter. Use the sequence key on the download page to identify it. For zero-based edition `id` and chapter `i`, the site opens at `#f{id}`, its chapter at `#f{id}-{i}` for positive positions and the standalone section at `#s{id × 64 + i}`. For example, edition 1 opens at [#f1](http://127.0.0.1:4498/forma/#f1), and its lead sculpture is [#s65](http://127.0.0.1:4498/forma/#s65). The offline HTML accepts the same fragments.

## Verify or rebuild

The local links require servers on this machine. From the repository root with dependencies installed, run the following commands. The [portable HTML](static/forma.html) also runs directly when downloaded from GitHub. The 2.25 GB compressed catalogue and ZIPs are local build products. Git tracks the generators, portable HTML, tests, checksums and reports.

```sh
node evidence/forma-export.mjs
node evidence/forma-pack.mjs
node evidence/forma-audit.mjs
python3 -m http.server 4498 --bind 127.0.0.1 --directory build
```

Run the download server in another terminal with `python3 -m http.server 4496 --bind 127.0.0.1 --directory build/offline`. Run the checks below while the preview is available. The browser checks use local Chrome.

```sh
node evidence/forma-browser.mjs
node evidence/forma-flow.mjs
pnpm exec vp fmt evidence/forma-*.json
pnpm exec vp check
pnpm exec tsc --noEmit
pnpm exec vp test run
```

- The [audit script](evidence/forma-audit.mjs) recounts Pulse using the previous Vista inventory, reconstructs the factors of every new edition, and round-trips every new site and standalone address through the resolver.
- The [browser report](evidence/forma-browser.json) records two pixel samples for each of 45 animations and a walkthrough of 2,102 chapters at alternating desktop and phone widths. Rendering coverage is sampled. GPU, timing and screenshot output can vary.
- The [interaction report](evidence/forma-flow.json) covers filters, consecutive wheel inputs, a reordered reel, an offline chapter and site, fallback rendering and file downloads. The OBJ comparison uses a chosen frame and bend.
- The [mesh and ZIP report](evidence/forma-pack.json) contains vertex and triangle counts and SHA-256 digests. The packer validates each triangle and verifies every archived file after extraction.

## Featured editions

| Sculpture  | Family      | Subject       | Chapters | Open                                                                                              |
| ---------- | ----------- | ------------- | -------: | ------------------------------------------------------------------------------------------------- |
| Aureole    | Knots       | Hollow        |       44 | [Site](http://127.0.0.1:4498/forma/#f0) · [Solo](http://127.0.0.1:4498/forma/#s1)                 |
| Lasso      | Knots       | Firn          |       44 | [Site](http://127.0.0.1:4498/forma/#f1184330) · [Solo](http://127.0.0.1:4498/forma/#s75797121)    |
| Cinch      | Knots       | Anchorage     |       45 | [Site](http://127.0.0.1:4498/forma/#f2366161) · [Solo](http://127.0.0.1:4498/forma/#s151434305)   |
| Solstice   | Knots       | Complication  |       44 | [Site](http://127.0.0.1:4498/forma/#f3547991) · [Solo](http://127.0.0.1:4498/forma/#s227071425)   |
| Rosette    | Knots       | Obsidian      |       46 | [Site](http://127.0.0.1:4498/forma/#f4732072) · [Solo](http://127.0.0.1:4498/forma/#s302852609)   |
| Amphora    | Vessels     | Kite Hill     |       45 | [Site](http://127.0.0.1:4498/forma/#f5913882) · [Solo](http://127.0.0.1:4498/forma/#s378488449)   |
| Chalice    | Vessels     | Monza Red     |       46 | [Site](http://127.0.0.1:4498/forma/#f6095713) · [Solo](http://127.0.0.1:4498/forma/#s390125633)   |
| Bellows    | Vessels     | Strike        |       46 | [Site](http://127.0.0.1:4498/forma/#f7279793) · [Solo](http://127.0.0.1:4498/forma/#s465906753)   |
| Crucible   | Vessels     | Clover        |       47 | [Site](http://127.0.0.1:4498/forma/#f8461624) · [Solo](http://127.0.0.1:4498/forma/#s541543937)   |
| Rippleware | Vessels     | Powder        |       43 | [Site](http://127.0.0.1:4498/forma/#f9643429) · [Solo](http://127.0.0.1:4498/forma/#s617179457)   |
| Sail       | Membranes   | Brash         |       44 | [Site](http://127.0.0.1:4498/forma/#f10825010) · [Solo](http://127.0.0.1:4498/forma/#s692800641)  |
| Canopy     | Membranes   | Curl          |       43 | [Site](http://127.0.0.1:4498/forma/#f11009340) · [Solo](http://127.0.0.1:4498/forma/#s704597761)  |
| Cascade    | Membranes   | Granite       |       44 | [Site](http://127.0.0.1:4498/forma/#f12191171) · [Solo](http://127.0.0.1:4498/forma/#s780234945)  |
| Vortex     | Membranes   | Drift         |       49 | [Site](http://127.0.0.1:4498/forma/#f13372976) · [Solo](http://127.0.0.1:4498/forma/#s855870465)  |
| Drape      | Membranes   | Common        |       50 | [Site](http://127.0.0.1:4498/forma/#f14557057) · [Solo](http://127.0.0.1:4498/forma/#s931651649)  |
| Dahlia     | Blooms      | Magma         |       45 | [Site](http://127.0.0.1:4498/forma/#f15738892) · [Solo](http://127.0.0.1:4498/forma/#s1007289089) |
| Calix      | Blooms      | Vane Club     |       47 | [Site](http://127.0.0.1:4498/forma/#f16920723) · [Solo](http://127.0.0.1:4498/forma/#s1082926273) |
| Poppy      | Blooms      | Flint         |       51 | [Site](http://127.0.0.1:4498/forma/#f17104778) · [Solo](http://127.0.0.1:4498/forma/#s1094705793) |
| Thistle    | Blooms      | Silversmith   |       42 | [Site](http://127.0.0.1:4498/forma/#f18286609) · [Solo](http://127.0.0.1:4498/forma/#s1170342977) |
| Lotus      | Blooms      | Poppy         |       42 | [Site](http://127.0.0.1:4498/forma/#f19468439) · [Solo](http://127.0.0.1:4498/forma/#s1245980097) |
| Corkscrew  | Light paths | Folio Club    |       43 | [Site](http://127.0.0.1:4498/forma/#f20650020) · [Solo](http://127.0.0.1:4498/forma/#s1321601281) |
| Orbitals   | Light paths | Rime          |       48 | [Site](http://127.0.0.1:4498/forma/#f21834325) · [Solo](http://127.0.0.1:4498/forma/#s1397396801) |
| Transit    | Light paths | Slipway       |       49 | [Site](http://127.0.0.1:4498/forma/#f22016156) · [Solo](http://127.0.0.1:4498/forma/#s1409033985) |
| Ribbon     | Light paths | Cloudcap      |       49 | [Site](http://127.0.0.1:4498/forma/#f23197986) · [Solo](http://127.0.0.1:4498/forma/#s1484671105) |
| Waverider  | Light paths | Vela          |       50 | [Site](http://127.0.0.1:4498/forma/#f24382067) · [Solo](http://127.0.0.1:4498/forma/#s1560452289) |
| Lantern    | Folds       | Parcel        |       50 | [Site](http://127.0.0.1:4498/forma/#f25563877) · [Solo](http://127.0.0.1:4498/forma/#s1636088129) |
| Concertina | Folds       | Fumarole      |       51 | [Site](http://127.0.0.1:4498/forma/#f26745708) · [Solo](http://127.0.0.1:4498/forma/#s1711725313) |
| Chevron    | Folds       | Sirocco       |       51 | [Site](http://127.0.0.1:4498/forma/#f27929788) · [Solo](http://127.0.0.1:4498/forma/#s1787506433) |
| Pinwheel   | Folds       | Sillage       |       43 | [Site](http://127.0.0.1:4498/forma/#f28111619) · [Solo](http://127.0.0.1:4498/forma/#s1799143617) |
| Parasol    | Folds       | Foundry       |       42 | [Site](http://127.0.0.1:4498/forma/#f29293449) · [Solo](http://127.0.0.1:4498/forma/#s1874780737) |
| Nautilus   | Shells      | Sleeper       |       48 | [Site](http://127.0.0.1:4498/forma/#f30475005) · [Solo](http://127.0.0.1:4498/forma/#s1950400321) |
| Conch      | Shells      | Endpaper      |       48 | [Site](http://127.0.0.1:4498/forma/#f31659335) · [Solo](http://127.0.0.1:4498/forma/#s2026197441) |
| Cowrie     | Shells      | Spindrift Bay |       49 | [Site](http://127.0.0.1:4498/forma/#f32841166) · [Solo](http://127.0.0.1:4498/forma/#s2101834625) |
| Spindle    | Shells      | Ripple        |       50 | [Site](http://127.0.0.1:4498/forma/#f33022996) · [Solo](http://127.0.0.1:4498/forma/#s2113471745) |
| Scallop    | Shells      | Cove          |       46 | [Site](http://127.0.0.1:4498/forma/#f34207052) · [Solo](http://127.0.0.1:4498/forma/#s2189251329) |
| Caldera    | Landforms   | Halation      |       51 | [Site](http://127.0.0.1:4498/forma/#f35388887) · [Solo](http://127.0.0.1:4498/forma/#s2264888769) |
| Glacier    | Landforms   | Neighbour     |       51 | [Site](http://127.0.0.1:4498/forma/#f36570718) · [Solo](http://127.0.0.1:4498/forma/#s2340525953) |
| Delta      | Landforms   | Upwind        |       51 | [Site](http://127.0.0.1:4498/forma/#f37754798) · [Solo](http://127.0.0.1:4498/forma/#s2416307073) |
| Mesa       | Landforms   | Sandglass     |       47 | [Site](http://127.0.0.1:4498/forma/#f38936604) · [Solo](http://127.0.0.1:4498/forma/#s2491942657) |
| Monsoon    | Landforms   | Serein        |       47 | [Site](http://127.0.0.1:4498/forma/#f39118434) · [Solo](http://127.0.0.1:4498/forma/#s2503579777) |
| Flywheel   | Machines    | Riad          |       48 | [Site](http://127.0.0.1:4498/forma/#f40300015) · [Solo](http://127.0.0.1:4498/forma/#s2579200961) |
| Turbine    | Machines    | Catenary      |       49 | [Site](http://127.0.0.1:4498/forma/#f41484345) · [Solo](http://127.0.0.1:4498/forma/#s2654998081) |
| Auger      | Machines    | Chapter       |       45 | [Site](http://127.0.0.1:4498/forma/#f42666151) · [Solo](http://127.0.0.1:4498/forma/#s2730633665) |
| Bearing    | Machines    | North Shelf   |       44 | [Site](http://127.0.0.1:4498/forma/#f43847981) · [Solo](http://127.0.0.1:4498/forma/#s2806270785) |
| Rotor      | Machines    | In Situ       |       45 | [Site](http://127.0.0.1:4498/forma/#f44032062) · [Solo](http://127.0.0.1:4498/forma/#s2818051969) |
