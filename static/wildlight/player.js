(function () {
  var e = (e) => e.split(`|`),
    t = (e) => String(e).padStart(2, `0`),
    n = (e, t) => Array.from({ length: e }, (e, n) => t + ` ` + (n + 1)),
    r = e(`Calibre|Argile|Lumen|Trame|Strata|Flux`),
    i = e(
      `Mechanical watches|Studio ceramics|Pendant lighting|Tower studies|Terrain models|Kinetic sculpture`,
    ),
    a = [
      `Diver|Pilot|Dress|Field|Regatta|Racer`,
      `Jar|Flask|Vase|Bowl|Bottle|Urn`,
      `Arc|Halo|Fins|Cage|Shell|Spire`,
      `Atrium|Column|Bloc|Helix|Stack|Spine`,
      `Caldera|Ridge|Delta|Basin|Dune|Peak`,
      `Torus|Knot|Trefoil|Orbit|Coil|Braid`,
    ].map(e),
    o = [
      `Follow the seconds hand over the minute track.|Find the counterweight behind the pinion.|Watch the light catch the machined bezel.|Look for the small seconds dial.|The long markers divide the dial into quarters.|Trace the luminous hands as they cross.`,
      `Follow the shoulder to the rim.|A narrow neck opens into a wide body.|Look for the shift from glaze to shadow.|The lip echoes the curve of the foot.|Follow a band around the belly.|Fine grooves break the reflection.`,
      `Watch the arcs cross the central light.|Separate rings hold a single line of light.|Each fin interrupts the glow.|The suspension points form a cage.|The shade catches a pool of colour.|Follow the reflections down the spine.`,
      `Trace the corners of the open floors.|The tower draws inward as it rises.|The base casts a long stepped shadow.|Each slab turns relative to the one below.|Find the gap between successive plates.|A line of columns follows the edge.`,
      `Look for the hollow inside the crest.|The contour lines tighten near the summit.|Follow the channels between the ridges.|The centre falls below the rim.|Light sweeps across the repeating slopes.|The highest point cuts across the grid.`,
      `Follow the tube around its axis.|Count the crossings at the centre.|Three lobes emerge as the form turns.|Each strand passes above the next.|Trace the outer edge back to its origin.|Watch the strands exchange places.`,
    ].map(e),
    s = e(`Hand length|Shoulder|Spread|Floor gap|Relief|Tube width`),
    c = e(`Movement|Glaze|Diffuser|Facade|Contours|Crossings`),
    l = e(`Bezel|Ribs|Filament|Slabs|Grid|Segments`),
    u = e(
      `Ar|Bel|Cas|Dor|El|Fin|Gal|Hel|Ion|Jun|Kor|Lin|Mir|Nov|Or|Par|Quin|Ren|Sol|Tor|Ur|Val|Wen|Zer`,
    ),
    d = e(`a|en|is|um|ea|o|ine|etta|elle|ora`),
    ee = r.map((t, n) => {
      let r = e(
        `Overture|Brief|Studio|Finish|Family|Detail|Pitch|Adjustment|Surface|Key light|Atmosphere|Alignment|Direction|Lens|Exposure|Tempo|Swatches|Capture|Caption|Credit|Proof|Poster|Project file|Reflection|Motion path|Companion|Next studio|Index`,
      );
      ((r[5] = c[n]), (r[7] = s[n]), (r[8] = l[n]));
      let ee = Array.from({ length: 24 }, (e, t) => a[n][Math.floor(t / 4)] + ` ` + ((t % 4) + 1)),
        f = ee.flatMap((e, t) =>
          d.map((r, i) => {
            let a = u[(t + n * 5) % 24] + d[(i + n) % 10];
            return {
              name: a,
              slug: a.toLowerCase(),
              kind: t,
              variant: i,
              family: e,
              detail: o[n][Math.floor(t / 4)],
            };
          }),
        );
      return {
        name: t,
        key: t.toLowerCase(),
        subject: i[n],
        groups: ee,
        labels: r,
        works: f,
        r: n,
      };
    }),
    f = e(
      `Carmine e43753 440f2a ffe4bb|Apricot ff8b40 76202d fff1bb|Butter ffd44b 8d3e00 ffffea|Mulberry af3871 320d33 ffdcde|Indigo 6465cc 13134d e1ebff|Shell f69caa 722443 fff7e6|Orchid d071d3 491059 ffdfeb|Celadon 95d9b5 114544 f7ffba|Ember f0461f 66102a fff0ac|Chalk f3e9d8 786657 ffffff|Wisteria b392fb 421c74 fcf6ff|Lemon ebd250 786105 fffcc8|Peony ef598c 7a163e ffe7c2|Glacier 84bcdb 133c68 f4ffff|Russet ce633a 462321 ffe2ca|Honey e6a535 70212e ffffe4|Tea b4b963 2d422c f8ffc2|Claret b62533 36071d ffcdbc|Blush f4b9ad 862538 fffff2|Iris 7564ed 231543 fbe7ff`,
    ).map((e) => {
      let [t, n, r, i] = e.split(` `);
      return { name: t, glow: `#` + n, base: `#` + r, high: `#` + i };
    }),
    te = e(
      `Hangar|Oasis|Slate|Ember|Mist|Dawn|Loft|Noir|Isle|Rose|Night|Fjord|Salt|Lake|Jade|Ash|Bay|Dust|Arch|Sand`,
    ),
    ne = e(`North|Warm|Rim|Split|Top|Soft`).flatMap((e) => n(9, e)),
    re = e(`Glide|Pulse|Rock|Crane|Drop|Arc|Sweep|Echo|Tilt`).flatMap((e) => n(12, e)),
    ie = e(`Window|Exhibit|Edition|Cover|Launch|Poster`).flatMap((n, r) =>
      e(
        `Invite a closer look|Trace the silhouette|Lead with texture|Study negative space|Make a quiet entrance|Catch a reflection|Work in half light|Show the construction|Follow one edge|Find a balance`,
      ).map((e, i) => ({
        name: n + ` ` + t(i + 1),
        media: n,
        cue: e,
        run: [3, 8, 24, 40, 100, 250][r] + i,
      })),
    ),
    ae = [
      f.map((e) => e.name),
      Array.from({ length: 20 }, (e, t) => t * 4 - 38 + `°`),
      te,
      n(20, `Dust`),
      n(32, `Grade`),
      ne,
      re,
      n(18, `Phase`),
      ie.map((e) => e.name),
    ];
  ae.reduce((e, t) => e * t.length, 1) * 240;
  var p = (e) => e.split(`|`),
    oe = [
      [
        `Meridian`,
        `The night drive`,
        `Mile zero|Tail lights|Overpass|Hairpin|Antenna|Last exit`,
        `Road|Lane width|Speed lines`,
        `Night settles across the pass. Every bend keeps the last of the light.`,
      ],
      [
        `Shoal`,
        `Open water`,
        `Breakwater|Swell|Sounding|Leeward|Foam|Home port`,
        `Waterline|Swell height|Whitecaps`,
        `Out past the breakwater, the horizon is a thin seam between two moving surfaces.`,
      ],
      [
        `Alpine`,
        `Summit traverse`,
        `Saddle|Traverse|Cornice|Serac|Cirque|First ascent`,
        `Ridgeline|Prominence|Snowfields`,
        `A crossing from the blue hour into sun. The nearest ridge slips away first.`,
      ],
      [
        `Timber`,
        `The wild grove`,
        `Needle|Clearing|Canopy|Spruce|Glen|Understory`,
        `Treeline|Tree height|Branches`,
        `Stand among the trunks and look towards the clearing. The forest has a hundred depths.`,
      ],
      [
        `Metro`,
        `A city awake`,
        `Platform|Viaduct|Terrace|Atrium|Signal|Rooftop`,
        `Skyline|Tower height|Windows`,
        `A last train leaves the station. Floor by floor, the city lights a second sky.`,
      ],
      [
        `Zenith`,
        `Orbital ballet`,
        `Apogee|Ecliptic|Umbra|Transit|Halo|Perigee`,
        `Orbit|Inclination|Satellites`,
        `From the dark side of the rings, the whole system moves in silence.`,
      ],
    ],
    se = p(
      `Vela|Sol|Cir|Alt|Ven|Oro|Lys|Altair|Ari|Tal|Nor|Els|And|Mar|Erid|Hal|Sel|Ciel|Pyr|Dun|Sil|Casp|Io|Val`,
    ),
    ce = p(`is|on|a|os|en|um|ia|as|ea|o`),
    le = oe.map(([e, t, n, r, i], a) => {
      let o = p(n).flatMap((e) => [`I`, `II`, `III`, `IV`].map((t) => e + ` ` + t)),
        s = p(
          `Prologue|Dispatch|Bearing|Detail|Profile|Height|Texture|Sky|Colour|Sun angle|Weather|Depth|Camera|Flight|Phase|Focal length|Bank|Velocity|Atmosphere|Panorama|Field notes|Observer|Hide type|Still frame|Print|Shot list|Director|Next location|Next journey|Credits`,
        );
      [s[3], s[5], s[6]] = p(r);
      let c = o.flatMap((e, t) =>
        ce.map((n, r) => {
          let i = se[(t + a * 5) % 24] + ce[(r + 3 * a) % 10];
          return { title: i, slug: i.toLowerCase(), family: e, k: t, v: r };
        }),
      );
      return {
        r: a,
        name: e,
        key: e.toLowerCase(),
        subject: t,
        groups: o,
        labels: s,
        works: c,
        intro: i,
      };
    }),
    m = (e, n) => Array.from({ length: e }, (e, r) => n + ` ` + t(r + 1)),
    ue = p(`Dolly|Boom|Orbit|Sway|Track|Dive|Ascend|Bank|Glide|Pendulum|Spiral|Hover`),
    de = p(`Fireflies|Rain|Snow|Ash|Comets|Sunbeams|Bokeh|Wind|Aurora|Dust`);
  (p(`Colour|Pitch|Sky|Haze|Detail|Sun|Flight|Phase|Camera|Weather|Dispatch`),
    p(`ink|pitch|sky|haze|detail|sun|flight|phase|rig|weather|story`));
  var et = [
      f.map((e) => e.name),
      m(20, `Angle`),
      m(20, `Hour`),
      m(20, `Mist`),
      m(32, `Density`),
      m(54, `Arc`),
      m(108, `Path`),
      m(18, `Offset`),
      ue,
      de,
      p(`Arrival|Crossing|Distance|Return|Signal|Memory`).flatMap((e) => m(10, e)),
    ],
    h = (e) => e.reduce((e, t) => e * BigInt(t.length), 1n);
  240n * h(et);
  function g(e, t, n, r, i, a) {
    if ([n, r, i].some((e) => e.length !== t.length)) throw Error(`Missing control`);
    let o = h(t),
      s = 240n * o;
    function c(e, n) {
      if (
        !Number.isInteger(e) ||
        e < 0 ||
        e >= 240 ||
        n.length !== t.length ||
        n.some((e, n) => !Number.isInteger(e) || e < 0 || e >= t[n].length)
      )
        throw RangeError(`Invalid scene controls`);
      return n.reduce((e, n, r) => e * BigInt(t[r].length) + BigInt(n), BigInt(e));
    }
    function l(e) {
      if (e < 0n || e >= s) throw RangeError(`Invalid edition`);
      let n = [];
      for (let r = t.length - 1; r >= 0; r--) {
        let i = BigInt(t[r].length);
        ((n[r] = Number(e % i)), (e /= i));
      }
      return n;
    }
    function u(e, n) {
      let a = n + 11 * e;
      return c(
        n,
        t.map((e, t) => (a * r[t] + i[t] + Math.floor(n / 12)) % e.length),
      );
    }
    function d(t, n) {
      let r = e[t],
        i = Number(n / o),
        a = r.works[i];
      return {
        r: t,
        d: i,
        id: n,
        room: r,
        work: a,
        a: l(n),
        title: r.name + ` · ` + a.title + ` · ` + (n + 1n),
      };
    }
    return {
      index: c,
      read: function (e, r, i) {
        let a = l(u(e, r));
        return c(
          r,
          n.map((e, n) => {
            let r = i.get(e) ?? ``;
            return /^\d{1,3}$/.test(r) && Number(r) < t[n].length ? Number(r) : a[n];
          }),
        );
      },
      sample: u,
      link: function (e, t, r) {
        let { a: i, room: o, work: s } = d(e, t);
        return (
          a +
          o.key +
          `/` +
          s.slug +
          `/?` +
          n.map((e, t) => e + `=` + i[t]).join(`&`) +
          (r === void 0 ? `` : `&section=` + (r + 1))
        );
      },
      edition: d,
      address: l,
      perWork: o,
      pages: s,
    };
  }
  var _ = (e) => e.split(`|`),
    tt = [
      [
        `Loop`,
        `Independent jazz week`,
        `Blue room|Late set|Crossfade|Brass band|Deep cut|First take`,
        `Soundcheck|Headliner|Jam session`,
        `Horns at sundown, drums after dark. A week of improvised music in rooms small enough to hear every breath.`,
        `The Velvet Trio|Delta Club|Low Tide Orchestra`,
        `Studio A`,
        `Hear the same eight bars rebuilt three times.`,
      ],
      [
        `Quire`,
        `Independent book fair`,
        `Folio|Proof|Spine|Paper|Letter|Margin`,
        `Reading room|Book launch|Print workshop`,
        `One long table, a hundred small presses. Come for the readings and leave with ink on your fingers.`,
        `Fold Studio|Small Editions|North Press`,
        `The Bindery`,
        `Fold a single sheet into an eight-page publication.`,
      ],
      [
        `Rally`,
        `Grass court games`,
        `Volley|Service|Baseline|Break point|Topspin|Return`,
        `Practice court|Doubles match|Tie break`,
        `An afternoon on the grass with open practice, mixed pairs and one final set under the lights.`,
        `Eastside Club|Court Seven|River Team`,
        `Centre Court`,
        `Watch a slow serve turn into a sprint for the net.`,
      ],
      [
        `Forma`,
        `Furniture design show`,
        `Plinth|Joinery|Cantilever|Inlay|Beam|Laminate`,
        `Open studio|Design talk|Assembly`,
        `From rough timber to finished chair. Meet the makers, pull up a seat and see how the joints fit together.`,
        `Foundry No. 5|Saddle Works|Oak Office`,
        `Assembly Hall`,
        `Test a structure held together by a single wedge.`,
      ],
      [
        `Spoke`,
        `Urban cycling festival`,
        `Cadence|Sprint|Chainring|Circuit|Pursuit|Track`,
        `Bike check|Street race|Victory lap`,
        `A closed street becomes a circuit. Ride the morning loop or follow the final sprint from the rail.`,
        `High Gear|North Wheel|Track Union`,
        `The Velodrome`,
        `Follow the lead rider through the last bend.`,
      ],
      [
        `Pivot`,
        `Contemporary dance`,
        `Orbit|Duet|Gesture|Figure|Turn|Lift`,
        `Rehearsal|Premiere|Open floor`,
        `Six companies share a floor. Follow a phrase from the rehearsal room through its first public performance.`,
        `Stage Left|In Motion|Common Ground`,
        `Black Box`,
        `See a single gesture travel through a line of dancers.`,
      ],
    ],
    nt = _(
      `East|West|North|South|Field|Open|Outer|Inner|Night|Dawn|Moon|Day|Wild|Deep|City|New|Old|High|Low|Half|Red|Blue|Sun|Star`,
    ),
    v = _(`Park|Hill|House|Line|Side|Way|Gate|Bay|Point|Town`),
    y = tt.map(([e, t, n, r, i, a, o, s], c) => {
      let l = _(n).flatMap((e) => [`I`, `II`, `III`, `IV`].map((t) => e + ` ` + t)),
        u = _(
          `Opening|Manifesto|Host city|Venue|Dates|Programme|Morning|Noon|Night|Guest list|Spotlight|Behind the scenes|Session choice|Schedule|Party size|Pass type|Estimate|Name|Colourway|Type treatment|Print settings|Pace|Frame|Poster|Pass|Save plan|Section links|Motion lab|Next stop|Next event|Directory|Credits`,
        ),
        d = _(r),
        ee = _(a);
      u.splice(6, 3, ...d);
      let f = l.flatMap((e, t) =>
        v.map((n, r) => {
          let i = nt[(t + c * 7) % 24] + ` ` + v[(r + c * 3) % 10];
          return { title: i, slug: i.toLowerCase().replace(` `, `-`), family: e, k: t, v: r };
        }),
      );
      return {
        r: c,
        name: e,
        key: e.toLowerCase(),
        subject: t,
        groups: l,
        labels: u,
        works: f,
        intro: i,
        sessions: d,
        guests: ee,
        venue: o,
        feature: s,
      };
    }),
    b = (e, n) => Array.from({ length: e }, (e, r) => n + ` ` + t(r + 1)),
    rt = _(`Grotesk|Condensed|Serif|Italic|Block|Mono|Display|Narrow|Bold|Book`),
    it = _(`Band|Steps|Lens|Flag|Fan|Wheel|Stairs|Track|Vane|Rings|Marker|Wave`);
  _(`Ink|Slant|Paper|Noise|Lines|Light|Drive|Start|Camera|Face|Pattern|Lettering|Date`);
  var at = _(`ink|slant|paper|noise|lines|light|drive|start|camera|face|pattern|letters|date`),
    ot = [
      f.map((e) => e.name),
      b(20, `Slant`),
      b(20, `Paper`),
      b(20, `Dust`),
      b(32, `Rows`),
      b(54, `Light`),
      b(108, `Drive`),
      b(18, `Origin`),
      b(12, `View`),
      rt,
      it,
      _(`Roll|Step|Tilt|Wave|Arch|Pulse|Bounce|Slide|Cascade|Orbit`),
      Array.from(
        { length: 60 },
        (e, n) => t(1 + (n % 20)) + ` ` + [`May`, `June`, `July`][Math.floor(n / 20)] + ` 2027`,
      ),
    ],
    {
      index: st,
      read: ct,
      sample: lt,
      link: ut,
      edition: x,
      address: dt,
      perWork: S,
      pages: C,
    } = g(
      y,
      ot,
      at,
      [7, 13, 3, 11, 5, 17, 47, 7, 5, 3, 7, 9, 19],
      [4, 9, 4, 5, 16, 22, 6, 7, 1, 0, 1, 0, 13],
      `/playbill/`,
    ),
    w = (e) => e.split(`|`),
    en = [
      [
        `Fells`,
        `Alpine crossings`,
        `First light falls across the far wall of the valley. Follow the ridge until the last snowfield disappears.`,
        `Pass|Arete|Snowline`,
        `A saddle opens between summits.|The ridge narrows to a blade.|Blue ice marks the shaded face.`,
        `Col|Crag|Ridge|Cairn|Peak|Scree`,
      ],
      [
        `Skerry`,
        `Island passages`,
        `A chain of black islands divides the strait. Cross at slack water and look back for the glint between headlands.`,
        `Sound|Reef|Channel`,
        `A long swell travels through the sound.|A thin stripe of foam betrays the reef.|The islands part around a thread of light.`,
        `Cape|Isle|Sound|Point|Bay|Rock`,
      ],
      [
        `Erg`,
        `Desert migration`,
        `Watch a dune move one grain at a time. Under the low sun, a slip face becomes a sharp line of shadow.`,
        `Caravan|Windward|Slip face`,
        `Old tracks fade across the salt flat.|Wind lifts grains from the crest.|Sand cascades into the shade.`,
        `Dune|Flat|Wadi|Well|Salt|Arch`,
      ],
      [
        `Taiga`,
        `Boreal trails`,
        `An island of spruce emerges from the fog. The nearest needles slide past while the far forest barely moves.`,
        `Clearing|Canopy|Tree line`,
        `A clearing catches a pocket of sun.|Needles gather into a single dark mass.|The trees thin to dots on the high slope.`,
        `Grove|Pine|Glen|Fern|Larch|Path`,
      ],
      [
        `Cinderfall`,
        `Volcanic ranges`,
        `An orange seam breaks through the high rim. Follow a shower of sparks down the flank and into the ash plain.`,
        `Crater|Fissure|Embers`,
        `An old cone cuts the skyline.|A wandering line reveals molten rock.|Heat lifts the last sparks into the plume.`,
        `Cone|Rim|Vent|Flow|Ash|Lava`,
      ],
      [
        `Boreal`,
        `Northern lights`,
        `Across the pack ice a green curtain begins to ripple. Follow the fold from the horizon to the stars.`,
        `Oval|Curtain|Pack ice`,
        `The first arc stretches along the horizon.|The green bands fold over each other.|A thin reflection cuts across the ice.`,
        `Floe|Inlet|Shelf|Cape|Sound|Ice`,
      ],
    ],
    T = w(
      `Amber|Still|Raven|North|Elder|Twin|Hidden|Red|Pale|Lone|Dark|Oak|Long|White|Wolf|Deep|Sun|Stone|Soft|Blue|Echo|Grey|High|Last`,
    ),
    E = w(`Reach|Run|Pass|Light|Way|Bend|Line|Veil|Lake|Rise`),
    D = en.map(([e, t, n, r, i, a], o) => {
      let s = w(a).flatMap((e) => [`I`, `II`, `III`, `IV`].map((t) => e + ` ` + t)),
        c = s.flatMap((e, t) =>
          E.map((n, r) => {
            let i = T[(t + o * 5) % 24] + ` ` + E[(r + 3 * o) % 10];
            return { title: i, slug: i.toLowerCase().replace(` `, `-`), family: e, k: t, v: r };
          }),
        ),
        l = w(
          `Prelude|Collection|Series|Section A|Section B|Section C|Palette|Summit|Sky|Texture|Strata|Azimuth|Wind|Hour|Lens|Sun|Slope|Depth|Drift|Haze|Clouds|Spindrift|Edge|Glow|Flight|Weather|Beacon|Orbit|Tempo|Scale|Bearing|Snapshot|Opening|Midpoint|Finale|Triptych|Credit|Shot list|Motion lab|Next trail|Next collection|Directory`,
        );
      return (
        l.splice(3, 3, ...w(r)),
        {
          name: e,
          key: e.toLowerCase(),
          subject: t,
          intro: n,
          hints: w(i),
          r: o,
          groups: s,
          labels: l,
          works: c,
        }
      );
    }),
    tn = w(
      `Palette|Summit|Sky|Texture|Strata|Azimuth|Wind|Hour|Lens|Sun|Slope|Depth|Drift|Haze|Clouds|Spindrift|Edge|Glow|Flight|Weather|Beacon|Orbit|Score`,
    ),
    O = w(
      `ink|peak|sky|texture|strata|azimuth|wind|hour|lens|sun|slope|depth|drift|haze|clouds|spray|edge|glow|flight|weather|beacon|orbit|score`,
    ),
    k = [
      f.map((e) => e.name),
      ...[
        20, 20, 20, 32, 54, 108, 18, 12, 10, 12, 10, 12, 10, 12, 10, 12, 10, 12, 10, 12, 10, 60,
      ].map((e, n) => Array.from({ length: e }, (e, r) => tn[n + 1] + ` ` + t(r + 1))),
    ],
    {
      index: nn,
      read: rn,
      sample: an,
      link: on,
      edition: sn,
      address: cn,
      perWork: ln,
      pages: un,
    } = g(
      D,
      k,
      O,
      [7, 13, 3, 11, 5, 17, 47, 7, 5, 3, 7, 9, 5, 7, 5, 3, 7, 9, 5, 7, 7, 3, 19],
      [5, 9, 4, 5, 16, 22, 6, 7, 1, 0, 1, 0, 4, 5, 1, 6, 2, 3, 4, 7, 3, 2, 13],
      `/wildlight/`,
    ),
    dn = [0, 1, 9, 15, 16, 17, 18, 19, 20, 21],
    er = [20, 20, 10, 5, 12, 10, 12, 10, 12, 10],
    tr = er.reduce((e, t) => e * t, 1);
  tr * 1440;
  function nr(e, t, n, r) {
    if (!Number.isSafeInteger(e) || e < 1 || e > 1440 * t) throw RangeError(`Unknown expedition`);
    let i = e - 1,
      a = Math.floor(i / t),
      o = Math.floor(a / 240),
      s = a % 240,
      c = cn(an(o, s));
    for (let e = n.length - 1; e >= 0; e--) ((c[n[e]] = i % r[e]), (i = Math.floor(i / r[e])));
    return { r: o, d: s, id: nn(s, c) };
  }
  var rr = (e) => nr(e, tr, dn, er),
    ir = (e) => nr(e, 400, [0, 1], [20, 20]),
    ar = [0, 1, 2, 3, 7],
    or = [20, 20, 16, 16, 18],
    sr = or.reduce((e, t) => e * t, 1);
  1440 * sr;
  var cr = (e) => nr(e, sr, ar, or),
    lr = [
      `Harbour|Veyra Roste Canto Islet Marin Selka Orme Dovera Belport Kalen|Pilot House / Dry Dock / Signal Quay / North Pier|The cranes lower their arms as the last ferry clears the breakwater.`,
      `Alpine|Iskar Monta Heiva Ullor Crags Keel Fjara Roen Sivra Alven|Ice Gate / Timber Hall / Cairn / High Pass|Snow stays in the cuts above the line long after it leaves the roofs.`,
      `Metropolis|Astra Alteon Nexo Torra Axial Enno Radia Velin Ulmer Kyte|Grid East / Atrium / Clock Plaza / Skywalk|One office floor stays lit above a thousand empty desks.`,
      `Delta|Miro Layne Zana Fenny Calda Veil Ansa Hara Llano Brine|Sluice / Heron Marsh / Tollhouse / Ferry End|The river divides beneath the sleepers and comes together beyond the signal box.`,
      `Desert|Aru Selim Jebel Raku Narva Azra Elim Kass Ruma Talek|Ochre Cut / Cistern / Salt Kiln / Mirage|Heat unpins the far end of the rails from the ground.`,
      `Old town|Pietra Rosso Lavra Cite Olten Sora Vicin Brava Istria Gard|Belfry / West Wall / Fountain / South Gate|The dial on the old square still runs three minutes fast.`,
      `Foundry|Alloy Umber Vesta Ferran Ashen Ingot Morrow Tynne Brock Velde|Rolling Mill / Furnace / Casting Hall / Grit Yard|The shift changes in a ripple of light across the factory windows.`,
      `Headland|Arden Nair Tris Skell Iona Enys Heath Orran Clee Holm|Cabin / Shingle / Beacon / Point|A narrow strip of sea appears between the cliffs at every bend.`,
      `Gardens|Aoba Narae Suwa Kiyo Mori Aki Hino Midori Kado Senri|Plum Gate / Glasshouse / Pond / Arbor|Petals collect in the still air behind the station clock.`,
      `Reservoir|Flume Basin Silo Aster Loch Meera Elda Dallow Brook Hythe|Intake / Blue Pool / Pump House / Spillway|The line of pale stone above the water marks the winter level.`,
      `Steppe|Erda Kestra Hessa Ulma Zorin Orka Daska Belun Varro Temir|Post Road / Wind Farm / Granary / Outpost|A line of turbines keeps pace with the train for twenty miles.`,
      `Volcano|Kiva Olva Tufa Riven Sable Hekla Risa Pumice Korra Elba|Basalt / Red Cut / Lava Field / Caldera|Dark rock gives way to a thin band of green below the rim.`,
      `Canals|Lenna Nieve Stad Bors Cale Leyda Oude Maas Enna Vliet|Fish Hall / Lock Seven / Ropewalk / Customs|A ribbon of light twists with the wake of each barge.`,
      `Forest|Boreal Larch Alden Senn Ashby Oriel Hemma Pike Thorn Aspen|Nursery / Red Fir / Sawmill / Lookout|Between the trunks a second train flashes by in the reflection.`,
      `Plateau|Sierra Loma Alta Parra Roja Puna Cairra Terra Messa Nudo|Switchback / Mesa / Pasture / Bluff|The carriage tilts into a wide curve above the terraces.`,
      `Capital|Vallor Parvis Leone Intra Ronde Arcis Calais Forum Beren Osten|Steps / Gallery / Parade / Assembly|The lamps along the avenue switch on from the centre out.`,
      `Island|Ilao Aroha Motu Loto Atea Ranu Manoa Kea Nalo Ilani|Lagoon / Shell Bay / Palm Beach / Tide Pool|Every few minutes the horizon crosses from one side of the train to the other.`,
      `Observatory|Kepler Calyx Lumen Eos Halo Mira Lyra Aphel Vega Altair|Axis / West Lens / Dome / Zenith|The shutters on the hill turn together to face a gap in the clouds.`,
      `Shipyard|Winch Rivet Keeler Wharf Fleet Dryden Trawl Buoy Anchor Brigg|Gantry / Cable Works / Dock Nine / Slip|Look between the gantry legs for the red keel of a ship under repair.`,
      `Glacier|Frost Nivra Aurl Icefall Kalev Lysa Jokul Rime Eira Aalto|Moraine / Ice Bridge / Melt Pool / Tongue|A blue seam opens where the ice folds over the ridge.`,
      `Bay|Lido Rosa Palma Solis Acqua Gallo Siena Nerio Fano Porto|Baths / Arcade / Pavilion / Jetty|The striped awnings fold away as the shadows reach the water.`,
      `Prairie|Clover Wheat Vale Amber Reed Clay Dust Hayle Field Milo|Grain Lift / Windmill / Crossing / Hay Barn|A brief gust draws a darker line across the field.`,
      `Cliffside|Kestrel Rook Kitt Falcon Osprey Tern Corvo Swift Lark Kite|Low Arch / Seam / Quarry / Summit|The railway threads the last ledge left by the quarrymen.`,
      `Spaceport|Deltae Ion Polaris Orbit Vela Aero Ceres Cosma Lux Orion|Hangar / Relay / Tower / Launch Pad|The radar sweeps across the tracks in the quiet between departures.`,
    ],
    ur = lr.map((e) => e.split(`|`)[0]),
    dr = lr.flatMap((e, t) => {
      let [n, r, i, a] = e.split(`|`);
      return r
        .split(` `)
        .map((e, r) => ({
          name: e,
          land: t,
          variant: r,
          region: n,
          stops: i.split(` / `),
          story: a,
          slug: e.toLowerCase(),
        }));
    }),
    ei =
      `Waterline|Outer Loop|Twin Arch|Valley Run|Crescent|High Road|Diagonal|Hairpin|Overland|Zigzag|Summit|Exchange|Low Road|Causeway|Across Town|Quarter Turn|Railway Cut|East Link|Relief Line|Long Curve`.split(
        `|`,
      ),
    ti =
      `Arrow|Comet|Twin deck|Railbus|Sleeper|Pullman|Freight|Vista|Shuttle|Tram|Bullet|Liner|Express|Metro|Century|Parcel|Day coach|Observation|Local|Rapid`.split(
        `|`,
      ),
    ni = [
      `Bonfire 242344 ff673c ffea98 cb2820`,
      `Polar 0d2640 63cace fff7da 0d81ae`,
      `Violet 301957 c585de fde5bd 8848bf`,
      `Copper 432739 ff9154 f9f3ae d34b2a`,
      `Nocturne 090931 3162ae e5f9ff 5661fc`,
      `Vesper 380d45 f16d91 ffdaa4 c82f72`,
      `Ochre 413837 e7a344 fffbc6 c85d17`,
      `Lagoon 053842 40c6a1 f8e5bc 02aaba`,
      `Slate 263453 b6c8d6 f6fbfd ae2f15`,
      `Aurora 21194a 46dab6 e3fcbb 1581b5`,
      `Orchid 46205f f382d5 fff4dc 9a05b8`,
      `Cobalt 182155 6486ff c2f4ff e3422b`,
      `Dawn 39405e ffa887 ffffda e9472a`,
      `Saffron 493020 fcc83a ffeac3 e05322`,
      `Plum 330f47 ae4f99 f9dab3 913b6b`,
      `Olive 263935 bcc76a fff0ba b4462a`,
      `Frost 152b56 9bd0fd f7faff 01a5b9`,
      `Ember 460f2f e94027 ffb358 fc5428`,
      `Jade 162e3e 44b2a3 ededcf cf5c40`,
      `Afterglow 212355 ba776d ffc08c ad3843`,
    ].map((e) => {
      let [t, ...n] = e.split(` `);
      return { name: t, p: n.map((e) => `#` + e) };
    }),
    ri =
      `Photographer|Frame a reflection without its source.|contact sheet,Architect|Sketch the gap between two buildings.|elevation,Birdwatcher|Look for a perch above the wires.|sighting,Cartographer|Find the sharpest change of direction.|map,Reporter|Write the first headline you see.|dispatch,Painter|Match three colours in the shadow.|palette,Historian|Record the oldest surface still in use.|archive,Typographer|Find a sign painted by hand.|letter study,Walker|Trace the narrowest path to the station.|walk,Gardener|Look for a plant growing through stone.|plant study,Engineer|Count the spans before the crossing.|span count,Collector|Choose a small detail to remember.|keepsake,Poet|Write one line for a departing stranger.|verse,Animator|Spot an action that repeats at each stop.|loop,Editor|Find a pair of views that belong together.|spread,Naturalist|Locate a trace left by an animal.|field note,Illustrator|Draw a silhouette in a single line.|drawing,Designer|Match the station colours to the carriage.|swatch,Commuter|Time the walk between two platforms.|transfer,Visitor|Mark the first landmark you recognise.|postcard,Astronomer|Find a dark patch of sky between lights.|sky chart,Botanist|Compare the trees on either side of the line.|specimen,Courier|Find the most direct route to the exit.|delivery,Writer|Give a name to someone on the platform.|character,Surveyor|Measure the horizon against the window frame.|section,Conductor|Check the departure board against your watch.|log,Sculptor|Notice the weight of a single support.|form study,Filmmaker|Plan a tracking shot through the crowd.|storyboard,Teacher|Pick a detail for a class to explore.|lesson,Printer|Separate the view into light and dark.|proof,Geologist|Trace the strata in a stone wall.|rock study,Curator|Choose a pair of objects for a display.|exhibit,Dancer|Count the steps between shadows.|movement,Planner|Find the busiest crossing near the station.|survey,Tailor|Pick out a repeating pattern in the scene.|pattern,Traveller|Choose the view you would return for.|memory`
        .split(`,`)
        .map((e) => {
          let [t, n, r] = e.split(`|`);
          return { name: t, cue: n, output: r };
        });
  `Departure|Line map|Rolling stock|Timetable|Window seat|First stop|Second stop|Third stop|Terminus|Assignment|Postcard|Transfer|Passengers|Journal|Itinerary|Boarding pass|Travel print|Arrivals`.split(
    `|`,
  );
  var ii = ei.length * ti.length * ni.length * ri.length;
  dr.length * ii;
  var A = (e) => e.split(`|`),
    ai = [
      ur,
      ei,
      ti,
      ni.map((e) => e.name),
      A(
        `Tracking|Flyover|Rise|Pan|Dive|Close up|Dolly|Chase|Tilt|Descent|Bank|Sidecar|Swing|Drone|Crane|Glide`,
      ),
      A(`Clear|Rain|Snow|Fireflies|Wind|Meteor|Drizzle|Birds|Ash|Mist|Storm|Petals`),
      A(
        `Slow|Local|Frequent|Express|Rush|Overnight|Stopover|Passing|Convoy|Return|Limited|Through`,
      ),
      A(`Steady|Breath|Drift|Surge|Double|Skip|Rail joints|Sync|Swell|Bounce|Pulse|Coast`),
    ],
    oi = (e) => A(e).flatMap((e) => [`west`, `north`, `east`, `south`].map((t) => e + ` ` + t)),
    si = oi(`Track|Lift|Lean|Turn|Rush`),
    ci = [
      oi(`Hills|Spokes|Turnstile|Bays|Steps|Lightning`),
      si,
      si,
      oi(`Float|Spin|Compress|Bounce`),
      A(`Ease|Accelerate|Brake|Sine|Linear`).flatMap((e) =>
        A(`First|Last|Middle|Ends|Odd|Thirds`).map((t) => e + ` ` + t),
      ),
    ],
    li = (e) => e.reduce((e, t) => e * t.length, 1);
  (li(ai), li(ci));
  function ui(e, t = ai) {
    let n = [];
    for (let r = t.length - 1; r >= 0; r--)
      ((n[r] = e % t[r].length), (e = Math.floor(e / t[r].length)));
    return n;
  }
  var di = (e) => Math.min(1, Math.max(0, e)),
    j = (e) => +e.toFixed(5);
  function ea(e, t) {
    let n = e % 4,
      r = Math.floor(e / 4);
    function i(e, t) {
      return (
        n >= 2 && (e = 1 - e), (n % 2 ? [t, e] : [e, t]).map((e) => j(e * 100) + `%`).join(` `)
      );
    }
    let a = [i(-0.01, 0)];
    for (let e = 0; e <= 64; e++) {
      let n = e / 64,
        o = [
          0.63 * Math.sin(n * 7 + t * 2),
          Math.cos(n * 25) * 0.31 + n - 0.5,
          Math.abs(n - 0.5) * 2 - 0.5,
          Math.sqrt(1 - (2 * n - 1) ** 2) - 0.6,
          Math.floor(n * 9) / 8 - 0.5,
          Math.sin(n * 32) * Math.cos(n * 19) * 0.48 + n - 0.5,
        ][r];
      a.push(i(t + 0.32 * o * Math.sin(t * Math.PI), n));
    }
    return `polygon(` + a.join(`,`) + `,` + i(-0.01, 1) + `)`;
  }
  function ta(e) {
    return [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
    ][e % 4];
  }
  function na(e, t) {
    let [n, r] = ta(e),
      i = Math.floor(e / 4),
      a = [35, 7, 16, 21, 27][i] * t;
    return (
      `translate(` +
      j(n * a) +
      `%,` +
      j(r * a) +
      `%) skew(` +
      j(n * [0, 3, 19, 0, 27][i] * t) +
      `deg,` +
      j(r * [0, 3, 19, 0, 27][i] * t) +
      `deg) rotate(` +
      j([0, 5, 0, 34, -8][i] * t) +
      `deg) scale(` +
      j(1 + [0.34, 1.2, 0.55, 0.68, 0.9][i] * t) +
      `)`
    );
  }
  function ra(e, t, n) {
    let [r, i, a, o, s] = ui(e, ci),
      c = [t * t * (3 - 2 * t), t * t, 1 - (1 - t) ** 2, (1 - Math.cos(Math.PI * t)) * 0.5, t][
        Math.floor(s / 6)
      ],
      l = n ? 1 - c : c;
    return {
      mask: n ? ea(r, c) : `none`,
      art: na(n ? a : i, l),
      alpha: 1 - di(l * 1.4),
      offset: n ? l : -l,
      letters: o,
      order: s % 6,
    };
  }
  var M = (e) => e.split(`|`);
  M(
    `Frontispiece|Commission|Composition|Mark library|Flow study|Ink set|Stock|Dimensions|Proof size|Registration|Separation|Rhythm|Exposure|Caption|Imprint|Press run|Press sheet|Poster|Recipe|Colophon`,
  );
  var ia = M(
      `Sunburst|Ripples|Stack|Cascade|Oscillator|Rosette|Circuit|Staircase|Disco|Arches|Whirlpool|Bubbles|Kites|Orrery|Bars|Weaving|Prisms|Phyllotaxis|City|Spectrum|Contours|Pendulum|Frames|Lighthouse`,
    ),
    aa = `Corona Solstice Halo Aureole Glint Zenith Sol Dawn Helios Flare
Ripple Drop Tide Raft Buoy Mere Wharf Surf Swell Lagoon
Folio Fold Spine Index Margin Page Serif Leaf Rag Quire
Torrent Flux Drift Gale Rush Mist Rain Cloud Stream Haze
Signal Radio Wave Morse Echo Pulse Tone Dial Ping Relay
Petal Lotus Rose Briar Lily Bud Fern Iris Saffron Stem
Circuit Trace Loop Switch Wire Volt Spark Amp Chip Fuse
Stair Riser Step Summit Slope Base Ridge Cliff Peak Ramp
Disco Funk Boogie Vinyl Groove Bass Dance Twist Club Beat
Vault Arch Dome Span Portal Gate Lintel Beam Nave Column
Vortex Eddy Curl Coil Helix Whorl Gyre Turn Spin Spiral
Reef Pearl Coral Shell Foam Cove Shore Pool Shoal Brine
Kite Sail Wind Wing Glider Tail Lift Sky Flight Plume
Orbit Luna Comet Mars Nova Astro Solar Venus Star Void
Tempo Duet Canon Coda Aria Chord Rondo Solo Scale Choir
Braid Twill Loom Yarn Knot Felt Weft Net Weave Lace
Facet Opal Ruby Topaz Jade Onyx Quartz Beryl Stone Flint
Bloom Flora Seed Root Nectar Moss Pollen Vine Bark Pine
Metro Tram Road Lane Rail Ferry Taxi Park Town Bridge
Prism Hue Light Tint Shade Glass Lens Laser Ray Neon
Dune Sand Clay Salt Silt Mesa Dust Grit Ash Earth
Swing Waltz Jazz Jive Polka Salsa Tango Ballet Samba Hop
Focus Grain Flash Shutter Frame Shoot Print Film Reel Slide
Beacon Lantern Lamp Torch Moon Glow Ember Candle Fire Blaze`
      .split(/\s+/)
      .map((e, t) => ({
        name: e,
        slug: e.toLowerCase(),
        variant: t % 10,
        family: ia[Math.floor(t / 10)],
      })),
    oa = M(
      `Disc|Brick|Lozenge|Half moon|Blade|Triangle|Ring|Pear|Cross|Capsule|Chevron|Wedge|Gate|Drop|Bow|Hexagon|Star|Crescent|Bloom|Key`,
    ),
    sa = M(
      `Sine|Double wave|Wind|Vibration|Pinch|Lens|Strobe lines|Gravity|Stretch|Twirl|Fountain|Fold|Breeze|Shear|Sheaf|Flicker|Ripple|Spring|Coil|Twist`,
    ),
    ca = M(
      `Vermilion f6edda 121310 ff4724 164ce0|Cobalt 1634cf fffadf 85d4ff f99316|Graphite 1e201c f3edd8 e7ff44 f7522d|Tulip f4a2cb 301448 e92c15 ffec87|Dune e7d5b1 241e1c cb3816 365241|Lake 012c35 a8f8ba 16bdbe ffcc92|Mango ffad28 211024 f54515 704bcb|Violet 2b1553 e5caff ff7933 c6fb85|Dusk ef583a 201f23 ffc7dc fdf0be|Pear d4ed51 18290e 008358 f97831|Porcelain fef9ec 2923a6 634fff 91d6ff|Marine 0c263f f5dcc9 fe4e21 56c2ff|Peony f6dedb 3c1333 e42464 6921bf|Bark 41151d ffe3c2 ff6444 95d898|Ochre f8d14f 241812 0052a2 f85f7a|Silver cecfd5 212128 4740ff f5fa96|Turf 034338 ffe8cd 99d463 ff5432|Clay fad8af 2d191e e45126 8f71cf|Fog bfdbed 152431 005cad ff5935|Ultraviolet 3019a4 ffddd5 f585ad fdde55`,
    ).map((e) => {
      let [t, ...n] = e.split(` `);
      return { name: t, p: n.map((e) => `#` + e) };
    }),
    la = M(
      `Folio 3 4|Square 1 1|Strip 1 3|Panorama 2 1|Album 5 4|Jacket 4 5|Postcard 3 2|Handbill 2 3|Cinema 16 9|Story 9 16|Broadside 7 10|Billboard 10 7|Screen 4 3|Window 9 10|Flag 5 2|Banner 2 5|Cover 5 7|Sleeve 7 5|Scroll 1 2|Wall 3 1`,
    ).map((e) => {
      let [t, n, r] = e.split(` `);
      return { name: t, w: +n, h: +r };
    }),
    ua = M(
      `Open the season|Announce a show|Invite the city|Launch a journal|Celebrate a decade|Stage a benefit`,
    ).flatMap((e, t) =>
      M(
        `Print Fair|Night Swim|Poetry Club|Garden Walk|Jazz Week|Book Room|Lab Nights|Bike Rally|Food Fest|Open Film`,
      ).map((n, r) => ({
        name: n + ` / ` + (t + 1),
        event: n,
        cue: e,
        venue: M(
          `Type Hall|Pier Nine|The Attic|Palm House|Studio B|Ink Yard|Annex|North Gate|Arcade|Depot`,
        )[r],
        date: [`03 MAY`, `18 JUN`, `11 JUL`, `21 AUG`, `02 SEP`, `14 OCT`][t],
      })),
    );
  aa.length * 96e5;
  var da = [oa, sa, ca.map((e) => e.name), la.map((e) => e.name), ua.map((e) => e.name)],
    eo = (e, t) => Array.from({ length: e }, (e, n) => t + ` ` + (n + 1)),
    to = [
      ia,
      ...da.slice(0, 4),
      eo(20, `Lens`),
      eo(16, `Overprint`),
      eo(15, `Repeat`),
      eo(12, `Pulse`),
    ],
    no = [...ci, [`Blind`, `Fan`, `Checker`, `Ripple`].flatMap((e) => eo(8, e))],
    ro = (e) => e.reduce((e, t) => e * t.length, 1);
  (ro(to), ro(no), ro(to.slice(5)));
  function io(e, t, n) {
    let r = ra(Math.floor(e / 32), t, n),
      i = (e % 8) + 2,
      a = Math.round(180 * t) + i * 7,
      o = [
        `repeating-linear-gradient(` +
          a +
          `deg,currentColor 0 1px,transparent 2px ` +
          i * 8 +
          `px)`,
        `repeating-conic-gradient(from ` +
          a +
          `deg,currentColor 0 2deg, transparent 2deg ` +
          i * 5 +
          `deg)`,
        `repeating-conic-gradient(from 45deg,currentColor 0 25%,transparent 0 50%) 0 0/` +
          i * 8 +
          `px ` +
          i * 8 +
          `px`,
        `repeating-radial-gradient(circle at ` +
          Math.round(t * 100) +
          `% 50%,currentColor 0 2px,transparent 3px ` +
          i * 8 +
          `px)`,
      ][Math.floor((e % 32) / 8)];
    return { ...r, pattern: o, strength: 0.28 * Math.sin(Math.PI * t) };
  }
  var N = (e) => e.split(`|`);
  N(
    `First light|Mission|Dive site|Depth profile|Encounter|Anatomy|Pigment|Current|Shoal|Tracking|Searchlight|Magnification|Pulse study|Hydrograph|Observation|Time sample|Field note|Observer|Dive record|Photograph|Log export|Surface`,
  );
  var ao = N(
    `Moon veil|Crystal bell|Lace medusa|Star bonnet|Ribbon ray|Cloud skate|Wing manta|Night kite|Glass fin|Tide runner|Sail dart|Sun wrasse|Sea lily|Ink plume|Crown fan|Ghost coral|Cinder squid|Lantern squid|Arrow squid|Velvet squid|Spiral shell|Pearl drift|Spine shell|Golden coil`,
  );
  N(
    `Watch the rim tighten as the veil opens.|Follow the ribs up to the clear dome.|A fringe of beads marks the edge of the bell.|Long threads follow the crown through the water.|Twin crests meet above a trailing whip.|Light travels from the spine to the wing tips.|Watch both wings fold into a shallow V.|A narrow tail steadies each turn.|The translucent tail bends behind the body.|Follow the line of scales toward the fork.|A tall fin rises above the back.|Look for rings of pigment close to the gill.|Each branch opens into a spray of fine hairs.|The plume leans with the current.|Luminous tips trace the outline of the crown.|Watch a pale forest breathe in unison.|Short arms gather beneath the mantle.|Tiny lamps run the length of each arm.|Fins ripple at the tip of the mantle.|The arms curl as the body contracts.|The youngest chamber sits at the rim.|A chain of pearls follows the outer whorl.|The ridges catch light as the shell turns.|Trace the coil inward to its oldest chamber.`,
  );
  var oo = N(
      `Lun|Aur|Nel|Mir|Vel|Sor|Cal|Yar|Fin|Tak|Bel|Oph|Ari|Em|Sil|Niv|Oss|Kyr|Tal|Cor|Dun|Pel|Mar|Zer`,
    ),
    so = ao.flatMap((e, t) =>
      N(`a|is|ora|en|ium|ae|on|eth|os|iel`).map((n, r) => {
        let i = oo[t] + n;
        return { family: e, kind: t, name: i, slug: i.toLowerCase(), variant: r };
      }),
    ),
    co = N(
      `Lagoon 063959 33eadc f093ff|Cinder 30182e ff743e ffda89|Vesper 24194b b3a1ff 54ffef|Solar 513018 ffdb5a ff805c|Tide 003d51 31b9ff ddffeb|Moss 123933 91ff99 dfff53|Rose 3e183d fe8dcb fcce85|Opal 14354b ade7ff ff969a|Ice 193e53 70fafa e6eeff|Ultraviolet 261355 744fff fd62ff|Dusk 11215a 609aff f4efa2|Pearl 304359 f8e5d4 9fceff|Signal 201951 ff495e 64beff|Foam 084549 bdfecd 78bdff|Petrol 064153 3affbd ffa554|Saffron 312443 ffaa40 9588ff|Wine 340f2d eb377c fe9391|Sage 1c4144 a2d4ad ffe597|Indigo 1a145c 6679ff 46f5f9|Flare 321836 ffa17d b9f9ff`,
    ).map((e) => {
      let [t, n, r, i] = e.split(` `);
      return { name: t, ocean: `#` + n, glow: `#` + r, tip: `#` + i };
    }),
    P = (e, t) => Array.from({ length: e }, (e, n) => t + ` ` + (n + 1)),
    lo = N(`Flood|Ebb|Drift|Gyre|Upwell`).flatMap((e) => N(`N|E|S|W`).map((t) => e + ` ` + t)),
    uo = N(
      `Opal Bank|Ember Reef|Echo Point|Hollow Cape|Tern Rise|Keel Ridge|Beryl Bay|Glass Ford|Crystal Arc|Alto Shoal|Low Sound|Pilot Reef|Delta Wall|Cobalt Key|Twin Peaks|Halo Rift|Mica Banks|Moon Pool|Azure Cape|Tide Falls|Signal Cay|North Arch|Aster Shelf|Kelp Roads|Cloud Head|Kite Bank|Amber Rock|Salt Reach|Nacre Rise|Dark Peak|Silent Sea|Last Deep`,
    ),
    es = N(`Survey|Watch|Census|Transect|Drift|Return`).flatMap((e, t) =>
      N(
        `Outline the brightest edge|Find the longest trailing line|Track the smallest swimmer|Compare the two light tones|Follow a single pulse|Look for a repeating pattern|Watch the seabed silhouette|Frame the eye of the current|Trace a complete arc|Measure a pause in motion`,
      ).map((n, r) => ({
        name: e + ` ` + (r + 1),
        cue: n + `.`,
        hour: (t * 4 + r * 7) % 24,
        minutes: 12 + 3 * r + t * 2,
      })),
    ),
    ts = [co.map((e) => e.name), P(20, `Form`), lo, P(20, `School`), uo, es.map((e) => e.name)];
  ts.reduce((e, t) => e * t.length, 1) * so.length;
  var ns = [ao, ...ts.slice(0, 5), P(20, `Dive`), P(16, `Track`), P(15, `Beat`), P(12, `Beam`)],
    rs = [...no, [`Cyan`, `Pearl`, `Amber`, `Violet`].flatMap((e) => P(8, e))],
    is = (e) => e.reduce((e, t) => e * t.length, 1);
  (is(ns), is(rs), is(ns.slice(6)));
  function as(e, t, n) {
    let r = io(Math.floor(e / 32), t, n),
      i = e % 8,
      a = Math.PI * (i / 4 + (n ? t : 1 - t) * 0.32),
      o = [`#55defa`, `#edfbff`, `#ffc573`, `#a167ff`][Math.floor((e % 32) / 8)],
      s =
        `radial-gradient(ellipse at ` +
        (50 + 47 * Math.cos(a)).toFixed(3) +
        `% ` +
        (50 + 47 * Math.sin(a)).toFixed(3) +
        `%,` +
        o +
        `aa,transparent 60%)`;
    return { ...r, flare: s };
  }
  var F = (e) => e.split(`|`);
  F(
    `Approach|Flight plan|Star chart|Stellar light|World class|Surface|Horizon|Rotation|Ring system|Moon transit|Debris field|Orbit plane|Tracking|Magnification|Exposure|Time lapse|Spectrum|Survey frame|Observation|Call sign|Flight record|Observatory print|Mission export|Return`,
  );
  var os = F(
    `Belt giant|Jet stream|Silk bands|Cyclone|Salt pans|Dune sea|Iron dunes|Wind scar|Basalt|Ember core|Lava vents|Fire web|Ice sheet|Glacier|Frost line|Ice shelf|Cloud sea|Atoll|Archipelago|Deep ocean|Jasper|Marble|Opaline|Agate`,
  );
  F(
    `Dark belts pass beneath a pale veil.|A fast jet draws out a narrow ribbon.|Watch fine stripes divide and rejoin.|Look for a bend in the cloud deck.|Pale flats break up the highlands.|Dust pools in the lee of each ridge.|Iron-rich sand darkens the troughs.|A long scar cuts through the plains.|Black rock frames the brighter seams.|A thin crust reveals the heat below.|Bright vents follow the longest faults.|Glowing fractures outline the plates.|Watch for hairline seams in the ice.|Long flows carve parallel channels.|The bright edge separates frost from stone.|Look where the exposed bed meets the shelf.|Cloud shadows trail across open water.|A pale reef marks the boundary of a basin.|Follow a chain of scattered islands.|Watch the sun glint along the ocean edge.|Bands of stone trace a buried fold.|Branching veins split the pale ground.|Thin layers shift from light to dark.|A concentric pattern wraps the core.`,
  );
  var ss = F(
      `Vor|Isk|Oph|Hel|Ori|Kav|Eld|Tav|Acr|Nox|Zeph|Rod|Tir|Kry|Bri|Syn|Lyr|Ast|Mor|Ald|Eos|Orr|Jun|Vex`,
    ),
    cs = os.flatMap((e, t) =>
      F(`a|en|is|um|eo|ara|ion|us|eth|ora`).map((n, r) => {
        let i = ss[t] + n;
        return { name: i, slug: i.toLowerCase(), kind: t, family: e, variant: r };
      }),
    ),
    ls = (e) => String(e).padStart(2, `0`),
    us = F(
      `Saffron f5a462 92361e fff0c3|Azure 68baff 23469e c6fff4|Alpine 87dfdb 0f6772 fbfde7|Oxblood e35641 632035 ffce81|Halogen e1d1fe 6141b0 f6ecfa|Rose fd968b 9c2e64 fff6da|Aurora 61efbf 095675 ffe687|Tungsten fdc17e 74504c f9efd7|Quartz c8c6ba 494450 fffffa|Lilac b698ff 453286 ffd1f6|Dusk e0977d 373365 f8e3b3|Neon 7ea8ff 3e1d97 fd9dea|Ivory fcecd1 835f40 fefdec|Copper ee8141 773829 ffdc8c|Lichen c8df80 2f6151 fcf4c7|Cerulean 6eb6db 1b3656 faf6dc|Crimson fe5f5e 701725 ffc6b2|Dawn f39bbe 713f85 ffe6e0|Mint 83fbdb 235e6c b8fbff|Spectral 80e4ff 3141aa f4b3fc`,
    ).map((e) => {
      let [t, n, r, i] = e.split(` `);
      return { name: t, glow: `#` + n, base: `#` + r, high: `#` + i };
    }),
    ds = F(`Ribbon|Gap|Echo|Braid`).flatMap((e) =>
      Array.from({ length: 8 }, (t, n) => e + ` ` + (n + 1)),
    ),
    ec = F(`Tarn|Ilo|Vega|Cairn|Syl|Delta`).flatMap((e) =>
      Array.from({ length: 9 }, (t, n) => e + ` ` + (n + 1)),
    ),
    tc = F(
      `Zenith|Umbra|Cradle|Crux|Lyre|Warden|Needle|Glyph|Vela|Hunter|Beacon|Anchor|Vault|Lantern|Wing|Dagger|Arc|Spear|Veil|Apex`,
    ),
    nc = F(`Scout|Monitor|Map|Record|Compare|Revisit`).flatMap((e, t) =>
      F(
        `Frame the sunrise|Study the shadow line|Trace the outer ring|Follow the moon|Watch the cloud edge|Isolate a ridge|Find the far limb|Look for a gap|Track a rotation|Capture a wide view`,
      ).map((n, r) => ({
        name: e + ` ` + ls(r + 1),
        cue: n + `.`,
        crew: [`Dawn`, `Orbit`, `Lander`, `Halo`, `Wisp`, `Relay`][t],
        window: 10 + t * 10 + r,
      })),
    ),
    rc = (e, t) => Array.from({ length: e }, (e, n) => t + ` ` + (n + 1)),
    ic = [
      us.map((e) => e.name),
      Array.from({ length: 20 }, (e, t) => t * 4 - 38 + `°`),
      tc,
      rc(20, `Belt`),
      ds,
      ec,
      nc.map((e) => e.name),
    ];
  ic.reduce((e, t) => e * t.length, 1) * cs.length;
  var ac = [
      os,
      ...ic.slice(0, 6),
      rc(20, `Dolly`),
      rc(16, `Azimuth`),
      rc(15, `Spin`),
      rc(12, `Flare`),
    ],
    oc = [
      ...rs,
      [`Single`, `Split`, `Anamorphic`, `Diffraction`, `Exposure`, `Iris`].flatMap((e) => rc(9, e)),
    ],
    sc = (e) => e.reduce((e, t) => e * t.length, 1);
  (sc(ac), sc(oc), sc(ac.slice(7)));
  function cc(e, t, n) {
    let r = as(Math.floor(e / 54), t, n),
      i = 10 + (e % 9) * 20,
      a = Math.floor((e % 54) / 9),
      o = Math.round(100 * (n ? t : 1 - t)),
      s =
        `linear-gradient(` +
        i +
        `deg,transparent ` +
        (o - 13) +
        `%,#ffffff` +
        [`66`, `95`, `c0`, `aa`, `44`, `d5`][a] +
        ` ` +
        o +
        `%,transparent ` +
        (o + 2 + a * 4) +
        `%)` +
        (a === 1 || a === 3
          ? `,linear-gradient(` +
            (i + 4) +
            `deg,transparent ` +
            (o - 15) +
            `%,#77efffab ` +
            (o - 9) +
            `%,transparent ` +
            (o - 8) +
            `%)`
          : ``);
    return { ...r, streak: s };
  }
  var I = (e) => e.split(`|`);
  I(
    `Plate|Commission|Garden plan|Pigment|Petal shape|Veins|Inclination|Opening|Foliage|Flower heart|Pollen|Arrangement|Lighting|Scale|Ink depth|Breeze|Colour proof|Press time|Dedication|Signature|Proof sheet|Art print|Studio record|Air study|Companion|Colophon`,
  );
  var lc = I(
    `Star lily|Torch lily|Glass lily|Tiger lily|Lace poppy|Silk poppy|Field poppy|Ink poppy|Snow daisy|Sun daisy|Sea daisy|Reed daisy|Plume dahlia|Fire dahlia|Pearl dahlia|Dusk dahlia|Buttercup|Tea rose|Wild rose|Moss rose|Pinwheel|Aster|Chicory|Cornflower`,
  );
  I(
    `A pale line bisects each pointed petal.|The tips lean away from the stamens.|Backlight traces the long ribs.|Look for flecks beside the folds.|The lip gathers into a soft frill.|Fine creases fan out from the centre.|The petals overlap like crumpled paper.|Dark brush marks pool near the base.|Count the long outer rays.|The middle glows through the rays.|Watch the blunt tips separate.|A thin spine gives each ray its shape.|Successive whorls turn by half a petal.|The smallest petals catch the most light.|Each layer casts a narrow shadow.|The outer petals curl away from the heart.|The edges look dipped in gold.|A shallow cup holds the inner petals.|The central folds close over one another.|Thin seams follow the curved tips.|The petals twist around a common axis.|The narrow tips ripple together.|A few rays rise above the others.|The outer ring splits into fine points.`,
  );
  var uc = I(
      `Lis|Mar|Sir|Tal|Ivr|Sol|Flor|Lum|Riv|Myr|Mel|Elv|Dov|Cer|Ros|Val|Sal|Bel|Cyr|Ald|Ner|Jas|Cor|Zin`,
    ),
    dc = lc.flatMap((e, t) =>
      I(`a|en|is|um|ea|ara|ine|etta|elle|ora`).map((n, r) => {
        let i = uc[t] + n;
        return { name: i, slug: i.toLowerCase(), kind: t, family: e, variant: r };
      }),
    ),
    el = (e) => String(e).padStart(2, `0`),
    tl = I(
      `Carmine e43753 440f2a ffe4bb|Apricot ff8b40 76202d fff1bb|Butter ffd44b 8d3e00 ffffea|Mulberry af3871 320d33 ffdcde|Indigo 6465cc 13134d e1ebff|Shell f69caa 722443 fff7e6|Orchid d071d3 491059 ffdfeb|Celadon 95d9b5 114544 f7ffba|Ember f0461f 66102a fff0ac|Chalk f3e9d8 786657 ffffff|Wisteria b392fb 421c74 fcf6ff|Lemon ebd250 786105 fffcc8|Peony ef598c 7a163e ffe7c2|Glacier 84bcdb 133c68 f4ffff|Russet ce633a 462321 ffe2ca|Honey e6a535 70212e ffffe4|Tea b4b963 2d422c f8ffc2|Claret b62533 36071d ffcdbc|Blush f4b9ad 862538 fffff2|Iris 7564ed 231543 fbe7ff`,
    ).map((e) => {
      let [t, n, r, i] = e.split(` `);
      return { name: t, glow: `#` + n, base: `#` + r, high: `#` + i };
    }),
    L = (e, t) => Array.from({ length: e }, (e, n) => t + ` ` + (n + 1)),
    nl = I(`Willow|Fern|Olive|Laurel`).flatMap((e) => L(8, e)),
    rl = I(`Saffron|Ivory|Umber|Copper|Pearl|Lime`).flatMap((e) => L(9, e)),
    il = I(
      `Arcade|Pool|Grove|Hill|Terrace|Pond|Glade|Maze|Orchard|Brook|Meadow|Grotto|Gate|Cabin|Cliff|Dell|Court|Folly|Bank|Isle`,
    ),
    al = I(`Ripple|Lift|Turn|Eddy|Sweep|Flutter|Swing|Pulse|Drift`).flatMap((e) => L(12, e)),
    ol = I(`Letter|Folio|Invitation|Cover|Postcard|Poster`).flatMap((e, t) =>
      I(
        `For a quiet morning|A summer wedding|For a new home|A night at the opera|At the first frost|In memory of spring|For an old friend|A midsummer feast|The winter garden|A Sunday in May`,
      ).map((n, r) => ({
        name: e + ` ` + el(r + 1),
        cue: n,
        media: e,
        run: [2, 8, 24, 50, 100, 250][t] + r,
      })),
    ),
    sl = [
      tl.map((e) => e.name),
      Array.from({ length: 20 }, (e, t) => t * 4 - 38 + `°`),
      il,
      L(20, `Scatter`),
      nl,
      rl,
      al,
      ol.map((e) => e.name),
    ];
  sl.reduce((e, t) => e * t.length, 1) * dc.length;
  var cl = [lc, ...sl.slice(0, 7), L(20, `Lens`), L(16, `Turn`), L(15, `Time`), L(12, `Dew`)],
    ll = [
      ...oc,
      [`Petal`, `Fan`, `Lattice`, `Lace`, `Silk`, `Serrate`, `Ribbon`, `Ray`, `Leaf`].flatMap((e) =>
        L(12, e),
      ),
    ],
    ul = (e) => e.reduce((e, t) => e * BigInt(t.length), 1n);
  (ul(cl), Number(ul(ll)), ul(cl.slice(8)));
  function dl(e, t = cl) {
    let n = BigInt(e),
      r = [];
    for (let e = t.length - 1; e >= 0; e--) {
      let i = BigInt(t[e].length);
      ((r[e] = Number(n % i)), (n /= i));
    }
    return r;
  }
  function eu(e, t, n) {
    let r = cc(Math.floor(e / 108), t, n),
      i = Math.floor((e % 108) / 12),
      a = (e % 12) * 30 + Math.round(160 * (n ? t : 1 - t)),
      o = 18 + i * 3,
      s =
        `repeating-conic-gradient(from ` +
        a +
        `deg at ` +
        (n ? 25 + (e % 12) : 75 - (e % 12)) +
        `% 51%,transparent 0deg,#ffe8b977 ` +
        o * 0.56 +
        `deg,transparent ` +
        o +
        `deg)`;
    return { ...r, petals: s };
  }
  var tu = [
      ee.map((e) => e.name),
      n(24, `Model`),
      ...ae.slice(0, 8),
      n(20, `Distance`),
      n(16, `Rotation`),
      n(15, `Speed`),
      n(12, `Bloom`),
    ],
    nu = [...ll, [`Pearl`, `Bronze`, `Mint`, `Cobalt`, `Rose`, `Gold`].flatMap((e) => n(18, e))],
    ru = (e) => e.reduce((e, t) => e * BigInt(t.length), 1n);
  (ru(tu), ru(tu.slice(10)), Number(ru(nu)));
  var iu = (e, t = tu) => dl(e, t);
  function au(e, t, n) {
    let r = eu(Math.floor(e / 108), t, n),
      i = [`#fff7e8`, `#ff8451`, `#75ffcd`, `#5385ff`, `#ff5b97`, `#ffdc71`][
        Math.floor((e % 108) / 18)
      ],
      a = e % 18,
      o = Math.round((n ? t : 1 - t) * 100),
      s =
        `repeating-linear-gradient(` +
        (5 + a * 10) +
        `deg,transparent ` +
        o +
        `px,` +
        i +
        `ac ` +
        (o + 6) +
        `px,transparent ` +
        (o + 18 + a * 2) +
        `px)`;
    return { ...r, slats: s };
  }
  var ou = [le.map((e) => e.name), tu[1], ...et.slice(0, 10), ...tu.slice(-4)],
    su = [
      ...nu,
      [`Sun`, `Ice`, `Rose`, `Jade`, `Blue`, `Amber`, `Lime`, `Violet`, `Coral`, `Sky`].flatMap(
        (e) => Array.from({ length: 12 }, (n, r) => e + ` ` + t(r + 1)),
      ),
    ],
    cu = (e, t = ou) => iu(e, t);
  (h(ou), h(su), h(ou.slice(-4)));
  function lu(e, t, n) {
    let r = BigInt(e),
      i = au(Number(r / 120n), t, n),
      a = Number(r % 120n),
      o = a % 12,
      s = [
        `#ffda93`,
        `#cbffff`,
        `#ffabdf`,
        `#99ffbe`,
        `#648dff`,
        `#ff8824`,
        `#d6ff82`,
        `#bca2ff`,
        `#ff6644`,
        `#8fdcff`,
      ][Math.floor(a / 12)],
      c = (n ? t : 1 - t) * 150 - 25,
      l =
        `linear-gradient(` +
        (o * 15 + 6) +
        `deg, transparent ` +
        (c - 16) +
        `%, ` +
        s +
        ` ` +
        c +
        `%, transparent ` +
        (c + 16) +
        `%)`;
    return { ...i, band: l, veil: [l, i.pattern, i.flare, i.streak, i.petals, i.slats].join(`, `) };
  }
  var uu = [y.map((e) => e.name), ou[1], ...ot.slice(0, 12), ...ou.slice(-4)],
    du = [
      ...su,
      [`Ruby`, `Lemon`, `Ink`, `Paper`, `Gold`, `Teal`, `Leaf`, `Berry`, `Frost`, `Rust`].flatMap(
        (e) => Array.from({ length: 12 }, (n, r) => e + ` ` + t(r + 1)),
      ),
    ],
    ed = (e, t = uu) => cu(e, t);
  (h(uu), h(du), h(uu.slice(-4)));
  function td(e, t, n) {
    let r = BigInt(e),
      i = lu(String(r / 120n), t, n),
      a = Number(r % 120n),
      o = [
        `#ef193b`,
        `#ffe74f`,
        `#151424`,
        `#fffde3`,
        `#ee9515`,
        `#096465`,
        `#779d01`,
        `#913574`,
        `#a4dfff`,
        `#99321a`,
      ][Math.floor(a / 12)],
      s =
        `repeating-conic-gradient(from ` +
        ((a % 12) * 15 + Math.round((n ? t : 1 - t) * 90)) +
        `deg at ` +
        (20 + (a % 12) * 5) +
        `% 50%, ` +
        o +
        `bb 0deg 3deg,transparent 3deg 19deg)`;
    return { ...i, rays: s, veil: s + `, ` + i.veil };
  }
  var R = (e) => e.split(`|`),
    nd = [
      [
        `Medusa`,
        `Drifting light`,
        `A transparent bell contracts. A forest of threadlike filaments follows a beat later.`,
        `Bell|Pulse|Filaments`,
        `Follow the bright seam around the hood.|Watch the lower rim draw inward before each ascent.|Trace the long strands as the current catches up.`,
        `Moon|Comb|Crown|Lagoon|Nettle|Ghost`,
      ],
      [
        `Echo`,
        `Signal landscapes`,
        `A single wave passes through a stack of luminous ribbons. Each layer remembers the last.`,
        `Carrier|Amplitude|Afterimage`,
        `Read the narrow ridge from left to right.|See two waves meet and build a taller peak.|Look through the crest to the last row of ripples.`,
        `Chord|Drift|Phase|Noise|Surge|Tone`,
      ],
      [
        `Helix`,
        `Elastic structures`,
        `Twin coils twist around an open axis. The bridges turn almost invisible seen edge on.`,
        `Coils|Bridges|Torque`,
        `Start at the nearest loop and follow it up.|Watch a ladder emerge between the strands.|Follow the twist as it travels from base to tip.`,
        `Spiral|Spindle|Bond|Braid|Spring|Relay`,
      ],
      [
        `Veil`,
        `Polar curtains`,
        `Bands of light spill down a folded curtain. The folds appear to trade places as the view shifts.`,
        `Horizon|Fold|Radiance`,
        `Find the ribbon at the bottom of the curtain.|Look for the edge where the curtain doubles back.|Watch the light gather at the crossings.`,
        `Fjord|Vapor|Thaw|Aurora|Frost|Dusk`,
      ],
      [
        `Corolla`,
        `Clockwork gardens`,
        `Curved ribs fan out from a single point. Every petal opens on a slightly different beat.`,
        `Whorl|Petals|Bloom`,
        `Count the gaps around the centre.|Follow one petal from its root to the outer rim.|Watch the inner ring unfurl through the outer one.`,
        `Iris|Lily|Lotus|Poppy|Aster|Dahlia`,
      ],
      [
        `Orrery`,
        `Celestial mechanics`,
        `Luminous tracers circle an empty centre. The rings tilt past each other in a slow procession.`,
        `Orbit|Inclination|Transit`,
        `Track the fastest bead around its ring.|Find the ring that looks like a straight line.|Notice the small lights passing through the same part of the sky.`,
        `Axis|Transit|Halo|Apogee|Umbra|Eclipse`,
      ],
    ],
    rd = R(
      `Blue|Glass|Amber|Silent|Pearl|Pale|Silver|Cold|Lost|Low|Dark|Gold|Still|Deep|Last|Quiet|Red|White|Soft|Neon|Black|Pure|Slow|Wild`,
    ),
    id = R(`Hour|Current|Arc|Trace|Tide|Air|Rain|Wake|Dust|Light`),
    ad = nd.map(([e, t, n, r, i, a], o) => {
      let s = R(a).flatMap((e) => [`I`, `II`, `III`, `IV`].map((t) => e + ` ` + t)),
        c = s.flatMap((e, t) =>
          id.map((n, r) => {
            let i = rd[(t + o * 5) % 24] + ` ` + id[(r + 3 * o) % 10];
            return { title: i, slug: i.toLowerCase().replace(` `, `-`), family: e, k: t, v: r };
          }),
        ),
        l = R(
          `Prelude|Study|Structure|Anatomy|Movement|Detail|Palette|Incline|Backdrop|Dust|Density|Key light|Oscillation|Origin|Lens|Surface|Distortion|Shutter|Trajectory|Constellation|Tempo|Scale|Viewpoint|Exposure|Cue one|Cue two|Cue three|Contact sheet|Notes|Shot list|Motion lab|Next study|Next room|Credits`,
        );
      return (
        l.splice(3, 3, ...R(r)),
        {
          name: e,
          key: e.toLowerCase(),
          subject: t,
          intro: n,
          hints: R(i),
          r: o,
          groups: s,
          labels: l,
          works: c,
        }
      );
    }),
    od = R(
      `Tint|Incline|Backdrop|Dust|Density|Light|Wave|Start|Lens|Surface|Distortion|Shutter|Trajectory|Swarm|Score`,
    ),
    sd = R(
      `tint|incline|back|dust|density|light|wave|start|lens|surface|warp|shutter|path|swarm|score`,
    ),
    cd = (e, n) => Array.from({ length: e }, (e, r) => od[n] + ` ` + t(r + 1)),
    ld = [
      f.map((e) => e.name),
      ...[20, 20, 20, 32, 54, 108, 18, 12].map((e, t) => cd(e, t + 1)),
      R(`Mist|Silk|Glass|Satin|Fibre|Copper|Prism|Quartz|Chrome|Pearl`),
      cd(12, 10),
      cd(10, 11),
      R(`Still|Breath|Pendulum|Crane|Orbit|Dolly|Corkscrew|Sweep|Drift|Arc|Figure eight|Tumble`),
      R(`Halo|Cluster|Ribbon|Streak|Crown|Stream|Shell|Cloud|Fountain|Disc`),
      cd(60, 14),
    ],
    {
      index: ud,
      read: dd,
      sample: ef,
      link: tf,
      edition: nf,
      address: rf,
      perWork: af,
      pages: of,
    } = g(
      ad,
      ld,
      sd,
      [7, 13, 3, 11, 5, 17, 47, 7, 5, 3, 7, 9, 5, 7, 19],
      [4, 9, 4, 5, 16, 22, 6, 7, 1, 0, 1, 0, 4, 5, 13],
      `/nocturne/`,
    ),
    sf = [ad.map((e) => e.name), uu[1], ...ld.slice(0, 14), ...uu.slice(-4)],
    cf = [
      ...du,
      [`Polar`, `Nova`, `Solar`, `Mint`, `Gold`, `Ice`, `Rose`, `Lime`, `Fog`, `Lilac`].flatMap(
        (e) => Array.from({ length: 12 }, (n, r) => e + ` ` + t(r + 1)),
      ),
    ],
    lf = (e, t = sf) => ed(e, t);
  (h(sf), h(cf), h(sf.slice(-4)));
  function uf(e, t, n) {
    let r = BigInt(e),
      i = td(String(r / 120n), t, n),
      a = Number(r % 120n),
      o = [
        `#3288ff`,
        `#ec5aff`,
        `#ff610d`,
        `#57ffc1`,
        `#ffc241`,
        `#68e6ff`,
        `#ff7c97`,
        `#bafa63`,
        `#8c98ad`,
        `#b993ff`,
      ][Math.floor(a / 12)],
      s = (n ? 1 - t : t) * 145 - 22,
      c =
        `linear-gradient(` +
        ((a % 12) * 15 + 15) +
        `deg,transparent ` +
        (s - 14) +
        `%,` +
        o +
        `cc ` +
        s +
        `%,#ffffffee ` +
        (s + 0.8) +
        `%,transparent ` +
        (s + 6) +
        `%)`;
    return { ...i, slit: c, veil: c + `, ` + i.veil };
  }
  var z = (e) => e.split(`|`),
    df = [
      [
        `Cove`,
        `Coastal houses`,
        `A staggered row of beach houses faces a tidal pool. Leave the road and follow the sand to the water.`,
        `Tide pool|Sun decks|Beach huts`,
        `Ripples break up the blue edge of the site.|Broad roofs shelter the doors from the afternoon sun.|A string of coloured cabins marks the shoreline.`,
        `Dune|Lagoon|Cliff|Reef|Bay|Shell`,
      ],
      [
        `Pines`,
        `Forest retreats`,
        `Cabins share a clearing at the end of a narrow trail. Each roof lifts away to reveal a patch of timber floor.`,
        `Trail|Canopy|Cabins`,
        `Look for the path between the trees.|Three tiers of branches build a crown.|The smaller lodges sit back from the clearing.`,
        `Cedar|Larch|Oak|Spruce|Elm|Birch`,
      ],
      [
        `Depot`,
        `Rail terminals`,
        `A train crosses the site between twin platforms. The shed roof floats above the station concourse.`,
        `Tracks|Platform|Carriages`,
        `Cross ties set the rhythm of the line.|A low wall separates the waiting area from the track.|Follow the lit windows across the platform.`,
        `Express|Local|Junction|Transfer|Arrival|Signal`,
      ],
      [
        `Stack`,
        `Urban skylines`,
        `A pocket of towers steps up from a paved square. Watch the skyline break into terraces as the view turns.`,
        `Plaza|Terraces|Roofs`,
        `The street opens up at the foot of the towers.|Offset upper floors leave a ledge in the sun.|Small service rooms punctuate the roofline.`,
        `Court|Lane|Avenue|Loft|Park|Vista`,
      ],
      [
        `Quay`,
        `Working harbours`,
        `A cargo crane sweeps over a line of freight boxes. The wharf ends abruptly at the edge of the channel.`,
        `Channel|Containers|Gantry`,
        `A wake follows the boat through the channel.|Read the stacks by their stripes of colour.|The jib turns to bring a load over the water.`,
        `Dock|Ferry|Wharf|Lock|Cargo|Pier`,
      ],
      [
        `Rotor`,
        `Wind farms`,
        `Three blades trace circles above a low service station. A group of turbines turns in the same wind.`,
        `Meadow|Masts|Blades`,
        `Open grass separates the service pad from the towers.|The narrow columns lift each hub into clear air.|The three blades stay equally spaced through the turn.`,
        `Gale|Breeze|Windward|Gust|Thermal|Valley`,
      ],
    ],
    ep = z(
      `Port|Cape|West|North|South|Red|New|East|Upper|Lower|Fort|Green|Point|Saint|Great|Far|Lake|Mount|Old|White|Long|Little|Tall|Grand`,
    ),
    tp = z(`Ash|Moss|Bell|Stone|Vale|End|Cross|Field|Glen|Hill`),
    np = df.map(([e, t, n, r, i, a], o) => {
      let s = z(a).flatMap((e) => [`I`, `II`, `III`, `IV`].map((t) => e + ` ` + t)),
        c = s.flatMap((e, t) =>
          tp.map((n, r) => {
            let i = ep[(t + o * 5) % 24] + ` ` + tp[(r + 3 * o) % 10];
            return { title: i, slug: i.toLowerCase().replace(` `, `-`), family: e, k: t, v: r };
          }),
        ),
        l = z(
          `Arrival|District|Footprint|Section A|Section B|Section C|Accent|Rise|Paper|Texture|Detail|Sun|Current|Start|Lens|Cladding|Alignment|Shade|Camera|Fabric|Street|Weather|Tempo|Scale|Bearing|Snapshot|Morning|Noon|Evening|Board|Credit|Schedule|Motion lab|Next site|Next district|Directory`,
        );
      return (
        l.splice(3, 3, ...z(r)),
        {
          name: e,
          key: e.toLowerCase(),
          subject: t,
          intro: n,
          hints: z(i),
          r: o,
          groups: s,
          labels: l,
          works: c,
        }
      );
    }),
    rp = z(
      `Tint|Rise|Paper|Grain|Detail|Sun|Flow|Start|Lens|Cladding|Alignment|Shade|Camera|Fabric|Street|Weather|Score`,
    ),
    ip = z(
      `tint|rise|paper|grain|detail|sun|flow|start|lens|wall|align|shade|camera|fabric|street|weather|score`,
    ),
    ap = (e, n) => Array.from({ length: e }, (e, r) => rp[n] + ` ` + t(r + 1)),
    op = [
      f.map((e) => e.name),
      ...[20, 20, 20, 32, 54, 108, 18, 12].map((e, t) => ap(e, t + 1)),
      z(`Chalk|Brick|Cedar|Glass|Ochre|Coral|Slate|Mint|Sand|Blue`),
      ap(12, 10),
      ap(10, 11),
      z(`Glide|Dive|Lift|Hover|Turn|Orbit|Crane|Track|Shift|Push|Drift|Flyby`),
      ap(10, 13),
      z(`Stripe|Dots|Lanes|Bars|Tiles|Tracks|Bricks|Dashes|Grid|Pairs|Verge|Islands`),
      z(`Snow|Drizzle|Leaves|Pollen|Sleet|Mist|Breeze|Flurry|Ash|Rain`),
      ap(60, 16),
    ],
    {
      index: sp,
      read: cp,
      sample: lp,
      link: up,
      edition: dp,
      address: em,
      perWork: tm,
      pages: nm,
    } = g(
      np,
      op,
      ip,
      [7, 13, 3, 11, 5, 17, 47, 7, 5, 3, 7, 9, 5, 7, 5, 3, 19],
      [5, 9, 4, 5, 16, 22, 6, 7, 1, 0, 1, 0, 4, 5, 1, 6, 13],
      `/cutaway/`,
    );
  np.length * 240 * 2e4;
  var rm = [np.map((e) => e.name), sf[1], ...op.slice(0, 16), ...sf.slice(-4)],
    im = [
      ...cf,
      [`Sienna`, `Sail`, `Plum`, `Olive`, `Sand`, `Pine`, `Sea`, `Brick`, `Reed`, `Rose`].flatMap(
        (e) => Array.from({ length: 12 }, (n, r) => e + ` ` + t(r + 1)),
      ),
    ],
    am = (e, t = rm) => lf(e, t);
  (h(rm), h(im), h(rm.slice(-4)));
  function om(e, t, n) {
    let r = BigInt(e),
      i = uf(String(r / 120n), t, n),
      a = Number(r % 120n),
      o = [
        `#e33425`,
        `#fce9ce`,
        `#6e2f71`,
        `#99b355`,
        `#f1c639`,
        `#168b65`,
        `#479bcf`,
        `#a55431`,
        `#dfaa32`,
        `#ff857e`,
      ][Math.floor(a / 12)],
      s = 9 + (a % 12) * 2,
      c = (n ? 1 - t : t) * s * 2,
      l =
        `repeating-linear-gradient(` +
        (35 + (a % 12) * 5) +
        `deg,transparent ` +
        c +
        `px,` +
        o +
        `ab ` +
        (c + 1) +
        `px,` +
        o +
        `aa ` +
        (c + 2) +
        `px,transparent ` +
        (c + 3) +
        `px,transparent ` +
        (c + s) +
        `px)`;
    return { ...i, hatch: l, veil: l + `, ` + i.veil };
  }
  var B = (e) => e.split(`|`),
    sm = [
      [
        `Apex`,
        `Open-wheel racing`,
        `Brake at the striped kerb and wait for the exit. The nose of the car turns in before the rear tyres find the line.`,
        `Kerb|Downforce|Hairpin`,
        `The alternating blocks mark the inside edge.|A broad wing sits just behind the rear tyres.|Follow the front wheels through the tightest bend.`,
        `Carbon|Turbo|Sprint|Club|Touring|Formula`,
      ],
      [
        `Spray`,
        `Offshore racing`,
        `Two floats cut through a ribbon of deep water. A fan of foam streams out of each wake as the hull crosses the gate.`,
        `Buoys|Hull|Bow wave`,
        `Bright markers guard the channel.|The narrow cabin bridges the two floats.|Watch the spray peel away on the outside of the turn.`,
        `Delta|Reef|Bay|Sound|Ocean|Strait`,
      ],
      [
        `Vector`,
        `Aerobatic flight`,
        `The lead jet draws a long arc across the airfield. Two wing tips carve thin parallel lines through the vapour.`,
        `Airspace|Wing tips|Contrails`,
        `Look down through the marked flight corridor.|Swept wings open out behind the canopy.|Twin vapour lines meet the curve of the flight path.`,
        `Arrow|Glide|Strato|Wing|Mach|Squadron`,
      ],
      [
        `Bolt`,
        `Express rail`,
        `A long train threads the illuminated spine of a new line. Each coach follows the curve set by the powered cab.`,
        `Sleepers|Couplings|Headlights`,
        `The ties cross both rails at right angles.|Find the flex between consecutive coaches.|A pair of lights picks out the next stretch of line.`,
        `Local|Main|Coast|Metro|Valley|Summit`,
      ],
      [
        `Frost`,
        `Ice racing`,
        `The sled falls into a banked ice chute. A thin wash of powder trails behind the runners through the turn.`,
        `Ice wall|Runners|Crew`,
        `Tall banks keep the sled inside the chute.|Parallel steel blades leave narrow tracks.|Helmets line up inside the fairing.`,
        `Alpine|Nordic|Glacier|Tundra|Polar|Ridge`,
      ],
      [
        `Burn`,
        `Orbital sprint`,
        `The shuttle banks into an orbital gate. The attitude jets pulse and a long plume stretches back into the dark.`,
        `Orbit|Fins|Ignition`,
        `A dashed arc traces the target orbit.|Small delta fins frame the engine bells.|Two bright exhaust cores grow into a single plume.`,
        `Ion|Comet|Solar|Lunar|Orbit|Nova`,
      ],
    ],
    cm = B(
      `Zero|Red|Iron|Night|Sonic|Ultra|White|Cold|Black|High|Blue|Twin|Deep|Polar|Final|Wild|Outer|Dark|Hot|Gold|Neon|Silver|Silent|Hyper`,
    ),
    lm = B(`Rush|Shift|Arc|Line|Pulse|Peak|Run|Dash|Loop|Drive`),
    um = sm.map(([e, t, n, r, i, a], o) => {
      let s = B(a).flatMap((e) => [`I`, `II`, `III`, `IV`].map((t) => e + ` ` + t)),
        c = s.flatMap((e, t) =>
          lm.map((n, r) => {
            let i = cm[(t + o * 5) % 24] + ` ` + lm[(r + 3 * o) % 10];
            return { title: i, slug: i.toLowerCase().replace(` `, `-`), family: e, k: t, v: r };
          }),
        ),
        l = B(
          `Launch|Discipline|Chassis|Section A|Section B|Section C|Livery|Width|Surface|Grain|Detail|Beacon|Velocity|Start|Lens|Stripe|Bank|Shade|Camera|Finish|Gate|Weather|Course|Trail|Tempo|Scale|Bearing|Snapshot|Takeoff|Midpoint|Finish line|Triptych|Credit|Telemetry|Motion lab|Next race|Next series|Directory`,
        );
      return (
        l.splice(3, 3, ...B(r)),
        {
          name: e,
          key: e.toLowerCase(),
          subject: t,
          intro: n,
          hints: B(i),
          r: o,
          groups: s,
          labels: l,
          works: c,
        }
      );
    }),
    dm = B(
      `Livery|Width|Surface|Grain|Detail|Beacon|Velocity|Start|Lens|Stripe|Bank|Shade|Camera|Finish|Gate|Weather|Course|Trail|Score`,
    ),
    eh = B(
      `ink|width|surface|grain|detail|beacon|velocity|start|lens|stripe|bank|shade|camera|finish|gate|weather|course|trail|score`,
    ),
    th = (e, n) => Array.from({ length: e }, (e, r) => dm[n] + ` ` + t(r + 1)),
    nh = [
      f.map((e) => e.name),
      ...[20, 20, 20, 32, 54, 108, 18, 12].map((e, t) => th(e, t + 1)),
      B(`Acid|Blaze|Bone|Coral|Cobalt|Aqua|Lilac|Cherry|Lime|Ice`),
      th(12, 10),
      th(10, 11),
      B(`Glide|Dive|Lift|Hover|Turn|Orbit|Crane|Track|Shift|Push|Drift|Flyby`),
      th(10, 13),
      B(`Pylon|Dots|Flags|Bars|Tiles|Arrows|Crosses|Dashes|Grid|Pairs|Verge|Islands`),
      B(`Snow|Drizzle|Leaves|Pollen|Sleet|Mist|Breeze|Flurry|Ash|Rain`),
      B(`Chicane|Swoop|Crest|Switch|Corkscrew|Double|Slalom|Sweeper|Valley|Saddle|Hook|Zigzag`),
      B(`Plasma|Strobe|Arc|Split|Comb|Rocket|Shadow|Flash|Ribbon|Laser`),
      th(60, 18),
    ],
    {
      index: rh,
      read: ih,
      sample: ah,
      link: oh,
      edition: sh,
      address: ch,
      perWork: lh,
      pages: uh,
    } = g(
      um,
      nh,
      eh,
      [7, 13, 3, 11, 5, 17, 47, 7, 5, 3, 7, 9, 5, 7, 5, 3, 7, 9, 19],
      [5, 9, 4, 5, 16, 22, 6, 7, 1, 0, 1, 0, 4, 5, 1, 6, 2, 3, 13],
      `/overdrive/`,
    );
  um.length * 240 * 24e5;
  var dh = [um.map((e) => e.name), rm[1], ...nh.slice(0, 18), ...rm.slice(-4)],
    eg = [
      ...im,
      [`Red`, `Gold`, `Pink`, `Blue`, `Ice`, `Green`, `Teal`, `Violet`, `Rust`, `Mint`].flatMap(
        (e) => Array.from({ length: 12 }, (n, r) => e + ` ` + t(r + 1)),
      ),
    ],
    tg = (e, t = dh) => am(e, t);
  (h(dh), h(eg), h(dh.slice(-4)));
  function ng(e, t, n) {
    let r = BigInt(e),
      i = om(String(r / 120n), t, n),
      a = Number(r % 120n),
      o = [
        `#e33425`,
        `#fce9ce`,
        `#6e2f71`,
        `#99b355`,
        `#f1c639`,
        `#168b65`,
        `#479bcf`,
        `#a55431`,
        `#dfaa32`,
        `#ff857e`,
      ][Math.floor(a / 12)],
      s = (n ? 1 - t : t) * 155 - 27,
      c = 20 + (a % 12) * 5,
      l =
        `radial-gradient(ellipse 24% ` +
        (18 + (a % 12) * 4) +
        `% at ` +
        s +
        `% ` +
        c +
        `%, #ffffffdf, ` +
        o +
        `96 38%, transparent 100%)`;
    return { ...i, pulse: l, veil: l + `, ` + i.veil };
  }
  var V = (e) => e.split(`|`),
    rg = [
      [
        `Brio`,
        `Precision cut stones`,
        `A floating crystal turns under a long strip of light. Count the facets as the crown passes through its own shadow.`,
        `Crown|Girdle|Pavilion`,
        `The table captures the first glint.|Two stepped rings meet at a fine edge.|A pointed base gathers the colour into a pool.`,
        `Round|Cushion|Rose|Oval|Pear|Shield`,
      ],
      [
        `Halo`,
        `Sculpted rings`,
        `A ribbon of metal curves back on itself. Follow the polished edge as it passes under the band.`,
        `Shank|Shoulder|Bevel`,
        `The underside picks up the dark side of the studio.|The profile swells as the band turns.|Fine reflections trace the polished rim.`,
        `Dome|Reed|Orbit|Signet|Band|Wave`,
      ],
      [
        `Strand`,
        `Baroque pearls`,
        `A strand hangs in a loose spiral. Beads emerge from behind their neighbours as the strand unwinds.`,
        `Nacre|Thread|Clasp`,
        `A point of light rolls across each pearl.|The thread rises between the beads.|A larger pearl marks the join.`,
        `Single|Double|Rope|Cascade|Choker|Collar`,
      ],
      [
        `Dial`,
        `Mechanical pendants`,
        `Small metal vanes orbit a bright core. Look through the gaps between the two layers.`,
        `Rotor|Index|Hub`,
        `Each blade tapers towards the centre.|The outer tips form a moving scale.|A domed cap holds the assembly together.`,
        `Radial|Rotor|Sun|Pinion|Orbit|Solar`,
      ],
      [
        `Plume`,
        `Pleated fans`,
        `A series of folded blades opens into a fan. Thin planes of colour alternate with deep shadow.`,
        `Ribs|Leaves|Pivot`,
        `The radiating supports meet at a pin.|Each folded leaf catches the light at a different angle.|The pin anchors the changing spread.`,
        `Wing|Shell|Veil|Palm|Lace|Reed`,
      ],
      [
        `Fold`,
        `Twisted metal ribbons`,
        `A continuous strip twists in space. Follow one edge until it becomes the other.`,
        `Spine|Twist|Seam`,
        `An invisible curve holds the ribbon aloft.|The polished face rolls into shadow.|A half turn closes the strip.`,
        `Helix|Loop|Knot|Cuff|Twirl|Scroll`,
      ],
    ],
    ig = V(
      `Opal|Jade|Sand|Blue|Pink|Pure|Wild|Moon|Pearl|Rose|Dark|Gold|Snow|Grey|Amber|Sea|Silk|Dawn|Soft|Pale|Plum|Sun|Ice|Mauve`,
    ),
    ag = V(`Mist|Glow|Spire|Light|Arc|Tide|Bloom|Drop|Facet|Veil`),
    og = rg.map(([e, t, n, r, i, a], o) => {
      let s = V(a).flatMap((e) => [`I`, `II`, `III`, `IV`].map((t) => e + ` ` + t)),
        c = s.flatMap((e, t) =>
          ag.map((n, r) => {
            let i = ig[(t + o * 5) % 24] + ` ` + ag[(r + 3 * o) % 10];
            return { title: i, slug: i.toLowerCase().replace(` `, `-`), family: e, k: t, v: r };
          }),
        ),
        l = V(
          `Prelude|Collection|Series|Section A|Section B|Section C|Colour|Profile|Studio|Grain|Detail|Key light|Spin|Start|Lens|Metal|Incline|Shade|Camera|Gloss|Backdrop|Dust|Cut|Polish|Mount|Beam|Tempo|Scale|Bearing|Snapshot|Opening|Midpoint|Finale|Triptych|Credit|Shot list|Motion lab|Next piece|Next collection|Directory`,
        );
      return (
        l.splice(3, 3, ...V(r)),
        {
          name: e,
          key: e.toLowerCase(),
          subject: t,
          intro: n,
          hints: V(i),
          r: o,
          groups: s,
          labels: l,
          works: c,
        }
      );
    }),
    sg = V(
      `Colour|Profile|Studio|Grain|Detail|Key light|Spin|Start|Lens|Metal|Incline|Shade|Camera|Gloss|Backdrop|Dust|Cut|Polish|Mount|Beam|Score`,
    ),
    cg = V(
      `ink|profile|studio|grain|detail|key|spin|start|lens|metal|incline|shade|camera|gloss|backdrop|dust|cut|polish|mount|beam|score`,
    ),
    H = (e, n) => Array.from({ length: e }, (e, r) => sg[n] + ` ` + t(r + 1)),
    lg = [
      f.map((e) => e.name),
      ...[20, 20, 20, 32, 54, 108, 18, 12].map((e, t) => H(e, t + 1)),
      V(`Brass|Silver|Gold|Copper|Steel|Pewter|Rose|Zinc|Bronze|Tin`),
      H(12, 10),
      H(10, 11),
      V(`Glide|Dive|Lift|Hover|Turn|Orbit|Crane|Track|Shift|Push|Drift|Flyby`),
      H(10, 13),
      H(12, 14),
      H(10, 15),
      H(12, 16),
      H(10, 17),
      V(`Hoop|Ripple|Crescent|Echo|Nested|Twin|Orbit|Ribbon|Loop|Halo|Lunar|Crown`),
      V(`Skylight|Fan|Blade|Spot|Wash|Arch|Slot|Cone|Flare|Window`),
      H(60, 20),
    ],
    {
      index: ug,
      read: dg,
      sample: e_,
      link: t_,
      edition: n_,
      address: r_,
      perWork: i_,
      pages: a_,
    } = g(
      og,
      lg,
      cg,
      [7, 13, 3, 11, 5, 17, 47, 7, 5, 3, 7, 9, 5, 7, 5, 3, 7, 9, 5, 7, 19],
      [5, 9, 4, 5, 16, 22, 6, 7, 1, 0, 1, 0, 4, 5, 1, 6, 2, 3, 4, 7, 13],
      `/vitrine/`,
    ),
    o_ = [20, 20, 10, 5, 12, 10, 12, 10].reduce((e, t) => e * t, 1);
  og.length * 240 * o_;
  var s_ = [og.map((e) => e.name), dh[1], ...lg.slice(0, 20), ...dh.slice(-4)],
    c_ = [
      ...eg,
      [`Red`, `Gold`, `Pink`, `Blue`, `Ice`, `Green`, `Teal`, `Violet`, `Rust`, `Mint`].flatMap(
        (e) => Array.from({ length: 12 }, (n, r) => e + ` ` + t(r + 1)),
      ),
    ],
    l_ = (e, t = s_) => tg(e, t);
  (h(s_), h(c_), h(s_.slice(-4)));
  function u_(e, t, n) {
    let r = BigInt(e),
      i = ng(String(r / 120n), t, n),
      a = Number(r % 120n),
      o = [
        `#e33425`,
        `#fce9ce`,
        `#6e2f71`,
        `#99b355`,
        `#f1c639`,
        `#168b65`,
        `#479bcf`,
        `#a55431`,
        `#dfaa32`,
        `#ff857e`,
      ][Math.floor(a / 12)],
      s = n ? 1 - t : t,
      c =
        `conic-gradient(from ` +
        (45 + (a % 12) * 15 + s * 120) +
        `deg at ` +
        (30 + (a % 12) * 4) +
        `% 50%,transparent 0deg,` +
        o +
        `80 32deg,transparent 58deg 180deg,` +
        o +
        `44 212deg,transparent 235deg)`;
    return { ...i, prism: c, veil: c + `, ` + i.veil };
  }
  var d_ = [D.map((e) => e.name), s_[1], ...k.slice(0, 22), ...s_.slice(-4)],
    e1 = [
      ...c_,
      [`Red`, `Gold`, `Pink`, `Blue`, `Ice`, `Green`, `Teal`, `Violet`, `Rust`, `Mint`].flatMap(
        (e) => Array.from({ length: 12 }, (n, r) => e + ` ` + t(r + 1)),
      ),
    ],
    t1 = (e, t = d_) => l_(e, t);
  h(d_);
  var n1 = h(e1),
    r1 = h(d_.slice(-4));
  function i1(e, t, n) {
    let r = t / ln,
      i = (BigInt(e * 24) + r / 10n) * (ln / 60n) + (t % ln) / 60n,
      a = ((r % 10n) * 60n + (t % 60n)) * 42n + BigInt(n);
    return String(i * r1 + ((a * 15401n + 23n) % r1));
  }
  function a1(e, t, n) {
    return String((((BigInt(e) * un + t) * 41n + BigInt(n)) * 3571n + 1053n) % n1);
  }
  function o1(e, t, n) {
    let r = BigInt(e),
      i = u_(String(r / 120n), t, n),
      a = Number(r % 120n),
      o = n ? 1 - t : t,
      s =
        `linear-gradient(` +
        (a * 3 + o * 26) +
        `deg,transparent 26%,#ffeade20 ` +
        (34 + o * 18) +
        `%,#fff6c8b8 ` +
        (39 + o * 18) +
        `%,transparent ` +
        (45 + o * 18) +
        `%)`;
    return { ...i, ray: s, veil: s + `, ` + i.veil };
  }
  var { PI: s1, sin: U, cos: c1, floor: l1, min: u1, max: d1, abs: e0, exp: t0 } = Math,
    W = (e) => {
      let t = U(e * 217.37 + 13.9) * 7917.66;
      return t - l1(t);
    },
    G = (e, t, n) => {
      let r = (e, t) => parseInt(e.slice(t, t + 2), 16);
      return (
        `#` +
        [1, 3, 5]
          .map((i) =>
            Math.round(r(e, i) * (1 - n) + r(t, i) * n)
              .toString(16)
              .padStart(2, `0`),
          )
          .join(``)
      );
    },
    n0 = [
      [`#223667`, `#fd8f79`, `#ffde90`, `#171932`],
      [`#125769`, `#40b2a4`, `#ffdb90`, `#062335`],
      [`#892741`, `#fa663b`, `#ffce8a`, `#391833`],
      [`#124645`, `#759783`, `#fadb9d`, `#031e25`],
      [`#211434`, `#ae3136`, `#fb7833`, `#150d22`],
      [`#040c28`, `#1c425b`, `#5acacb`, `#071535`],
    ];
  function r0(e, t) {
    let [
        n,
        r,
        i,
        a,
        o,
        s,
        c,
        l,
        u,
        d,
        ee,
        te,
        ne,
        re,
        ie,
        ae,
        p,
        oe,
        se,
        ce,
        le,
        m,
        ue,
        de,
        et,
        h,
        g,
        _,
      ] = t1(t.id),
      { width: tt, height: nt } = e.canvas,
      v = tt < 320,
      y = (1e3 * tt) / nt,
      b = u1(y, 1e3),
      rt = tt < nt,
      [it, at, ot, st] = n0[n],
      ct = f[i],
      lt = G(it, ct.base, 0.22 + o * 0.015),
      ut = G(at, ct.glow, 0.13 + o * 0.014),
      x = G(ot, ct.high, 0.12 + ae * 0.035),
      dt = G(st, ct.base, 0.16),
      S = 1 + t.seed * 13 + r * 43 + s * 7,
      C = t.time * (0.54 + g * 0.055) + d * 0.33 + t.chapter * 0.18,
      w = U(C * 0.15 + ie * 0.54) * (0.055 + 0.003 * u) + t.tilt * 0.18,
      en = (0.94 + ee * 0.012 + et * 0.006) * (t.zoom ?? 1),
      T = y * ((rt ? 0.54 : 0.7) + 0.125 * U(l * 0.115) + 0.04 * w + 0.009 * (ue - 6)),
      E = (rt ? 249 : 316) + 59 * c1(l * 0.29 + C * 0.12) + 32 * U(t.chapter * 0.6) + 4 * de,
      D = (0.081 + te * 0.008) * b,
      tn = (t, n, ...r) => {
        let i = e.createLinearGradient(0, t, 0, n);
        return (r.forEach((e, t) => i.addColorStop(t / (r.length - 1), e)), i);
      },
      O = (t, n, r, i) => {
        (e.beginPath(), e.arc(t, n, r, 0, 2 * s1), (e.fillStyle = i), e.fill());
      },
      k = (t, n, r = 0) => {
        (e.beginPath(), e.moveTo(t[0], t[1]));
        for (let n = 2; n < t.length; n += 2) e.lineTo(t[n], t[n + 1]);
        r ? ((e.lineWidth = r), (e.strokeStyle = n), e.stroke()) : ((e.fillStyle = n), e.fill());
      };
    (e.save(),
      e.scale(nt / 1e3, nt / 1e3),
      (e.fillStyle = tn(0, 600, lt, ut, x)),
      e.fillRect(0, 0, y, 1e3),
      e.translate(y * 0.5, 500),
      e.rotate((h - 7) * 0.003),
      e.scale(en, en),
      e.translate(-y * 0.5, -500));
    let nn = D * (2.6 + ce * 0.11 + _ * 0.055),
      rn = e.createRadialGradient(T, E, D * 0.6, T, E, nn);
    if (
      (rn.addColorStop(0, x + `e3`),
      rn.addColorStop(0.47, x + `41`),
      rn.addColorStop(1, x + `00`),
      O(T, E, nn, rn),
      n === 5 || n === 4)
    ) {
      for (let t = 0; t < (v ? 35 : 195); t++)
        ((e.globalAlpha = 0.52 + 0.37 * U(t + C)),
          O(W(t + S) * y, W(t * 33) * 480, W(t + 31) * 2.1, x));
      e.globalAlpha = 1;
    }
    if (n === 5) {
      e.globalCompositeOperation = `lighter`;
      let t = tn(-140, 370, `#6595ff00`, `#5effcf2a`, `#4fffffaf`);
      for (let n = -50; n < y + 50; n += v ? 12 : 3) {
        let r =
          180 +
          84 * U(n * 0.009 + 1.5 * U(n * 0.014 + C * 0.39) + C * 0.2) +
          60 * c1(n * 0.005 + C * 0.3);
        ((e.globalAlpha = 0.35 + W(n) * 0.45), k([n, r, n + 96, -250, n + 105, -250, n + 5, r], t));
      }
      ((e.globalAlpha = 1), (e.globalCompositeOperation = `source-over`));
    }
    (O(T, E, D, tn(E - D, E + D, `#fffeeb`, x)),
      n === 5 && O(T + D * 0.31, E - D * 0.19, D * 0.93, lt),
      (e.strokeStyle = `#fffae590`),
      (e.lineWidth = 1.4));
    let an = de * 0.41 + C * 0.092;
    (e.beginPath(), e.arc(T, E, D * (1.2 + de * 0.047), an, an + s1 * 1.49), e.stroke());
    for (let e = 0; e <= ue; e++) {
      let t = -2.7 + e * 0.12 + U(C * 0.08) * 0.3;
      O(T + D * 1.85 * c1(t), E + D * 1.85 * U(t), e === ue ? 4.8 : 1.9, `#fff8dd`);
    }
    for (let e = 0; e < p + 7; e++) {
      let t =
          ((W(e + S) * y * 1.6 + p * 15 + C * (1 + u * 0.058) * (1 + (e % 4))) % (y * 1.6)) -
          y * 0.3,
        n = 110 + W(81 + e) * 320 + m * 2,
        r = b * (0.04 + W(513 + e) * 0.19);
      k(
        [t - r, n, t - r * 0.13, n - 3 - (e % 7), t + r, n, t - r * 0.21, n + 3],
        e % 3 ? `#fff2cc42` : lt + `47`,
      );
    }
    for (let t = 0; t <= le + 2; t++) {
      let i = T + b * (0.22 * U(C * 0.17 + le * 0.13) + 0.033 * t - 0.19),
        a = E - D * 1.35 + b * (0.053 * c1(C * 0.39 + t * 0.41) + 0.05 * W(r + t)),
        o = b * (0.006 + 0.006 * W(S + t)),
        s = o * U(C * 4.8 + t) * 0.59;
      (e.beginPath(),
        e.moveTo(i - o, a - s),
        e.quadraticCurveTo(i - o * 0.3, a - s - 2, i, a + 3),
        e.quadraticCurveTo(i + o * 0.3, a - s - 2, i + o, a - s),
        (e.strokeStyle = n === 5 ? x : dt),
        (e.lineWidth = b * 0.002),
        e.stroke());
    }
    let on = n === 1 || n === 5,
      sn = on ? 4 : 7,
      cn = rt ? 445 : 508,
      ln = 1 + c * 0.022,
      un = d1(v ? 13 : 4, y / (v ? 100 : 420));
    for (let e = 0; e < sn; e++) {
      let t = (e + 1) / sn,
        r = S * 0.91 + e * 13 + w * 2.7 * t,
        i = (e) => e / b + w * t * 0.84,
        o = (t) => {
          let o = i(t),
            c =
              cn -
              67 +
              a * 0.81 +
              s * 0.48 +
              e * (on ? 33 : 71) +
              re * 5 +
              U(o * (2 + ne * 0.055) + r) * 58,
            l = U(o * 6.4 + r) + 0.32 * U(o * 14 + r) + 0.15 * c1(o * 31 - r) + 0.045 * U(o * 130);
          return n === 2
            ? c + U(o * 3.7 + r * 1.6) * 76 * ln + se * 0.7 + e0(U(o * 1.52 - r)) * 59
            : n === 4 && e === 2
              ? 589 - u1(252, d1(0, 354 - e0(t - T - w * 62) * 0.72)) + l * 9
              : ((c += l * (on ? 23 : 34) * ln),
                (n === 0 || n === 5) &&
                  (c -= d1(0, 1 - e0(o - ((a * 0.097 + e * 0.71) % 2)) * (1.8 + se * 0.13)) * 116),
                n === 1 && (c += 65 * c1(o * 5 + r)),
                c + (W(l1(t / un) + S + e) - 0.5) * (s + se + 2) * 0.42);
        },
        c = [],
        l = G(G(x, ut, 0.46), dt, u1(1, t * (0.88 + re * 0.011))),
        u = -y * 0.56,
        d = y * 1.56;
      for (let t = u; t <= d + un; t += un) c.push(t, o(t) + U(a * 0.22 + e) * 20);
      if (n === 3 || (e === 6 && n === 0)) {
        let n = v ? 52 : 176;
        for (let r = 0; r < n; r++) {
          let i = y * (((r + W(r) * 0.7) / n) * 1.5 - 0.25 + w * t * 0.18),
            s = o(i) + U(a * 0.22 + e) * 20 + 14,
            c = (31 + W(S + r) * 94) * (t + 0.18),
            u = c * 0.2;
          k(
            [
              i - u,
              s,
              i - u * 0.41,
              s - c * 0.38,
              i - u * 0.8,
              s - c * 0.3,
              i - u * 0.3,
              s - c * 0.7,
              i - u * 0.48,
              s - c * 0.61,
              i + 2 * U(C + r),
              s - c,
              i + u * 0.73,
              s - c * 0.41,
              i + u * 0.46,
              s - c * 0.47,
              i + u,
              s,
            ],
            l,
          );
        }
      }
      if (
        (k([...c, d + un, 1600, u, 1600], tn(380 + e * 65, 650 + e * 68, l, G(l, x, 0.2))),
        n === 0 || n === 2 || n === 5)
      ) {
        let t = n === 2 ? 5 : 2;
        if ((k(c, x + `60`, t), n === 0))
          for (let t = 2; t < c.length - 18; t += 2) {
            if (W(t + e) < 0.66 || c[t + 1] > c[t - 1] || c[t + 1] > c[t + 3]) continue;
            let n = c[t],
              r = c[t + 1];
            k([n, r, n + 21, r + 42, n + 14, r + 35, n + 17, r + 74, n - 13, r + 21], x + `2d`);
          }
      }
      if (n === 4 && e === 2)
        for (let e = -1; e <= 1; e++) {
          let t = [];
          for (let n = 0; n < 22; n++)
            t.push(T + w * 62 + e * n * 11 + U(n * 2.4) * 9, 342 + n * 13);
          (k(t, `#ff5624`, 6), k(t, `#ffc47b`, 2));
        }
    }
    if (on) {
      ((e.fillStyle = tn(610, 1130, G(ut, lt, 0.46), dt)), e.fillRect(-y, 610, 3 * y, 1e3));
      for (let t = 0; t < (v ? 110 : 760); t++) {
        let n = W(t * 3.1),
          r = 610 + n * n * 510,
          i =
            (t % 3 == 0 ? T + (W(t) * 2 - 1) * (38 + 205 * n) : W(t + S) * y * 1.6 - y * 0.3) +
            U(C * 1.8 + t) * 18,
          a = 2 + W(t + 23) * (6 + 52 * n);
        ((e.fillStyle = t % 3 == 0 ? x + `b0` : t % 2 ? lt + `88` : `#fffeef4a`),
          e.fillRect(i, r, a, 1 + 3 * n));
      }
    }
    for (let e = 0; e < 12 + oe * 6 + m * 3; e++) {
      let t = W(e + 300) * y + U(C * 0.62 + e) * 24,
        r =
          n === 4
            ? 397 - ((C * 31 + W(e + S) * 395) % 426)
            : (W(e + S) * 1100 + C * (5 + m * 2)) % 1100;
      O(
        n === 4 ? T + (t / y - 0.5) * 285 : t,
        r,
        0.8 + W(e) * 2.6,
        n === 4 ? `#ffbc55` : `#fff6db9a`,
      );
    }
    e.restore();
  }
  function i0(e, t, n, r) {
    let i = D[e],
      a = i.works[t];
    return r < 3
      ? [i.name, a.title, a.family][r]
      : r >= 6 && r < 28
        ? k[r - 6][n[r - 6]]
        : i.labels[r];
  }
  var a0 = document.title.split(` / `).at(-1),
    o0 = a0.startsWith(`T`)
      ? cr(+a0.slice(1))
      : a0.startsWith(`F`)
        ? ir(+a0.slice(1))
        : rr(+a0.slice(1)),
    K = sn(o0.r, o0.id),
    s0 = matchMedia(`(prefers-reduced-motion:reduce)`),
    q = Array.from(document.querySelectorAll(`section`)),
    c0 = q.length === 1,
    l0 = document.createElement(`style`);
  ((l0.textContent = `*{box-sizing:border-box}body{margin:0;background:#eee9de;color:#fffae9;text-shadow:0 1px 9px #05121a;font:16px/1.45 system-ui}canvas,section{position:fixed;inset:0;width:100%;height:100%;overflow:hidden}section{padding-left:5vw;display:flex;flex-direction:column;justify-content:center;align-items:flex-start}h2{font:italic 400 min(11vw,17vh)/1 Georgia,serif;letter-spacing:-.06em;margin:.17em 0}p{max-width:min(35vw,38ch);margin:0;font-size:clamp(15px,1.4vw,22px)}small,button,select{font:14px monospace}nav{position:fixed;inset:3vh 4vw auto;display:flex;gap:.65em;align-items:center;justify-content:space-between}button,select{border:1px solid #19162060;color:inherit;background:#fffc;padding:10px;cursor:pointer;border-radius:1.5em}select{max-width:45vw}button{min-width:42px}nav button:last-child{margin-left:auto}section[hidden]{display:none}@media(max-aspect-ratio:1/1){section{padding:53vh 5vw 0}h2{font-size:min(14vw,10vh)}p{max-width:88vw;font-size:15px}nav{gap:3px}select,button{font-size:12px;padding:8px}}`),
    (l0.textContent += `section{background:linear-gradient(90deg,#081a2bdd,transparent 76%)}nav{background:#091c2a80;padding:.4rem;border-radius:2rem}button,select{color:#162634}@media(max-aspect-ratio:1/1){section{background:linear-gradient(0deg,#081a2bf5,transparent 83%)}}`),
    document.head.append(l0));
  var J = document.createElement(`canvas`);
  document.body.prepend(J);
  var u0 = J.getContext(`2d`),
    d0 = (e) => Number(q[e].id.slice(1)) - 1,
    ev = document.createElement(`nav`),
    Y = document.createElement(`select`);
  Y.setAttribute(`aria-label`, `Chapter`);
  var tv = q.map((e, n) => {
      let r = d0(n),
        i = i0(K.r, K.d, K.a, r);
      e.hidden = !0;
      let a = e.querySelector(`h2`);
      ((a.textContent = i), (a.style.fontSize = `min(` + 71 / Math.max(4, i.length) + `vw,17vh)`));
      let o = t(r + 1) + ` / ` + K.room.labels[r],
        s = document.createElement(`small`);
      return (
        (s.textContent = K.work.title + `   ·   ` + o),
        e.prepend(s),
        Y.add(new Option(o, String(n))),
        i1(K.r, K.id, r)
      );
    }),
    X = c0
      ? 0
      : Math.max(
          0,
          q.findIndex((e) => `#` + e.id === location.hash),
        ),
    nv = performance.now(),
    rv = 0.46,
    iv = 0,
    av = !1,
    ov = -2e3,
    Z = X;
  function sv() {
    let e = Math.min(1.4, devicePixelRatio, 1600 / Math.max(innerWidth, innerHeight));
    ((J.width = Math.round(innerWidth * e)),
      (J.height = Math.round(innerHeight * e)),
      q.forEach((e) => {
        let t = e.querySelector(`h2`);
        t.style.fontSize =
          `min(` +
          (innerHeight > innerWidth ? 135 : 71) / Math.max(4, t.textContent.length) +
          `vw,` +
          (innerHeight > innerWidth ? 10 : 17) +
          `vh)`;
      }));
  }
  (sv(), addEventListener(`resize`, sv));
  function Q(e) {
    c0 ||
      e < 0 ||
      e >= q.length ||
      e === X ||
      ((q[Z].hidden = !0),
      (Z = X),
      (X = e),
      (ov = performance.now()),
      (Y.value = String(e)),
      (location.hash = q[e].id));
  }
  if (!c0) {
    document.body.append(ev);
    let e = (e, t) => {
      let n = document.createElement(`button`);
      return ((n.textContent = e), (n.onclick = t), ev.append(n), n);
    };
    (e(`←`, () => Q(X - 1)),
      ev.append(Y),
      (Y.value = String(X)),
      (Y.onchange = () => Q(+Y.value)),
      e(`→`, () => Q(X + 1)));
    let t = e(`Pause`, () => {
        ((av = !av), (t.textContent = av ? `Play` : `Pause`));
      }),
      n = 0,
      r = 0,
      i = 0;
    (addEventListener(
      `wheel`,
      (e) => {
        if (e.ctrlKey || e.target === Y || performance.now() - ov < 670) return;
        let t = performance.now();
        (t - r > 180 && (n = 0),
          (r = t),
          (n += e.deltaY * (e.deltaMode === 1 ? 18 : 1)),
          Math.abs(n) > 36 && (Q(X + Math.sign(n)), (n = 0)));
      },
      { passive: !0 },
    ),
      addEventListener(`keydown`, (e) => {
        if (e.target === Y) return;
        let t = [`ArrowDown`, `PageDown`, `ArrowRight`].includes(e.key)
          ? 1
          : [`ArrowUp`, `ArrowLeft`, `PageUp`].includes(e.key)
            ? -1
            : 0;
        t && Q(X + t);
      }),
      addEventListener(
        `touchstart`,
        (e) => {
          i = e.touches[0].clientY;
        },
        { passive: !0 },
      ),
      addEventListener(`touchend`, (e) => {
        let t = i - e.changedTouches[0].clientY;
        Math.abs(t) > 35 && Q(X + Math.sign(t));
      }),
      addEventListener(`hashchange`, () => {
        let e = q.findIndex((e) => `#` + e.id === location.hash);
        e >= 0 && Q(e);
      }));
  }
  addEventListener(`pointermove`, (e) => {
    !s0.matches && !av && (iv = (e.clientX / innerWidth - 0.5) * 0.65);
  });
  var $ = document.createElement(`canvas`);
  c0 || J.after($);
  function cv(e) {
    (!av && !s0.matches && (rv += Math.min(50, e - nv) * 49e-5), (nv = e));
    let t = s0.matches ? 1 : Math.min(1, (e - ov) / 1750),
      n = t * t * (3 - 2 * t),
      r = (e, t) => r0(e, { id: tv[t], time: rv, tilt: iv, seed: K.work.v, chapter: d0(t) });
    r(u0, X);
    let i = q[X];
    ((i.hidden = !1),
      (i.style.opacity = String(n)),
      (i.style.transform = `translateY(` + (1 - n) * 7 + `vh)`),
      n < 1
        ? (($.width !== J.width || $.height !== J.height) &&
            (($.width = J.width), ($.height = J.height)),
          r($.getContext(`2d`), Z),
          ($.hidden = !1),
          ($.style.clipPath = o1(a1(K.r, K.id, Math.min(X, Z)), n, !1).mask),
          (q[Z].style.opacity = String(1 - n)),
          (q[Z].style.transform = `translateY(` + -n * 7 + `vh)`))
        : (($.hidden = !0), Z !== X && (q[Z].hidden = !0)),
      (document.body.dataset.chapter = String(d0(X) + 1)),
      requestAnimationFrame(cv));
  }
  requestAnimationFrame(cv);
})();
