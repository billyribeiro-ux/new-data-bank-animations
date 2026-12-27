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
    f = r.map((t, n) => {
      let r = e(
        `Overture|Brief|Studio|Finish|Family|Detail|Pitch|Adjustment|Surface|Key light|Atmosphere|Alignment|Direction|Lens|Exposure|Tempo|Swatches|Capture|Caption|Credit|Proof|Poster|Project file|Reflection|Motion path|Companion|Next studio|Index`,
      );
      ((r[5] = c[n]), (r[7] = s[n]), (r[8] = l[n]));
      let f = Array.from({ length: 24 }, (e, t) => a[n][Math.floor(t / 4)] + ` ` + ((t % 4) + 1)),
        p = f.flatMap((e, t) =>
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
      return { name: t, key: t.toLowerCase(), subject: i[n], groups: f, labels: r, works: p, r: n };
    }),
    p = e(
      `Carmine e43753 440f2a ffe4bb|Apricot ff8b40 76202d fff1bb|Butter ffd44b 8d3e00 ffffea|Mulberry af3871 320d33 ffdcde|Indigo 6465cc 13134d e1ebff|Shell f69caa 722443 fff7e6|Orchid d071d3 491059 ffdfeb|Celadon 95d9b5 114544 f7ffba|Ember f0461f 66102a fff0ac|Chalk f3e9d8 786657 ffffff|Wisteria b392fb 421c74 fcf6ff|Lemon ebd250 786105 fffcc8|Peony ef598c 7a163e ffe7c2|Glacier 84bcdb 133c68 f4ffff|Russet ce633a 462321 ffe2ca|Honey e6a535 70212e ffffe4|Tea b4b963 2d422c f8ffc2|Claret b62533 36071d ffcdbc|Blush f4b9ad 862538 fffff2|Iris 7564ed 231543 fbe7ff`,
    ).map((e) => {
      let [t, n, r, i] = e.split(` `);
      return { name: t, glow: `#` + n, base: `#` + r, high: `#` + i };
    }),
    ee = e(
      `Hangar|Oasis|Slate|Ember|Mist|Dawn|Loft|Noir|Isle|Rose|Night|Fjord|Salt|Lake|Jade|Ash|Bay|Dust|Arch|Sand`,
    ),
    m = e(`North|Warm|Rim|Split|Top|Soft`).flatMap((e) => n(9, e)),
    te = e(`Glide|Pulse|Rock|Crane|Drop|Arc|Sweep|Echo|Tilt`).flatMap((e) => n(12, e)),
    ne = e(`Window|Exhibit|Edition|Cover|Launch|Poster`).flatMap((n, r) =>
      e(
        `Invite a closer look|Trace the silhouette|Lead with texture|Study negative space|Make a quiet entrance|Catch a reflection|Work in half light|Show the construction|Follow one edge|Find a balance`,
      ).map((e, i) => ({
        name: n + ` ` + t(i + 1),
        media: n,
        cue: e,
        run: [3, 8, 24, 40, 100, 250][r] + i,
      })),
    ),
    re = [
      p.map((e) => e.name),
      Array.from({ length: 20 }, (e, t) => t * 4 - 38 + `°`),
      ee,
      n(20, `Dust`),
      n(32, `Grade`),
      m,
      te,
      n(18, `Phase`),
      ne.map((e) => e.name),
    ];
  re.reduce((e, t) => e * t.length, 1) * 240;
  var h = (e) => e.split(`|`),
    ie = [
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
    g = h(
      `Vela|Sol|Cir|Alt|Ven|Oro|Lys|Altair|Ari|Tal|Nor|Els|And|Mar|Erid|Hal|Sel|Ciel|Pyr|Dun|Sil|Casp|Io|Val`,
    ),
    ae = h(`is|on|a|os|en|um|ia|as|ea|o`),
    oe = ie.map(([e, t, n, r, i], a) => {
      let o = h(n).flatMap((e) => [`I`, `II`, `III`, `IV`].map((t) => e + ` ` + t)),
        s = h(
          `Prologue|Dispatch|Bearing|Detail|Profile|Height|Texture|Sky|Colour|Sun angle|Weather|Depth|Camera|Flight|Phase|Focal length|Bank|Velocity|Atmosphere|Panorama|Field notes|Observer|Hide type|Still frame|Print|Shot list|Director|Next location|Next journey|Credits`,
        );
      [s[3], s[5], s[6]] = h(r);
      let c = o.flatMap((e, t) =>
        ae.map((n, r) => {
          let i = g[(t + a * 5) % 24] + ae[(r + 3 * a) % 10];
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
    _ = (e, n) => Array.from({ length: e }, (e, r) => n + ` ` + t(r + 1)),
    se = h(`Dolly|Boom|Orbit|Sway|Track|Dive|Ascend|Bank|Glide|Pendulum|Spiral|Hover`),
    ce = h(`Fireflies|Rain|Snow|Ash|Comets|Sunbeams|Bokeh|Wind|Aurora|Dust`);
  (h(`Colour|Pitch|Sky|Haze|Detail|Sun|Flight|Phase|Camera|Weather|Dispatch`),
    h(`ink|pitch|sky|haze|detail|sun|flight|phase|rig|weather|story`));
  var le = [
      p.map((e) => e.name),
      _(20, `Angle`),
      _(20, `Hour`),
      _(20, `Mist`),
      _(32, `Density`),
      _(54, `Arc`),
      _(108, `Path`),
      _(18, `Offset`),
      se,
      ce,
      h(`Arrival|Crossing|Distance|Return|Signal|Memory`).flatMap((e) => _(10, e)),
    ],
    v = (e) => e.reduce((e, t) => e * BigInt(t.length), 1n);
  240n * v(le);
  function y(e, t, n, r, i, a) {
    if ([n, r, i].some((e) => e.length !== t.length)) throw Error(`Missing control`);
    let o = v(t),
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
  var b = (e) => e.split(`|`),
    ue = [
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
    x = b(
      `East|West|North|South|Field|Open|Outer|Inner|Night|Dawn|Moon|Day|Wild|Deep|City|New|Old|High|Low|Half|Red|Blue|Sun|Star`,
    ),
    de = b(`Park|Hill|House|Line|Side|Way|Gate|Bay|Point|Town`),
    S = ue.map(([e, t, n, r, i, a, o, s], c) => {
      let l = b(n).flatMap((e) => [`I`, `II`, `III`, `IV`].map((t) => e + ` ` + t)),
        u = b(
          `Opening|Manifesto|Host city|Venue|Dates|Programme|Morning|Noon|Night|Guest list|Spotlight|Behind the scenes|Session choice|Schedule|Party size|Pass type|Estimate|Name|Colourway|Type treatment|Print settings|Pace|Frame|Poster|Pass|Save plan|Section links|Motion lab|Next stop|Next event|Directory|Credits`,
        ),
        d = b(r),
        f = b(a);
      u.splice(6, 3, ...d);
      let p = l.flatMap((e, t) =>
        de.map((n, r) => {
          let i = x[(t + c * 7) % 24] + ` ` + de[(r + c * 3) % 10];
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
        works: p,
        intro: i,
        sessions: d,
        guests: f,
        venue: o,
        feature: s,
      };
    }),
    C = (e, n) => Array.from({ length: e }, (e, r) => n + ` ` + t(r + 1)),
    et = b(`Grotesk|Condensed|Serif|Italic|Block|Mono|Display|Narrow|Bold|Book`),
    tt = b(`Band|Steps|Lens|Flag|Fan|Wheel|Stairs|Track|Vane|Rings|Marker|Wave`);
  b(`Ink|Slant|Paper|Noise|Lines|Light|Drive|Start|Camera|Face|Pattern|Lettering|Date`);
  var nt = b(`ink|slant|paper|noise|lines|light|drive|start|camera|face|pattern|letters|date`),
    w = [
      p.map((e) => e.name),
      C(20, `Slant`),
      C(20, `Paper`),
      C(20, `Dust`),
      C(32, `Rows`),
      C(54, `Light`),
      C(108, `Drive`),
      C(18, `Origin`),
      C(12, `View`),
      et,
      tt,
      b(`Roll|Step|Tilt|Wave|Arch|Pulse|Bounce|Slide|Cascade|Orbit`),
      Array.from(
        { length: 60 },
        (e, n) => t(1 + (n % 20)) + ` ` + [`May`, `June`, `July`][Math.floor(n / 20)] + ` 2027`,
      ),
    ],
    {
      index: rt,
      read: it,
      sample: at,
      link: ot,
      edition: st,
      address: ct,
      perWork: lt,
      pages: ut,
    } = y(
      S,
      w,
      nt,
      [7, 13, 3, 11, 5, 17, 47, 7, 5, 3, 7, 9, 19],
      [4, 9, 4, 5, 16, 22, 6, 7, 1, 0, 1, 0, 13],
      `/playbill/`,
    ),
    T = (e) => e.split(`|`),
    dt = [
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
    en = T(
      `Opal|Jade|Sand|Blue|Pink|Pure|Wild|Moon|Pearl|Rose|Dark|Gold|Snow|Grey|Amber|Sea|Silk|Dawn|Soft|Pale|Plum|Sun|Ice|Mauve`,
    ),
    E = T(`Mist|Glow|Spire|Light|Arc|Tide|Bloom|Drop|Facet|Veil`),
    D = dt.map(([e, t, n, r, i, a], o) => {
      let s = T(a).flatMap((e) => [`I`, `II`, `III`, `IV`].map((t) => e + ` ` + t)),
        c = s.flatMap((e, t) =>
          E.map((n, r) => {
            let i = en[(t + o * 5) % 24] + ` ` + E[(r + 3 * o) % 10];
            return { title: i, slug: i.toLowerCase().replace(` `, `-`), family: e, k: t, v: r };
          }),
        ),
        l = T(
          `Prelude|Collection|Series|Section A|Section B|Section C|Colour|Profile|Studio|Grain|Detail|Key light|Spin|Start|Lens|Metal|Incline|Shade|Camera|Gloss|Backdrop|Dust|Cut|Polish|Mount|Beam|Tempo|Scale|Bearing|Snapshot|Opening|Midpoint|Finale|Triptych|Credit|Shot list|Motion lab|Next piece|Next collection|Directory`,
        );
      return (
        l.splice(3, 3, ...T(r)),
        {
          name: e,
          key: e.toLowerCase(),
          subject: t,
          intro: n,
          hints: T(i),
          r: o,
          groups: s,
          labels: l,
          works: c,
        }
      );
    }),
    tn = T(
      `Colour|Profile|Studio|Grain|Detail|Key light|Spin|Start|Lens|Metal|Incline|Shade|Camera|Gloss|Backdrop|Dust|Cut|Polish|Mount|Beam|Score`,
    ),
    nn = T(
      `ink|profile|studio|grain|detail|key|spin|start|lens|metal|incline|shade|camera|gloss|backdrop|dust|cut|polish|mount|beam|score`,
    ),
    O = (e, n) => Array.from({ length: e }, (e, r) => tn[n] + ` ` + t(r + 1)),
    k = [
      p.map((e) => e.name),
      ...[20, 20, 20, 32, 54, 108, 18, 12].map((e, t) => O(e, t + 1)),
      T(`Brass|Silver|Gold|Copper|Steel|Pewter|Rose|Zinc|Bronze|Tin`),
      O(12, 10),
      O(10, 11),
      T(`Glide|Dive|Lift|Hover|Turn|Orbit|Crane|Track|Shift|Push|Drift|Flyby`),
      O(10, 13),
      O(12, 14),
      O(10, 15),
      O(12, 16),
      O(10, 17),
      T(`Hoop|Ripple|Crescent|Echo|Nested|Twin|Orbit|Ribbon|Loop|Halo|Lunar|Crown`),
      T(`Skylight|Fan|Blade|Spot|Wash|Arch|Slot|Cone|Flare|Window`),
      O(60, 20),
    ],
    {
      index: rn,
      read: an,
      sample: A,
      link: on,
      edition: sn,
      address: cn,
      perWork: j,
      pages: ln,
    } = y(
      D,
      k,
      nn,
      [7, 13, 3, 11, 5, 17, 47, 7, 5, 3, 7, 9, 5, 7, 5, 3, 7, 9, 5, 7, 19],
      [5, 9, 4, 5, 16, 22, 6, 7, 1, 0, 1, 0, 4, 5, 1, 6, 2, 3, 4, 7, 13],
      `/vitrine/`,
    ),
    un = [0, 1, 9, 15, 16, 17, 18, 19],
    dn = [20, 20, 10, 5, 12, 10, 12, 10],
    er = dn.reduce((e, t) => e * t, 1);
  D.length * 240 * er;
  function tr(e, t, n, r) {
    if (!Number.isSafeInteger(e) || e < 1 || e > 1440 * t) throw RangeError(`Unknown piece`);
    let i = e - 1,
      a = Math.floor(i / t),
      o = Math.floor(a / 240),
      s = a % 240,
      c = cn(A(o, s));
    for (let e = n.length - 1; e >= 0; e--) ((c[n[e]] = i % r[e]), (i = Math.floor(i / r[e])));
    return { r: o, d: s, id: rn(s, c) };
  }
  var nr = (e) => tr(e, er, un, dn),
    rr = 16200,
    ir = (e) => tr(e, rr, [0, 1, 9, 16], [20, 15, 9, 6]),
    ar = [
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
    or = ar.map((e) => e.split(`|`)[0]),
    sr = ar.flatMap((e, t) => {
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
    cr =
      `Waterline|Outer Loop|Twin Arch|Valley Run|Crescent|High Road|Diagonal|Hairpin|Overland|Zigzag|Summit|Exchange|Low Road|Causeway|Across Town|Quarter Turn|Railway Cut|East Link|Relief Line|Long Curve`.split(
        `|`,
      ),
    lr =
      `Arrow|Comet|Twin deck|Railbus|Sleeper|Pullman|Freight|Vista|Shuttle|Tram|Bullet|Liner|Express|Metro|Century|Parcel|Day coach|Observation|Local|Rapid`.split(
        `|`,
      ),
    ur = [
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
    dr =
      `Photographer|Frame a reflection without its source.|contact sheet,Architect|Sketch the gap between two buildings.|elevation,Birdwatcher|Look for a perch above the wires.|sighting,Cartographer|Find the sharpest change of direction.|map,Reporter|Write the first headline you see.|dispatch,Painter|Match three colours in the shadow.|palette,Historian|Record the oldest surface still in use.|archive,Typographer|Find a sign painted by hand.|letter study,Walker|Trace the narrowest path to the station.|walk,Gardener|Look for a plant growing through stone.|plant study,Engineer|Count the spans before the crossing.|span count,Collector|Choose a small detail to remember.|keepsake,Poet|Write one line for a departing stranger.|verse,Animator|Spot an action that repeats at each stop.|loop,Editor|Find a pair of views that belong together.|spread,Naturalist|Locate a trace left by an animal.|field note,Illustrator|Draw a silhouette in a single line.|drawing,Designer|Match the station colours to the carriage.|swatch,Commuter|Time the walk between two platforms.|transfer,Visitor|Mark the first landmark you recognise.|postcard,Astronomer|Find a dark patch of sky between lights.|sky chart,Botanist|Compare the trees on either side of the line.|specimen,Courier|Find the most direct route to the exit.|delivery,Writer|Give a name to someone on the platform.|character,Surveyor|Measure the horizon against the window frame.|section,Conductor|Check the departure board against your watch.|log,Sculptor|Notice the weight of a single support.|form study,Filmmaker|Plan a tracking shot through the crowd.|storyboard,Teacher|Pick a detail for a class to explore.|lesson,Printer|Separate the view into light and dark.|proof,Geologist|Trace the strata in a stone wall.|rock study,Curator|Choose a pair of objects for a display.|exhibit,Dancer|Count the steps between shadows.|movement,Planner|Find the busiest crossing near the station.|survey,Tailor|Pick out a repeating pattern in the scene.|pattern,Traveller|Choose the view you would return for.|memory`
        .split(`,`)
        .map((e) => {
          let [t, n, r] = e.split(`|`);
          return { name: t, cue: n, output: r };
        });
  `Departure|Line map|Rolling stock|Timetable|Window seat|First stop|Second stop|Third stop|Terminus|Assignment|Postcard|Transfer|Passengers|Journal|Itinerary|Boarding pass|Travel print|Arrivals`.split(
    `|`,
  );
  var ei = cr.length * lr.length * ur.length * dr.length;
  sr.length * ei;
  var M = (e) => e.split(`|`),
    ti = [
      or,
      cr,
      lr,
      ur.map((e) => e.name),
      M(
        `Tracking|Flyover|Rise|Pan|Dive|Close up|Dolly|Chase|Tilt|Descent|Bank|Sidecar|Swing|Drone|Crane|Glide`,
      ),
      M(`Clear|Rain|Snow|Fireflies|Wind|Meteor|Drizzle|Birds|Ash|Mist|Storm|Petals`),
      M(
        `Slow|Local|Frequent|Express|Rush|Overnight|Stopover|Passing|Convoy|Return|Limited|Through`,
      ),
      M(`Steady|Breath|Drift|Surge|Double|Skip|Rail joints|Sync|Swell|Bounce|Pulse|Coast`),
    ],
    ni = (e) => M(e).flatMap((e) => [`west`, `north`, `east`, `south`].map((t) => e + ` ` + t)),
    ri = ni(`Track|Lift|Lean|Turn|Rush`),
    ii = [
      ni(`Hills|Spokes|Turnstile|Bays|Steps|Lightning`),
      ri,
      ri,
      ni(`Float|Spin|Compress|Bounce`),
      M(`Ease|Accelerate|Brake|Sine|Linear`).flatMap((e) =>
        M(`First|Last|Middle|Ends|Odd|Thirds`).map((t) => e + ` ` + t),
      ),
    ],
    ai = (e) => e.reduce((e, t) => e * t.length, 1);
  (ai(ti), ai(ii));
  function oi(e, t = ti) {
    let n = [];
    for (let r = t.length - 1; r >= 0; r--)
      ((n[r] = e % t[r].length), (e = Math.floor(e / t[r].length)));
    return n;
  }
  var si = (e) => Math.min(1, Math.max(0, e)),
    N = (e) => +e.toFixed(5);
  function ci(e, t) {
    let n = e % 4,
      r = Math.floor(e / 4);
    function i(e, t) {
      return (
        n >= 2 && (e = 1 - e), (n % 2 ? [t, e] : [e, t]).map((e) => N(e * 100) + `%`).join(` `)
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
  function li(e) {
    return [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
    ][e % 4];
  }
  function ui(e, t) {
    let [n, r] = li(e),
      i = Math.floor(e / 4),
      a = [35, 7, 16, 21, 27][i] * t;
    return (
      `translate(` +
      N(n * a) +
      `%,` +
      N(r * a) +
      `%) skew(` +
      N(n * [0, 3, 19, 0, 27][i] * t) +
      `deg,` +
      N(r * [0, 3, 19, 0, 27][i] * t) +
      `deg) rotate(` +
      N([0, 5, 0, 34, -8][i] * t) +
      `deg) scale(` +
      N(1 + [0.34, 1.2, 0.55, 0.68, 0.9][i] * t) +
      `)`
    );
  }
  function di(e, t, n) {
    let [r, i, a, o, s] = oi(e, ii),
      c = [t * t * (3 - 2 * t), t * t, 1 - (1 - t) ** 2, (1 - Math.cos(Math.PI * t)) * 0.5, t][
        Math.floor(s / 6)
      ],
      l = n ? 1 - c : c;
    return {
      mask: n ? ci(r, c) : `none`,
      art: ui(n ? a : i, l),
      alpha: 1 - si(l * 1.4),
      offset: n ? l : -l,
      letters: o,
      order: s % 6,
    };
  }
  var P = (e) => e.split(`|`);
  P(
    `Frontispiece|Commission|Composition|Mark library|Flow study|Ink set|Stock|Dimensions|Proof size|Registration|Separation|Rhythm|Exposure|Caption|Imprint|Press run|Press sheet|Poster|Recipe|Colophon`,
  );
  var ea = P(
      `Sunburst|Ripples|Stack|Cascade|Oscillator|Rosette|Circuit|Staircase|Disco|Arches|Whirlpool|Bubbles|Kites|Orrery|Bars|Weaving|Prisms|Phyllotaxis|City|Spectrum|Contours|Pendulum|Frames|Lighthouse`,
    ),
    ta = `Corona Solstice Halo Aureole Glint Zenith Sol Dawn Helios Flare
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
        family: ea[Math.floor(t / 10)],
      })),
    na = P(
      `Disc|Brick|Lozenge|Half moon|Blade|Triangle|Ring|Pear|Cross|Capsule|Chevron|Wedge|Gate|Drop|Bow|Hexagon|Star|Crescent|Bloom|Key`,
    ),
    ra = P(
      `Sine|Double wave|Wind|Vibration|Pinch|Lens|Strobe lines|Gravity|Stretch|Twirl|Fountain|Fold|Breeze|Shear|Sheaf|Flicker|Ripple|Spring|Coil|Twist`,
    ),
    ia = P(
      `Vermilion f6edda 121310 ff4724 164ce0|Cobalt 1634cf fffadf 85d4ff f99316|Graphite 1e201c f3edd8 e7ff44 f7522d|Tulip f4a2cb 301448 e92c15 ffec87|Dune e7d5b1 241e1c cb3816 365241|Lake 012c35 a8f8ba 16bdbe ffcc92|Mango ffad28 211024 f54515 704bcb|Violet 2b1553 e5caff ff7933 c6fb85|Dusk ef583a 201f23 ffc7dc fdf0be|Pear d4ed51 18290e 008358 f97831|Porcelain fef9ec 2923a6 634fff 91d6ff|Marine 0c263f f5dcc9 fe4e21 56c2ff|Peony f6dedb 3c1333 e42464 6921bf|Bark 41151d ffe3c2 ff6444 95d898|Ochre f8d14f 241812 0052a2 f85f7a|Silver cecfd5 212128 4740ff f5fa96|Turf 034338 ffe8cd 99d463 ff5432|Clay fad8af 2d191e e45126 8f71cf|Fog bfdbed 152431 005cad ff5935|Ultraviolet 3019a4 ffddd5 f585ad fdde55`,
    ).map((e) => {
      let [t, ...n] = e.split(` `);
      return { name: t, p: n.map((e) => `#` + e) };
    }),
    aa = P(
      `Folio 3 4|Square 1 1|Strip 1 3|Panorama 2 1|Album 5 4|Jacket 4 5|Postcard 3 2|Handbill 2 3|Cinema 16 9|Story 9 16|Broadside 7 10|Billboard 10 7|Screen 4 3|Window 9 10|Flag 5 2|Banner 2 5|Cover 5 7|Sleeve 7 5|Scroll 1 2|Wall 3 1`,
    ).map((e) => {
      let [t, n, r] = e.split(` `);
      return { name: t, w: +n, h: +r };
    }),
    oa = P(
      `Open the season|Announce a show|Invite the city|Launch a journal|Celebrate a decade|Stage a benefit`,
    ).flatMap((e, t) =>
      P(
        `Print Fair|Night Swim|Poetry Club|Garden Walk|Jazz Week|Book Room|Lab Nights|Bike Rally|Food Fest|Open Film`,
      ).map((n, r) => ({
        name: n + ` / ` + (t + 1),
        event: n,
        cue: e,
        venue: P(
          `Type Hall|Pier Nine|The Attic|Palm House|Studio B|Ink Yard|Annex|North Gate|Arcade|Depot`,
        )[r],
        date: [`03 MAY`, `18 JUN`, `11 JUL`, `21 AUG`, `02 SEP`, `14 OCT`][t],
      })),
    );
  ta.length * 96e5;
  var sa = [na, ra, ia.map((e) => e.name), aa.map((e) => e.name), oa.map((e) => e.name)],
    ca = (e, t) => Array.from({ length: e }, (e, n) => t + ` ` + (n + 1)),
    la = [
      ea,
      ...sa.slice(0, 4),
      ca(20, `Lens`),
      ca(16, `Overprint`),
      ca(15, `Repeat`),
      ca(12, `Pulse`),
    ],
    ua = [...ii, [`Blind`, `Fan`, `Checker`, `Ripple`].flatMap((e) => ca(8, e))],
    da = (e) => e.reduce((e, t) => e * t.length, 1);
  (da(la), da(ua), da(la.slice(5)));
  function eo(e, t, n) {
    let r = di(Math.floor(e / 32), t, n),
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
  var F = (e) => e.split(`|`);
  F(
    `First light|Mission|Dive site|Depth profile|Encounter|Anatomy|Pigment|Current|Shoal|Tracking|Searchlight|Magnification|Pulse study|Hydrograph|Observation|Time sample|Field note|Observer|Dive record|Photograph|Log export|Surface`,
  );
  var to = F(
    `Moon veil|Crystal bell|Lace medusa|Star bonnet|Ribbon ray|Cloud skate|Wing manta|Night kite|Glass fin|Tide runner|Sail dart|Sun wrasse|Sea lily|Ink plume|Crown fan|Ghost coral|Cinder squid|Lantern squid|Arrow squid|Velvet squid|Spiral shell|Pearl drift|Spine shell|Golden coil`,
  );
  F(
    `Watch the rim tighten as the veil opens.|Follow the ribs up to the clear dome.|A fringe of beads marks the edge of the bell.|Long threads follow the crown through the water.|Twin crests meet above a trailing whip.|Light travels from the spine to the wing tips.|Watch both wings fold into a shallow V.|A narrow tail steadies each turn.|The translucent tail bends behind the body.|Follow the line of scales toward the fork.|A tall fin rises above the back.|Look for rings of pigment close to the gill.|Each branch opens into a spray of fine hairs.|The plume leans with the current.|Luminous tips trace the outline of the crown.|Watch a pale forest breathe in unison.|Short arms gather beneath the mantle.|Tiny lamps run the length of each arm.|Fins ripple at the tip of the mantle.|The arms curl as the body contracts.|The youngest chamber sits at the rim.|A chain of pearls follows the outer whorl.|The ridges catch light as the shell turns.|Trace the coil inward to its oldest chamber.`,
  );
  var no = F(
      `Lun|Aur|Nel|Mir|Vel|Sor|Cal|Yar|Fin|Tak|Bel|Oph|Ari|Em|Sil|Niv|Oss|Kyr|Tal|Cor|Dun|Pel|Mar|Zer`,
    ),
    ro = to.flatMap((e, t) =>
      F(`a|is|ora|en|ium|ae|on|eth|os|iel`).map((n, r) => {
        let i = no[t] + n;
        return { family: e, kind: t, name: i, slug: i.toLowerCase(), variant: r };
      }),
    ),
    io = F(
      `Lagoon 063959 33eadc f093ff|Cinder 30182e ff743e ffda89|Vesper 24194b b3a1ff 54ffef|Solar 513018 ffdb5a ff805c|Tide 003d51 31b9ff ddffeb|Moss 123933 91ff99 dfff53|Rose 3e183d fe8dcb fcce85|Opal 14354b ade7ff ff969a|Ice 193e53 70fafa e6eeff|Ultraviolet 261355 744fff fd62ff|Dusk 11215a 609aff f4efa2|Pearl 304359 f8e5d4 9fceff|Signal 201951 ff495e 64beff|Foam 084549 bdfecd 78bdff|Petrol 064153 3affbd ffa554|Saffron 312443 ffaa40 9588ff|Wine 340f2d eb377c fe9391|Sage 1c4144 a2d4ad ffe597|Indigo 1a145c 6679ff 46f5f9|Flare 321836 ffa17d b9f9ff`,
    ).map((e) => {
      let [t, n, r, i] = e.split(` `);
      return { name: t, ocean: `#` + n, glow: `#` + r, tip: `#` + i };
    }),
    I = (e, t) => Array.from({ length: e }, (e, n) => t + ` ` + (n + 1)),
    ao = F(`Flood|Ebb|Drift|Gyre|Upwell`).flatMap((e) => F(`N|E|S|W`).map((t) => e + ` ` + t)),
    oo = F(
      `Opal Bank|Ember Reef|Echo Point|Hollow Cape|Tern Rise|Keel Ridge|Beryl Bay|Glass Ford|Crystal Arc|Alto Shoal|Low Sound|Pilot Reef|Delta Wall|Cobalt Key|Twin Peaks|Halo Rift|Mica Banks|Moon Pool|Azure Cape|Tide Falls|Signal Cay|North Arch|Aster Shelf|Kelp Roads|Cloud Head|Kite Bank|Amber Rock|Salt Reach|Nacre Rise|Dark Peak|Silent Sea|Last Deep`,
    ),
    so = F(`Survey|Watch|Census|Transect|Drift|Return`).flatMap((e, t) =>
      F(
        `Outline the brightest edge|Find the longest trailing line|Track the smallest swimmer|Compare the two light tones|Follow a single pulse|Look for a repeating pattern|Watch the seabed silhouette|Frame the eye of the current|Trace a complete arc|Measure a pause in motion`,
      ).map((n, r) => ({
        name: e + ` ` + (r + 1),
        cue: n + `.`,
        hour: (t * 4 + r * 7) % 24,
        minutes: 12 + 3 * r + t * 2,
      })),
    ),
    co = [io.map((e) => e.name), I(20, `Form`), ao, I(20, `School`), oo, so.map((e) => e.name)];
  co.reduce((e, t) => e * t.length, 1) * ro.length;
  var lo = [to, ...co.slice(0, 5), I(20, `Dive`), I(16, `Track`), I(15, `Beat`), I(12, `Beam`)],
    uo = [...ua, [`Cyan`, `Pearl`, `Amber`, `Violet`].flatMap((e) => I(8, e))],
    es = (e) => e.reduce((e, t) => e * t.length, 1);
  (es(lo), es(uo), es(lo.slice(6)));
  function ts(e, t, n) {
    let r = eo(Math.floor(e / 32), t, n),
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
  var L = (e) => e.split(`|`);
  L(
    `Approach|Flight plan|Star chart|Stellar light|World class|Surface|Horizon|Rotation|Ring system|Moon transit|Debris field|Orbit plane|Tracking|Magnification|Exposure|Time lapse|Spectrum|Survey frame|Observation|Call sign|Flight record|Observatory print|Mission export|Return`,
  );
  var ns = L(
    `Belt giant|Jet stream|Silk bands|Cyclone|Salt pans|Dune sea|Iron dunes|Wind scar|Basalt|Ember core|Lava vents|Fire web|Ice sheet|Glacier|Frost line|Ice shelf|Cloud sea|Atoll|Archipelago|Deep ocean|Jasper|Marble|Opaline|Agate`,
  );
  L(
    `Dark belts pass beneath a pale veil.|A fast jet draws out a narrow ribbon.|Watch fine stripes divide and rejoin.|Look for a bend in the cloud deck.|Pale flats break up the highlands.|Dust pools in the lee of each ridge.|Iron-rich sand darkens the troughs.|A long scar cuts through the plains.|Black rock frames the brighter seams.|A thin crust reveals the heat below.|Bright vents follow the longest faults.|Glowing fractures outline the plates.|Watch for hairline seams in the ice.|Long flows carve parallel channels.|The bright edge separates frost from stone.|Look where the exposed bed meets the shelf.|Cloud shadows trail across open water.|A pale reef marks the boundary of a basin.|Follow a chain of scattered islands.|Watch the sun glint along the ocean edge.|Bands of stone trace a buried fold.|Branching veins split the pale ground.|Thin layers shift from light to dark.|A concentric pattern wraps the core.`,
  );
  var rs = L(
      `Vor|Isk|Oph|Hel|Ori|Kav|Eld|Tav|Acr|Nox|Zeph|Rod|Tir|Kry|Bri|Syn|Lyr|Ast|Mor|Ald|Eos|Orr|Jun|Vex`,
    ),
    is = ns.flatMap((e, t) =>
      L(`a|en|is|um|eo|ara|ion|us|eth|ora`).map((n, r) => {
        let i = rs[t] + n;
        return { name: i, slug: i.toLowerCase(), kind: t, family: e, variant: r };
      }),
    ),
    as = (e) => String(e).padStart(2, `0`),
    os = L(
      `Saffron f5a462 92361e fff0c3|Azure 68baff 23469e c6fff4|Alpine 87dfdb 0f6772 fbfde7|Oxblood e35641 632035 ffce81|Halogen e1d1fe 6141b0 f6ecfa|Rose fd968b 9c2e64 fff6da|Aurora 61efbf 095675 ffe687|Tungsten fdc17e 74504c f9efd7|Quartz c8c6ba 494450 fffffa|Lilac b698ff 453286 ffd1f6|Dusk e0977d 373365 f8e3b3|Neon 7ea8ff 3e1d97 fd9dea|Ivory fcecd1 835f40 fefdec|Copper ee8141 773829 ffdc8c|Lichen c8df80 2f6151 fcf4c7|Cerulean 6eb6db 1b3656 faf6dc|Crimson fe5f5e 701725 ffc6b2|Dawn f39bbe 713f85 ffe6e0|Mint 83fbdb 235e6c b8fbff|Spectral 80e4ff 3141aa f4b3fc`,
    ).map((e) => {
      let [t, n, r, i] = e.split(` `);
      return { name: t, glow: `#` + n, base: `#` + r, high: `#` + i };
    }),
    ss = L(`Ribbon|Gap|Echo|Braid`).flatMap((e) =>
      Array.from({ length: 8 }, (t, n) => e + ` ` + (n + 1)),
    ),
    cs = L(`Tarn|Ilo|Vega|Cairn|Syl|Delta`).flatMap((e) =>
      Array.from({ length: 9 }, (t, n) => e + ` ` + (n + 1)),
    ),
    ls = L(
      `Zenith|Umbra|Cradle|Crux|Lyre|Warden|Needle|Glyph|Vela|Hunter|Beacon|Anchor|Vault|Lantern|Wing|Dagger|Arc|Spear|Veil|Apex`,
    ),
    us = L(`Scout|Monitor|Map|Record|Compare|Revisit`).flatMap((e, t) =>
      L(
        `Frame the sunrise|Study the shadow line|Trace the outer ring|Follow the moon|Watch the cloud edge|Isolate a ridge|Find the far limb|Look for a gap|Track a rotation|Capture a wide view`,
      ).map((n, r) => ({
        name: e + ` ` + as(r + 1),
        cue: n + `.`,
        crew: [`Dawn`, `Orbit`, `Lander`, `Halo`, `Wisp`, `Relay`][t],
        window: 10 + t * 10 + r,
      })),
    ),
    ds = (e, t) => Array.from({ length: e }, (e, n) => t + ` ` + (n + 1)),
    ec = [
      os.map((e) => e.name),
      Array.from({ length: 20 }, (e, t) => t * 4 - 38 + `°`),
      ls,
      ds(20, `Belt`),
      ss,
      cs,
      us.map((e) => e.name),
    ];
  ec.reduce((e, t) => e * t.length, 1) * is.length;
  var tc = [
      ns,
      ...ec.slice(0, 6),
      ds(20, `Dolly`),
      ds(16, `Azimuth`),
      ds(15, `Spin`),
      ds(12, `Flare`),
    ],
    nc = [
      ...uo,
      [`Single`, `Split`, `Anamorphic`, `Diffraction`, `Exposure`, `Iris`].flatMap((e) => ds(9, e)),
    ],
    rc = (e) => e.reduce((e, t) => e * t.length, 1);
  (rc(tc), rc(nc), rc(tc.slice(7)));
  function ic(e, t, n) {
    let r = ts(Math.floor(e / 54), t, n),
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
  var R = (e) => e.split(`|`);
  R(
    `Plate|Commission|Garden plan|Pigment|Petal shape|Veins|Inclination|Opening|Foliage|Flower heart|Pollen|Arrangement|Lighting|Scale|Ink depth|Breeze|Colour proof|Press time|Dedication|Signature|Proof sheet|Art print|Studio record|Air study|Companion|Colophon`,
  );
  var ac = R(
    `Star lily|Torch lily|Glass lily|Tiger lily|Lace poppy|Silk poppy|Field poppy|Ink poppy|Snow daisy|Sun daisy|Sea daisy|Reed daisy|Plume dahlia|Fire dahlia|Pearl dahlia|Dusk dahlia|Buttercup|Tea rose|Wild rose|Moss rose|Pinwheel|Aster|Chicory|Cornflower`,
  );
  R(
    `A pale line bisects each pointed petal.|The tips lean away from the stamens.|Backlight traces the long ribs.|Look for flecks beside the folds.|The lip gathers into a soft frill.|Fine creases fan out from the centre.|The petals overlap like crumpled paper.|Dark brush marks pool near the base.|Count the long outer rays.|The middle glows through the rays.|Watch the blunt tips separate.|A thin spine gives each ray its shape.|Successive whorls turn by half a petal.|The smallest petals catch the most light.|Each layer casts a narrow shadow.|The outer petals curl away from the heart.|The edges look dipped in gold.|A shallow cup holds the inner petals.|The central folds close over one another.|Thin seams follow the curved tips.|The petals twist around a common axis.|The narrow tips ripple together.|A few rays rise above the others.|The outer ring splits into fine points.`,
  );
  var oc = R(
      `Lis|Mar|Sir|Tal|Ivr|Sol|Flor|Lum|Riv|Myr|Mel|Elv|Dov|Cer|Ros|Val|Sal|Bel|Cyr|Ald|Ner|Jas|Cor|Zin`,
    ),
    sc = ac.flatMap((e, t) =>
      R(`a|en|is|um|ea|ara|ine|etta|elle|ora`).map((n, r) => {
        let i = oc[t] + n;
        return { name: i, slug: i.toLowerCase(), kind: t, family: e, variant: r };
      }),
    ),
    cc = (e) => String(e).padStart(2, `0`),
    lc = R(
      `Carmine e43753 440f2a ffe4bb|Apricot ff8b40 76202d fff1bb|Butter ffd44b 8d3e00 ffffea|Mulberry af3871 320d33 ffdcde|Indigo 6465cc 13134d e1ebff|Shell f69caa 722443 fff7e6|Orchid d071d3 491059 ffdfeb|Celadon 95d9b5 114544 f7ffba|Ember f0461f 66102a fff0ac|Chalk f3e9d8 786657 ffffff|Wisteria b392fb 421c74 fcf6ff|Lemon ebd250 786105 fffcc8|Peony ef598c 7a163e ffe7c2|Glacier 84bcdb 133c68 f4ffff|Russet ce633a 462321 ffe2ca|Honey e6a535 70212e ffffe4|Tea b4b963 2d422c f8ffc2|Claret b62533 36071d ffcdbc|Blush f4b9ad 862538 fffff2|Iris 7564ed 231543 fbe7ff`,
    ).map((e) => {
      let [t, n, r, i] = e.split(` `);
      return { name: t, glow: `#` + n, base: `#` + r, high: `#` + i };
    }),
    z = (e, t) => Array.from({ length: e }, (e, n) => t + ` ` + (n + 1)),
    uc = R(`Willow|Fern|Olive|Laurel`).flatMap((e) => z(8, e)),
    dc = R(`Saffron|Ivory|Umber|Copper|Pearl|Lime`).flatMap((e) => z(9, e)),
    el = R(
      `Arcade|Pool|Grove|Hill|Terrace|Pond|Glade|Maze|Orchard|Brook|Meadow|Grotto|Gate|Cabin|Cliff|Dell|Court|Folly|Bank|Isle`,
    ),
    tl = R(`Ripple|Lift|Turn|Eddy|Sweep|Flutter|Swing|Pulse|Drift`).flatMap((e) => z(12, e)),
    nl = R(`Letter|Folio|Invitation|Cover|Postcard|Poster`).flatMap((e, t) =>
      R(
        `For a quiet morning|A summer wedding|For a new home|A night at the opera|At the first frost|In memory of spring|For an old friend|A midsummer feast|The winter garden|A Sunday in May`,
      ).map((n, r) => ({
        name: e + ` ` + cc(r + 1),
        cue: n,
        media: e,
        run: [2, 8, 24, 50, 100, 250][t] + r,
      })),
    ),
    rl = [
      lc.map((e) => e.name),
      Array.from({ length: 20 }, (e, t) => t * 4 - 38 + `°`),
      el,
      z(20, `Scatter`),
      uc,
      dc,
      tl,
      nl.map((e) => e.name),
    ];
  rl.reduce((e, t) => e * t.length, 1) * sc.length;
  var il = [ac, ...rl.slice(0, 7), z(20, `Lens`), z(16, `Turn`), z(15, `Time`), z(12, `Dew`)],
    al = [
      ...nc,
      [`Petal`, `Fan`, `Lattice`, `Lace`, `Silk`, `Serrate`, `Ribbon`, `Ray`, `Leaf`].flatMap((e) =>
        z(12, e),
      ),
    ],
    ol = (e) => e.reduce((e, t) => e * BigInt(t.length), 1n);
  (ol(il), Number(ol(al)), ol(il.slice(8)));
  function sl(e, t = il) {
    let n = BigInt(e),
      r = [];
    for (let e = t.length - 1; e >= 0; e--) {
      let i = BigInt(t[e].length);
      ((r[e] = Number(n % i)), (n /= i));
    }
    return r;
  }
  function cl(e, t, n) {
    let r = ic(Math.floor(e / 108), t, n),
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
  var ll = [
      f.map((e) => e.name),
      n(24, `Model`),
      ...re.slice(0, 8),
      n(20, `Distance`),
      n(16, `Rotation`),
      n(15, `Speed`),
      n(12, `Bloom`),
    ],
    ul = [...al, [`Pearl`, `Bronze`, `Mint`, `Cobalt`, `Rose`, `Gold`].flatMap((e) => n(18, e))],
    dl = (e) => e.reduce((e, t) => e * BigInt(t.length), 1n);
  (dl(ll), dl(ll.slice(10)), Number(dl(ul)));
  var eu = (e, t = ll) => sl(e, t);
  function tu(e, t, n) {
    let r = cl(Math.floor(e / 108), t, n),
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
  var nu = [oe.map((e) => e.name), ll[1], ...le.slice(0, 10), ...ll.slice(-4)],
    ru = [
      ...ul,
      [`Sun`, `Ice`, `Rose`, `Jade`, `Blue`, `Amber`, `Lime`, `Violet`, `Coral`, `Sky`].flatMap(
        (e) => Array.from({ length: 12 }, (n, r) => e + ` ` + t(r + 1)),
      ),
    ],
    iu = (e, t = nu) => eu(e, t);
  (v(nu), v(ru), v(nu.slice(-4)));
  function au(e, t, n) {
    let r = BigInt(e),
      i = tu(Number(r / 120n), t, n),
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
  var ou = [S.map((e) => e.name), nu[1], ...w.slice(0, 12), ...nu.slice(-4)],
    su = [
      ...ru,
      [`Ruby`, `Lemon`, `Ink`, `Paper`, `Gold`, `Teal`, `Leaf`, `Berry`, `Frost`, `Rust`].flatMap(
        (e) => Array.from({ length: 12 }, (n, r) => e + ` ` + t(r + 1)),
      ),
    ],
    cu = (e, t = ou) => iu(e, t);
  (v(ou), v(su), v(ou.slice(-4)));
  function lu(e, t, n) {
    let r = BigInt(e),
      i = au(String(r / 120n), t, n),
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
  var B = (e) => e.split(`|`),
    uu = [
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
    du = B(
      `Blue|Glass|Amber|Silent|Pearl|Pale|Silver|Cold|Lost|Low|Dark|Gold|Still|Deep|Last|Quiet|Red|White|Soft|Neon|Black|Pure|Slow|Wild`,
    ),
    ed = B(`Hour|Current|Arc|Trace|Tide|Air|Rain|Wake|Dust|Light`),
    td = uu.map(([e, t, n, r, i, a], o) => {
      let s = B(a).flatMap((e) => [`I`, `II`, `III`, `IV`].map((t) => e + ` ` + t)),
        c = s.flatMap((e, t) =>
          ed.map((n, r) => {
            let i = du[(t + o * 5) % 24] + ` ` + ed[(r + 3 * o) % 10];
            return { title: i, slug: i.toLowerCase().replace(` `, `-`), family: e, k: t, v: r };
          }),
        ),
        l = B(
          `Prelude|Study|Structure|Anatomy|Movement|Detail|Palette|Incline|Backdrop|Dust|Density|Key light|Oscillation|Origin|Lens|Surface|Distortion|Shutter|Trajectory|Constellation|Tempo|Scale|Viewpoint|Exposure|Cue one|Cue two|Cue three|Contact sheet|Notes|Shot list|Motion lab|Next study|Next room|Credits`,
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
    nd = B(
      `Tint|Incline|Backdrop|Dust|Density|Light|Wave|Start|Lens|Surface|Distortion|Shutter|Trajectory|Swarm|Score`,
    ),
    rd = B(
      `tint|incline|back|dust|density|light|wave|start|lens|surface|warp|shutter|path|swarm|score`,
    ),
    id = (e, n) => Array.from({ length: e }, (e, r) => nd[n] + ` ` + t(r + 1)),
    ad = [
      p.map((e) => e.name),
      ...[20, 20, 20, 32, 54, 108, 18, 12].map((e, t) => id(e, t + 1)),
      B(`Mist|Silk|Glass|Satin|Fibre|Copper|Prism|Quartz|Chrome|Pearl`),
      id(12, 10),
      id(10, 11),
      B(`Still|Breath|Pendulum|Crane|Orbit|Dolly|Corkscrew|Sweep|Drift|Arc|Figure eight|Tumble`),
      B(`Halo|Cluster|Ribbon|Streak|Crown|Stream|Shell|Cloud|Fountain|Disc`),
      id(60, 14),
    ],
    {
      index: od,
      read: sd,
      sample: cd,
      link: ld,
      edition: ud,
      address: dd,
      perWork: ef,
      pages: tf,
    } = y(
      td,
      ad,
      rd,
      [7, 13, 3, 11, 5, 17, 47, 7, 5, 3, 7, 9, 5, 7, 19],
      [4, 9, 4, 5, 16, 22, 6, 7, 1, 0, 1, 0, 4, 5, 13],
      `/nocturne/`,
    ),
    nf = [td.map((e) => e.name), ou[1], ...ad.slice(0, 14), ...ou.slice(-4)],
    rf = [
      ...su,
      [`Polar`, `Nova`, `Solar`, `Mint`, `Gold`, `Ice`, `Rose`, `Lime`, `Fog`, `Lilac`].flatMap(
        (e) => Array.from({ length: 12 }, (n, r) => e + ` ` + t(r + 1)),
      ),
    ],
    af = (e, t = nf) => cu(e, t);
  (v(nf), v(rf), v(nf.slice(-4)));
  function of(e, t, n) {
    let r = BigInt(e),
      i = lu(String(r / 120n), t, n),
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
  var V = (e) => e.split(`|`),
    sf = [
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
    cf = V(
      `Port|Cape|West|North|South|Red|New|East|Upper|Lower|Fort|Green|Point|Saint|Great|Far|Lake|Mount|Old|White|Long|Little|Tall|Grand`,
    ),
    lf = V(`Ash|Moss|Bell|Stone|Vale|End|Cross|Field|Glen|Hill`),
    uf = sf.map(([e, t, n, r, i, a], o) => {
      let s = V(a).flatMap((e) => [`I`, `II`, `III`, `IV`].map((t) => e + ` ` + t)),
        c = s.flatMap((e, t) =>
          lf.map((n, r) => {
            let i = cf[(t + o * 5) % 24] + ` ` + lf[(r + 3 * o) % 10];
            return { title: i, slug: i.toLowerCase().replace(` `, `-`), family: e, k: t, v: r };
          }),
        ),
        l = V(
          `Arrival|District|Footprint|Section A|Section B|Section C|Accent|Rise|Paper|Texture|Detail|Sun|Current|Start|Lens|Cladding|Alignment|Shade|Camera|Fabric|Street|Weather|Tempo|Scale|Bearing|Snapshot|Morning|Noon|Evening|Board|Credit|Schedule|Motion lab|Next site|Next district|Directory`,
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
    df = V(
      `Tint|Rise|Paper|Grain|Detail|Sun|Flow|Start|Lens|Cladding|Alignment|Shade|Camera|Fabric|Street|Weather|Score`,
    ),
    ep = V(
      `tint|rise|paper|grain|detail|sun|flow|start|lens|wall|align|shade|camera|fabric|street|weather|score`,
    ),
    tp = (e, n) => Array.from({ length: e }, (e, r) => df[n] + ` ` + t(r + 1)),
    np = [
      p.map((e) => e.name),
      ...[20, 20, 20, 32, 54, 108, 18, 12].map((e, t) => tp(e, t + 1)),
      V(`Chalk|Brick|Cedar|Glass|Ochre|Coral|Slate|Mint|Sand|Blue`),
      tp(12, 10),
      tp(10, 11),
      V(`Glide|Dive|Lift|Hover|Turn|Orbit|Crane|Track|Shift|Push|Drift|Flyby`),
      tp(10, 13),
      V(`Stripe|Dots|Lanes|Bars|Tiles|Tracks|Bricks|Dashes|Grid|Pairs|Verge|Islands`),
      V(`Snow|Drizzle|Leaves|Pollen|Sleet|Mist|Breeze|Flurry|Ash|Rain`),
      tp(60, 16),
    ],
    {
      index: rp,
      read: ip,
      sample: ap,
      link: op,
      edition: sp,
      address: cp,
      perWork: lp,
      pages: up,
    } = y(
      uf,
      np,
      ep,
      [7, 13, 3, 11, 5, 17, 47, 7, 5, 3, 7, 9, 5, 7, 5, 3, 19],
      [5, 9, 4, 5, 16, 22, 6, 7, 1, 0, 1, 0, 4, 5, 1, 6, 13],
      `/cutaway/`,
    );
  uf.length * 240 * 2e4;
  var dp = [uf.map((e) => e.name), nf[1], ...np.slice(0, 16), ...nf.slice(-4)],
    em = [
      ...rf,
      [`Sienna`, `Sail`, `Plum`, `Olive`, `Sand`, `Pine`, `Sea`, `Brick`, `Reed`, `Rose`].flatMap(
        (e) => Array.from({ length: 12 }, (n, r) => e + ` ` + t(r + 1)),
      ),
    ],
    tm = (e, t = dp) => af(e, t);
  (v(dp), v(em), v(dp.slice(-4)));
  function nm(e, t, n) {
    let r = BigInt(e),
      i = of(String(r / 120n), t, n),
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
  var H = (e) => e.split(`|`),
    rm = [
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
    im = H(
      `Zero|Red|Iron|Night|Sonic|Ultra|White|Cold|Black|High|Blue|Twin|Deep|Polar|Final|Wild|Outer|Dark|Hot|Gold|Neon|Silver|Silent|Hyper`,
    ),
    am = H(`Rush|Shift|Arc|Line|Pulse|Peak|Run|Dash|Loop|Drive`),
    om = rm.map(([e, t, n, r, i, a], o) => {
      let s = H(a).flatMap((e) => [`I`, `II`, `III`, `IV`].map((t) => e + ` ` + t)),
        c = s.flatMap((e, t) =>
          am.map((n, r) => {
            let i = im[(t + o * 5) % 24] + ` ` + am[(r + 3 * o) % 10];
            return { title: i, slug: i.toLowerCase().replace(` `, `-`), family: e, k: t, v: r };
          }),
        ),
        l = H(
          `Launch|Discipline|Chassis|Section A|Section B|Section C|Livery|Width|Surface|Grain|Detail|Beacon|Velocity|Start|Lens|Stripe|Bank|Shade|Camera|Finish|Gate|Weather|Course|Trail|Tempo|Scale|Bearing|Snapshot|Takeoff|Midpoint|Finish line|Triptych|Credit|Telemetry|Motion lab|Next race|Next series|Directory`,
        );
      return (
        l.splice(3, 3, ...H(r)),
        {
          name: e,
          key: e.toLowerCase(),
          subject: t,
          intro: n,
          hints: H(i),
          r: o,
          groups: s,
          labels: l,
          works: c,
        }
      );
    }),
    sm = H(
      `Livery|Width|Surface|Grain|Detail|Beacon|Velocity|Start|Lens|Stripe|Bank|Shade|Camera|Finish|Gate|Weather|Course|Trail|Score`,
    ),
    cm = H(
      `ink|width|surface|grain|detail|beacon|velocity|start|lens|stripe|bank|shade|camera|finish|gate|weather|course|trail|score`,
    ),
    lm = (e, n) => Array.from({ length: e }, (e, r) => sm[n] + ` ` + t(r + 1)),
    um = [
      p.map((e) => e.name),
      ...[20, 20, 20, 32, 54, 108, 18, 12].map((e, t) => lm(e, t + 1)),
      H(`Acid|Blaze|Bone|Coral|Cobalt|Aqua|Lilac|Cherry|Lime|Ice`),
      lm(12, 10),
      lm(10, 11),
      H(`Glide|Dive|Lift|Hover|Turn|Orbit|Crane|Track|Shift|Push|Drift|Flyby`),
      lm(10, 13),
      H(`Pylon|Dots|Flags|Bars|Tiles|Arrows|Crosses|Dashes|Grid|Pairs|Verge|Islands`),
      H(`Snow|Drizzle|Leaves|Pollen|Sleet|Mist|Breeze|Flurry|Ash|Rain`),
      H(`Chicane|Swoop|Crest|Switch|Corkscrew|Double|Slalom|Sweeper|Valley|Saddle|Hook|Zigzag`),
      H(`Plasma|Strobe|Arc|Split|Comb|Rocket|Shadow|Flash|Ribbon|Laser`),
      lm(60, 18),
    ],
    {
      index: dm,
      read: eh,
      sample: th,
      link: nh,
      edition: rh,
      address: ih,
      perWork: ah,
      pages: oh,
    } = y(
      om,
      um,
      cm,
      [7, 13, 3, 11, 5, 17, 47, 7, 5, 3, 7, 9, 5, 7, 5, 3, 7, 9, 19],
      [5, 9, 4, 5, 16, 22, 6, 7, 1, 0, 1, 0, 4, 5, 1, 6, 2, 3, 13],
      `/overdrive/`,
    );
  om.length * 240 * 24e5;
  var sh = [om.map((e) => e.name), dp[1], ...um.slice(0, 18), ...dp.slice(-4)],
    ch = [
      ...em,
      [`Red`, `Gold`, `Pink`, `Blue`, `Ice`, `Green`, `Teal`, `Violet`, `Rust`, `Mint`].flatMap(
        (e) => Array.from({ length: 12 }, (n, r) => e + ` ` + t(r + 1)),
      ),
    ],
    lh = (e, t = sh) => tm(e, t);
  (v(sh), v(ch), v(sh.slice(-4)));
  function uh(e, t, n) {
    let r = BigInt(e),
      i = nm(String(r / 120n), t, n),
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
  var dh = [D.map((e) => e.name), sh[1], ...k.slice(0, 20), ...sh.slice(-4)],
    eg = [
      ...ch,
      [`Red`, `Gold`, `Pink`, `Blue`, `Ice`, `Green`, `Teal`, `Violet`, `Rust`, `Mint`].flatMap(
        (e) => Array.from({ length: 12 }, (n, r) => e + ` ` + t(r + 1)),
      ),
    ],
    tg = (e, t = dh) => lh(e, t);
  v(dh);
  var ng = v(eg),
    rg = v(dh.slice(-4));
  function ig(e, t, n) {
    let r = t / j,
      i = (BigInt(e * 24) + r / 10n) * (j / 60n) + (t % j) / 60n,
      a = ((r % 10n) * 60n + (t % 60n)) * 40n + BigInt(n);
    return String(i * rg + ((a * 15401n + 23n) % rg));
  }
  function ag(e, t, n) {
    return String((((BigInt(e) * ln + t) * 39n + BigInt(n)) * 3571n + 1053n) % ng);
  }
  function og(e, t, n) {
    let r = BigInt(e),
      i = uh(String(r / 120n), t, n),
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
  var { sin: U, cos: W, PI: sg, abs: cg, min: lg, max: ug, hypot: dg, floor: e_ } = Math,
    G = 2 * sg,
    t_ = [
      `#ba8e45`,
      `#b9c7d0`,
      `#eabf5d`,
      `#cf7748`,
      `#7291b0`,
      `#81918f`,
      `#d5958f`,
      `#8996b2`,
      `#a96234`,
      `#c5ccbe`,
    ],
    n_ = (e) => {
      let t = U(56.461 * e) * 2125.59;
      return t - e_(t);
    };
  function r_(e, t) {
    let [n, r, i, a, o, s, c, l, u, d, f, ee, m, te, ne, re, h, ie, g, ae, oe, _, se, ce, le, v] =
        tg(t.id),
      { width: y, height: b } = e.canvas,
      ue = b > y,
      x = lg(y, b),
      de = x <= 130,
      S = t.time * (0.62 + 0.04 * le) + d * 0.35 + t.seed * 0.073 + 0.14 * t.chapter,
      C = S * (0.49 + u * 0.008) + u * 0.13 + r * 0.173 + g * 0.098,
      et = t_[ee],
      tt = p[i],
      nt = tt.high,
      w = tt.base,
      rt = tt.glow,
      it = `hsl(` + ((o * 21 + 30) % 360) + ` 39% 92%)`,
      at = y * (ue ? 0.5 : 0.697) + x * (0.025 * W(S * 0.6 + ne * 0.57) + 0.023 * t.tilt),
      ot = b * (ue ? 0.36 : 0.48) + 0.014 * x * U(C * 1.2),
      st =
        x *
        (ue ? 0.355 : 0.322) *
        (0.83 + 0.012 * se + 0.009 * f) *
        (t.zoom ?? 1) *
        [1, 0.83, 1.22, 1.05, 1.33, 0.96][t.chapter % 6],
      ct = 0.21 + 0.22 * U(C * 0.71 + ne * 0.43) + (m - 6) * 0.055 + t.tilt * 0.42,
      lt = C + 0.04 * ce,
      ut = W(ct),
      T = U(ct),
      dt = W(lt),
      en = U(lt),
      E = (t, n, r, i) => {
        let a = e.createRadialGradient(t, n, 0, t, n, r);
        (a.addColorStop(0, i),
          a.addColorStop(1, i.slice(0, 7) + `00`),
          (e.fillStyle = a),
          e.fillRect(t - r, n - r, r * 2, r * 2));
      };
    function D(t, n, r, i, a, o = 0) {
      (e.beginPath(), e.ellipse(t, n, r, i, o, 0, G), (e.fillStyle = a), e.fill());
    }
    (e.save(),
      (e.fillStyle = it),
      e.fillRect(0, 0, y, b),
      E(at + 0.15 * x, ot - 0.25 * x, x * 0.89, rt + `65`),
      E(at - 0.2 * x, ot + 0.25 * x, x * 0.7, nt + `97`),
      e.translate(at, ot),
      e.scale(st, st),
      (e.lineWidth = 0.0035));
    for (let t = 0; t < 2 + (oe % 4); t++)
      (e.beginPath(),
        e.ellipse(
          0,
          0,
          1.11 + oe * 0.011 + t * 0.039,
          0.7 + h * 0.031,
          1.28 + oe * 0.26 + U(C * 0.31) * 0.18 + t * 0.06,
          0.12,
          G - 0.31,
        ),
        (e.strokeStyle = t === 0 ? et + `b2` : w + `28`),
        e.stroke());
    (e.save(), e.scale(1, 0.14), E(0.11, 8.28, 0.94, w + (45 + te * 9).toString(16)), e.restore());
    let tn = W(_ * 0.61 + S * 0.4),
      nn = U(_ * 0.61 + S * 0.4);
    E(tn * 0.93, nn * 0.94, 0.55 + v * 0.034, `#ffffffdc`);
    for (let e = 0; e < (de ? 16 : 64 + s * 5); e++) {
      let t = G * n_(e + s * 3) + 0.034 * C,
        n = 1.03 + n_(e + 835) * 0.82;
      D(
        n * W(t),
        n * U(t),
        0.001 + (0.001 * n_(e) + 42e-5 * ie),
        0.002 + c * 15e-5,
        e % 4 ? w + `56` : `#ffffff`,
      );
    }
    let O = 0.28 + m * 0.04 + U(C * 0.62) * 0.26,
      k = (e, t, n) => {
        let r = e * dt + n * en,
          i = n * dt - e * en,
          a = t * W(O) - i * U(O),
          o = t * U(O) + i * W(O),
          s = 1 + o * 0.094;
        return [(r * ut - a * T) * s, (r * T + a * ut) * s, o];
      },
      rn = [],
      an = l * 0.116 + S * 0.24 + _ * 0.044;
    function A(e, t, n) {
      let [r, i, a] = e,
        o = i[0] - r[0],
        c = i[1] - r[1],
        l = i[2] - r[2],
        u = a[0] - r[0],
        d = a[1] - r[1],
        f = a[2] - r[2],
        p = c * f - l * d,
        ee = l * u - o * f,
        m = o * d - c * u,
        te = dg(p, ee, m) || 1,
        ne = cg((W(an) * p + U(an) * ee + 0.41 * m) / (1.081 * te)),
        h =
          cg(
            W(((p * 0.66 + ee * 0.21 + m * 0.48) / te) * (6 + ae * 0.37) + C * 0.35 + t * 0.025),
          ) ** +(4 + re),
        ie = 0.42 * ne + 0.52 * h + 0.06 * n_(t + s);
      rn.push({
        p: e,
        z: e.reduce((e, t) => e + t[2], 0) / e.length,
        col: n ? et : rt,
        hilite: ie,
      });
    }
    let on = de ? 12 : 24 + (r % 5) * 2,
      sn = (e, t) => {
        let n = 0.76 + 0.088 * U((2 + (r % 4)) * e + C * 0.5),
          i = 0.102 + a * 0.006;
        return k(
          (n + i * W(t)) * W(e),
          i * U(t) + 0.125 * U(e * (2 + (g % 4)) + C),
          (n + i * W(t)) * U(e),
        );
      },
      cn = (t, n, r = !1) => {
        let [i, a, o] = t,
          s = n * (1 + o * 0.094),
          c = e.createRadialGradient(i - s * 0.43, a - s * 0.41, 0.002, i, a, s);
        (c.addColorStop(0, `#ffffff`),
          c.addColorStop(0.19, nt),
          c.addColorStop(0.53, r ? et : rt),
          c.addColorStop(0.82, w),
          c.addColorStop(1, nt),
          D(i, a, s, s, c),
          D(i - s * 0.31, a - s * 0.41, s * 0.19, s * 0.093, `#ffffffeb`, -0.5));
      },
      j = [];
    if (n === 0) {
      let e = 7 + (r % 8),
        t = 0.61 + a * 0.025,
        n = (n, r) => {
          let i = ((n + (r % 2 ? 0.47 : 0)) * G) / e,
            a = [0.41, 0.86, 1, 0.98, 0.65, 0][r];
          return k(a * W(i), [-0.73, -0.39, -0.12, 0.05, 0.49, 1.19][r] * t, a * U(i));
        };
      A(
        Array.from({ length: e }, (e, t) => n(t, 0)),
        1,
        !1,
      );
      for (let t = 0; t < e; t++)
        for (let e = 0; e < 5; e++) {
          let r = n(t, e),
            i = n(t + 1, e),
            a = n(t + 1, e + 1),
            o = n(t, e + 1);
          (A([r, i, a], t * 10 + e, e === 2), e !== 4 && A([a, o, r], t * 10 + e + g + 4, !1));
        }
    } else if (n === 1 || n === 5) {
      let e = de ? 18 : on * 2,
        t = n === 1 ? (de ? 6 : 12) : 4,
        i = (i, o) => {
          let s = (G * i) / e,
            c = (G * o) / t;
          if (n === 1) return sn(s, c);
          let l = (o / t - 0.5) * (0.41 + a * 0.015),
            u = s * (0.5 + (r % 3)) + 0.31 * C,
            d = 0.77 + l * W(u);
          return k(d * W(s), 0.24 * U((2 + (g % 3)) * s) + l * U(u), d * U(s));
        };
      for (let n = 0; n < e; n++)
        for (let e = 0; e < t; e++)
          A(
            [i(n, e), i(n + 1, e), i(n + 1, e + 1), i(n, e + 1)],
            n + e * g,
            e % 4 == 0 || e === t - 1,
          );
    } else if (n === 2) {
      let e = 21 + (r % 5) * 3;
      for (let t = 0; t < e; t++) {
        let n = (G * t) / e;
        j.push({
          p: k(0.81 * W(n), (0.3 + 0.015 * a) * U(2 * n + C * 0.43) + 0.36 * U(n), 0.73 * U(n)),
          s: 0.087 + 0.022 * W(3 * n + g) + 0.019 * (t === 0 ? 2 : 0),
          cap: t % 5 == 0,
        });
      }
    } else if (n === 3) {
      let e = 14 + (r % 11);
      for (let t = 0; t < e; t++) {
        let n = (t * G) / e,
          r = G / e,
          i = 0.85 + 0.1 * W(t * 3 + C),
          a = (e, t, n) => k(t * W(e), t * U(e), n);
        (A(
          [a(n, 0.17, 0), a(n + 0.16, i, 0), a(n + 0.16 + r * 0.62, i, 0.1), a(n + r, 0.15, 0.08)],
          t + g,
          t % 3 == 0,
        ),
          A([a(n, 0.24, -0.15), a(n, 1, -0.2), a(n + r * 0.6, 1, -0.17)], t * 2, !0));
      }
      j.push({ p: k(0, 0, 0.14), s: 0.18 + a * 0.003, cap: !0 });
    } else {
      let e = 26 + (r % 8) * 2,
        t = 0.99 + 0.45 * U(C * 0.74) + 0.009 * a,
        n = (n, r) => {
          let i = ((2 * n) / e - 1) * t;
          return k(r * U(i), 0.53 - r * W(i), (n % 2 ? -0.105 : 0.105) * r + 0.16 * U(i * 3));
        };
      for (let t = 0; t < e; t++)
        A([n(t, 0.06), n(t, 1.21), n(t + 1, 1.21), n(t + 1, 0.06)], t * 3 + g, t % 5 == 0);
      j.push({ p: k(0, 0.53, 0), s: 0.113, cap: !0 });
    }
    (rn.sort((e, t) => e.z - t.z), (e.lineJoin = `round`), (e.lineWidth = 0.002 + c * 61e-6));
    for (let { p: t, col: n, hilite: r } of rn) {
      (e.beginPath(), e.moveTo(t[0][0], t[0][1]));
      for (let n of t.slice(1)) e.lineTo(n[0], n[1]);
      (e.closePath(),
        (e.fillStyle = n),
        (e.strokeStyle = n),
        e.stroke(),
        e.fill(),
        (e.fillStyle = r < 0.44 ? w : `#fffef6`),
        (e.globalAlpha = lg(0.95, cg(r - 0.44) * 2.12)),
        e.fill(),
        (e.globalAlpha = 1),
        (e.strokeStyle = r > 0.46 ? `#ffffff5f` : w + `31`),
        e.stroke());
    }
    for (let e of j.sort((e, t) => e.p[2] - t.p[2])) cn(e.p, e.s, e.cap);
    let ln = an + g * 0.11;
    (e.translate(0.61 * W(ln), 0.56 * U(ln)),
      e.rotate(S * 0.39 + ae * 0.057),
      E(0, 0, 0.14 + re * 0.006, `#fffbe6e0`));
    let un = 0.09 + 0.013 * v + 0.05 * (0.5 + 0.5 * U(C * 2 + g));
    for (let t = 0; t < 4; t++)
      (e.rotate(sg / 2),
        (e.fillStyle = `#ffffff`),
        e.beginPath(),
        e.moveTo(-0.009, 0),
        e.lineTo(0, un),
        e.lineTo(0.009, 0),
        e.fill());
    e.restore();
  }
  function i_(e, t, n, r) {
    let i = D[e],
      a = i.works[t];
    return r < 3
      ? [i.name, a.title, a.family][r]
      : r >= 6 && r < 26
        ? k[r - 6][n[r - 6]]
        : i.labels[r];
  }
  var a_ = document.title.split(` / `).at(-1),
    o_ = a_.startsWith(`F`) ? ir(+a_.slice(1)) : nr(+a_.slice(1)),
    K = sn(o_.r, o_.id),
    s_ = matchMedia(`(prefers-reduced-motion:reduce)`),
    q = Array.from(document.querySelectorAll(`section`)),
    c_ = q.length === 1,
    l_ = document.createElement(`style`);
  ((l_.textContent = `*{box-sizing:border-box}body{margin:0;background:#eee9de;color:#201820;font:16px/1.45 system-ui}canvas,section{position:fixed;inset:0;width:100%;height:100%;overflow:hidden}section{padding-left:5vw;display:flex;flex-direction:column;justify-content:center;align-items:flex-start}h2{font:italic 400 min(11vw,17vh)/1 Georgia,serif;letter-spacing:-.06em;margin:.17em 0}p{max-width:min(35vw,38ch);margin:0;font-size:clamp(15px,1.4vw,22px)}small,button,select{font:14px monospace}nav{position:fixed;inset:3vh 4vw auto;display:flex;gap:.65em;align-items:center;justify-content:space-between}button,select{border:1px solid #19162060;color:inherit;background:#fffc;padding:10px;cursor:pointer;border-radius:1.5em}select{max-width:45vw}button{min-width:42px}nav button:last-child{margin-left:auto}section[hidden]{display:none}@media(max-aspect-ratio:1/1){section{padding:53vh 5vw 0}h2{font-size:min(14vw,10vh)}p{max-width:88vw;font-size:15px}nav{gap:3px}select,button{font-size:12px;padding:8px}}`),
    document.head.append(l_));
  var J = document.createElement(`canvas`);
  document.body.prepend(J);
  var u_ = J.getContext(`2d`),
    d_ = (e) => Number(q[e].id.slice(1)) - 1,
    e1 = document.createElement(`nav`),
    Y = document.createElement(`select`);
  Y.setAttribute(`aria-label`, `Chapter`);
  var t1 = q.map((e, n) => {
      let r = d_(n),
        i = i_(K.r, K.d, K.a, r);
      e.hidden = !0;
      let a = e.querySelector(`h2`);
      ((a.textContent = i), (a.style.fontSize = `min(` + 71 / Math.max(4, i.length) + `vw,17vh)`));
      let o = t(r + 1) + ` / ` + K.room.labels[r],
        s = document.createElement(`small`);
      return (
        (s.textContent = K.work.title + `   ·   ` + o),
        e.prepend(s),
        Y.add(new Option(o, String(n))),
        ig(K.r, K.id, r)
      );
    }),
    X = c_
      ? 0
      : Math.max(
          0,
          q.findIndex((e) => `#` + e.id === location.hash),
        ),
    n1 = performance.now(),
    r1 = 0.46,
    i1 = 0,
    a1 = !1,
    o1 = -2e3,
    Z = X;
  function s1() {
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
  (s1(), addEventListener(`resize`, s1));
  function Q(e) {
    c_ ||
      e < 0 ||
      e >= q.length ||
      e === X ||
      ((q[Z].hidden = !0),
      (Z = X),
      (X = e),
      (o1 = performance.now()),
      (Y.value = String(e)),
      (location.hash = q[e].id));
  }
  if (!c_) {
    document.body.append(e1);
    let e = (e, t) => {
      let n = document.createElement(`button`);
      return ((n.textContent = e), (n.onclick = t), e1.append(n), n);
    };
    (e(`←`, () => Q(X - 1)),
      e1.append(Y),
      (Y.value = String(X)),
      (Y.onchange = () => Q(+Y.value)),
      e(`→`, () => Q(X + 1)));
    let t = e(`Pause`, () => {
        ((a1 = !a1), (t.textContent = a1 ? `Play` : `Pause`));
      }),
      n = 0,
      r = 0,
      i = 0;
    (addEventListener(
      `wheel`,
      (e) => {
        if (e.ctrlKey || e.target === Y || performance.now() - o1 < 670) return;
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
    !s_.matches && !a1 && (i1 = (e.clientX / innerWidth - 0.5) * 0.65);
  });
  var $ = document.createElement(`canvas`);
  c_ || J.after($);
  function c1(e) {
    (!a1 && !s_.matches && (r1 += Math.min(50, e - n1) * 49e-5), (n1 = e));
    let t = s_.matches ? 1 : Math.min(1, (e - o1) / 1750),
      n = t * t * (3 - 2 * t),
      r = (e, t) => r_(e, { id: t1[t], time: r1, tilt: i1, seed: K.work.v, chapter: d_(t) });
    r(u_, X);
    let i = q[X];
    ((i.hidden = !1),
      (i.style.opacity = String(n)),
      (i.style.transform = `translateY(` + (1 - n) * 7 + `vh)`),
      n < 1
        ? (($.width !== J.width || $.height !== J.height) &&
            (($.width = J.width), ($.height = J.height)),
          r($.getContext(`2d`), Z),
          ($.hidden = !1),
          ($.style.clipPath = og(ag(K.r, K.id, Math.min(X, Z)), n, !1).mask),
          (q[Z].style.opacity = String(1 - n)),
          (q[Z].style.transform = `translateY(` + -n * 7 + `vh)`))
        : (($.hidden = !0), Z !== X && (q[Z].hidden = !0)),
      (document.body.dataset.chapter = String(d_(X) + 1)),
      requestAnimationFrame(c1));
  }
  requestAnimationFrame(c1);
})();
