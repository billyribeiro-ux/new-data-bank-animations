<script lang="ts">
  import { railMotion } from "../rail";
  import { saveFile } from "../catalog";
  import { type Site, worlds, link, two, options, inks, perWork } from "./catalog";
  import { shot, cut, travel, typeMove } from "./motion";
  import { paint } from "./render";
  import View from "./View.svelte";
  let { site, pin }: { site: Site; pin: number } = $props();
  const room = $derived(site.room),
    work = $derived(site.work),
    a = $derived(site.a),
    labels = $derived(room.labels),
    r = $derived(site.r);
  let rail: HTMLDivElement,
    pos = $state(0),
    time = $state(0.46),
    tilt = $state(0),
    paused = $state(false),
    quiet = $state(false);

  let rate = $state(100),
    zoom = $state(100),
    angle = $state(0),
    still = $state(2),
    cues = $state([2, 9, 16]),
    by = $state("");
  const active = $derived(Math.round(pos)),
    base = $derived(Math.floor(pos)),
    p = $derived(pos - base);
  const frames = $derived(
    (p === 0 ? [base] : [base, base + 1]).map((i) => ({
      i,
      tr: travel(cut(r, site.id, base), p, i > base),
    })),
  );
  const go = railMotion({
    rail: () => rail,
    pin: () => pin,
    last: 35,
    paused: () => paused,
    rate: 0.00039,
    frame: (n, delta, l, q) => {
      pos = n;
      time += (delta * rate) / 100;
      tilt = l;
      quiet = q;
    },
  });
  const next = $derived((site.d + 11) % 240),
    nextRoom = $derived((r + 1) % 6);

  const lines = $derived([
    room.name,
    work.title,
    work.family,
    ...labels.slice(3, 6),
    inks[a[0]].name,
    ...options.slice(1, 16).map((q, i) => q[a[i + 1]]),
    rate + "%",
    zoom + "%",
    angle + "°",
    still.toFixed(1) + " s",
    ...cues.map((v) => v.toFixed(1) + " s"),
    "Three views",
    "Credit",
    "36 scenes",
    "Direct",
    room.works[next].title,
    worlds[nextRoom].name,
    "Cutaway",
  ]);
  const story = $derived([
    room.subject + " at " + work.title + ". Scroll to explore the model.",
    room.intro,
    "Plot " +
      two(work.v + 1) +
      " of the " +
      work.family +
      " series. Move the pointer to turn the board.",
    ...room.hints,
    "Look for the same accent on a roof and a moving vehicle.",
    "The walls rise above the edge of the terrain.",
    "Warm paper gives the small model its background.",
    "Fine marks break up the ground around the buildings.",
    "Read the white marks cut into the exposed earth.",
    "The direction of the light shifts the shadows across the plot.",
    "The scene keeps moving while the camera is still.",
    "Look for the first vehicle to enter the frame.",
    "From a higher angle you can see the spaces between the buildings.",
    "The same material takes two colours in sun and shade.",
    "The grid turns with the plan. Follow the two edges of the site.",
    "Watch where the base meets the shadow.",
    "A slow camera move brings the far corner into view.",
    "Watch the roof lift clear of the line of windows.",
    "Follow the markings down the central street.",
    "Small flecks of colour fall across the model.",
    "Set the speed of the moving parts.",
    "Choose how much of the model fits on the board.",
    "Turn the site to reveal another face.",
    "Pick a moment and save a cover image.",
    "Mark an early view of the model.",
    "Set a second frame for the centre of the board.",
    "Choose the closing view of your site.",
    "Save the three views as a 2400 × 1600 presentation board.",
    "Sign the project notes and download them as text.",
    "Save your selections and every standalone section URL.",
    "Scrub the outgoing transition in the motion lab.",
    "Carry this scheme across to another site.",
    "See the same plot in another district.",
    "Open a numbered plan and jump to an individual section.",
  ]);
  function frame(i: number) {
    const locked = i >= 25 && i <= 29;
    return {
      id: shot(r, site.id, i),
      time: locked ? (i >= 26 && i < 29 ? cues[i - 26] : still) : time + (i - pos) * 0.47,
      tilt: angle / 52 + (locked ? 0 : tilt),
      seed: work.v,
      chapter: i,
      zoom: zoom / 100,
    };
  }
  function notes() {
    saveFile(
      work.slug + ".txt",
      [
        room.name + " / " + work.title,
        by,
        room.intro,
        ...room.hints,
        "Cues (s) " + cues.join(" / "),
        "Scale " + zoom + "%",
        "Angle " + angle + "°",
        link(r, site.id),
      ].join("\n"),
      "text/plain",
    );
  }
  function save() {
    const rows = labels.map((label, i) => ({
      label,
      url: link(r, site.id, i),
      motion: shot(r, site.id, i),
      transition: i === 35 ? null : cut(r, site.id, i),
    }));
    saveFile(
      work.slug + ".json",
      JSON.stringify(
        { title: site.title, by, rate, zoom, angle, cues, photo: frame(25), sections: rows },
        null,
        2,
      ),
      "application/json",
    );
  }
  function print(strip: boolean) {
    const cv = document.createElement("canvas");
    cv.width = 2400;
    cv.height = 1600;
    const c = cv.getContext("2d")!;
    if (strip) {
      c.fillStyle = "#f3eada";
      c.fillRect(0, 0, 2400, 1600);
      const page = document.createElement("canvas");
      page.width = 768;
      page.height = 1080;
      const ctx = page.getContext("2d")!;
      c.fillStyle = "#172c35";
      c.font = "100px 'Instrument Serif',serif";
      c.fillText(room.name + "   /   " + work.title, 32, 158);
      c.font = "32px 'Space Mono',monospace";
      cues.forEach((sec, j) => {
        paint(ctx, frame(26 + j));
        c.drawImage(page, 32 + 784 * j, 240);
        c.fillText("0" + (j + 1) + "   /   " + sec.toFixed(1) + " s", 48 + 784 * j, 1370);
      });
      c.fillText(by || "CUTAWAY", 48, 1520);
    } else {
      paint(c, frame(25));
      c.fillStyle = "#172c35";
      c.font = "205px 'Instrument Serif',serif";
      c.fillText(room.name, 110, 750, 860);
      c.font = "44px 'Space Mono',monospace";
      c.fillText(work.title + " / " + still.toFixed(1) + "s", 120, 875, 820);
    }
    const dl = document.createElement("a");
    dl.href = cv.toDataURL();
    dl.download = work.slug + (strip ? "-board" : "-cover") + ".png";
    dl.click();
  }
</script>

<div bind:this={rail} aria-hidden="true" style:height={pin >= 0 ? "100dvh" : "3600dvh"}></div>
<main data-cutaway={String(site.id)} data-room={room.key} data-active={active}>
  {#each frames as { i, tr } (i)}
    <section aria-label={labels[i]} inert={active !== i} data-scene={i} style:clip-path={tr.mask}>
      <div class="vista" style:transform={tr.art}>
        <View frame={frame(i)} />
        {#if i === 29}
          <div style="position:absolute;inset:0;background:#f3eadaf5"></div>
          <div class="strip">
            {#each [26, 27, 28] as index}<View frame={frame(index)} />{/each}
          </div>
        {/if}
      </div>
      <div class="veil" style:opacity={tr.strength} style:background={tr.veil}></div>
      <div class="info" style:opacity={tr.alpha}>
        <small>FIG. {two(r + 1)} / {two(i + 1)} — {labels[i]}</small>
        <h1 aria-label={lines[i]} style:--n={Math.max(4, lines[i].length)}>
          {#each [...lines[i]] as ch, j}
            <span aria-hidden="true" style:transform={typeMove(tr, j, lines[i].length)}>
              {ch === " " ? " " : ch}
            </span>
          {/each}
        </h1>
        <p>{story[i]}</p>

        {#if i === 22}
          <input type="range" min="25" max="200" aria-label="Tempo" bind:value={rate} />
        {:else if i === 23}
          <input type="range" min="60" max="155" aria-label="Scale" bind:value={zoom} />
        {:else if i === 24}
          <input type="range" min="-90" max="90" aria-label="Viewpoint" bind:value={angle} />
        {:else if i === 25}
          <input
            type="range"
            min="0"
            max="20"
            step=".1"
            aria-label="Still"
            bind:value={still}
          /><button onclick={() => print(false)}>Save cover ↓</button>
        {:else if i >= 26 && i <= 28}
          <input
            type="range"
            min="0"
            max="20"
            step=".1"
            aria-label={labels[i]}
            bind:value={cues[i - 26]}
          />
        {:else if i === 29}
          <button onclick={() => print(true)}>Save board ↓</button>
        {:else if i === 30}
          <input maxlength="36" placeholder="Credit" aria-label="Credit" bind:value={by} /><button
            onclick={notes}
          >
            Notes ↓
          </button>
        {:else if i === 31}
          <button onclick={save}>Export JSON ↓</button>
        {:else if i === 32}
          <a
            href={
              "/cutaway/lab/?m=" +
              shot(r, site.id, i) +
              "&c=" +
              cut(r, site.id, i) +
              "&chapter=" +
              i +
              "&seed=" +
              work.v
            }
          >
            Motion lab ↗
          </a>
        {:else if i === 33}
          <a href={link(r, BigInt(next) * perWork + (site.id % perWork))}>Next site ↗</a>
        {:else if i === 34}
          <a href={link(nextRoom, site.id)}>Next district ↗</a>
        {:else if i === 35}
          <a href="/cutaway/plans/">Plan finder ↗</a>
        {/if}
      </div>
    </section>
  {/each}
  {#if pin < 0}
    <nav>
      <a href={"/cutaway/" + room.key + "/"}>◩ {room.name}</a><select
        aria-label="Chapter"
        value={active}
        onchange={(e) => go(Number(e.currentTarget.value))}
      >
        {#each labels as label, i}<option value={i}>{two(i + 1)} / {label}</option>{/each}
      </select><a href={"/sections/?bank=" + room.key + "&id=" + site.id + "&s=" + active}>
        Sections ↗
      </a>
    </nav>
    <footer>
      <button disabled={active === 0} onclick={() => go(active - 1)}>←</button>
      <div><b style:width={((pos + 1) / 36) * 100 + "%"}></b></div>
      <button disabled={quiet} onclick={() => (paused = !paused)}>
        {quiet ? "Still" : paused ? "Play" : "Pause"}
      </button><button disabled={active === 35} onclick={() => go(active + 1)}>→</button>
    </footer>
  {/if}
</main>

<style>
  main,
  section,
  .vista,
  .veil {
    position: fixed;
    inset: 0;
    overflow: hidden;
  }
  section,
  .vista,
  .veil {
    position: absolute;
  }
  main {
    color: #172c35;
    background: #fcf9ed;
    font:
      600 16px Manrope,
      sans-serif;
  }
  .veil {
    pointer-events: none;
  }
  nav,
  footer {
    position: absolute;
    display: flex;
    align-items: center;
    justify-content: space-between;
    left: 4vw;
    right: 4vw;
    gap: 2vw;
    top: 2vh;
    font: clamp(11px, 1.05vw, 18px) var(--mono);
  }
  nav {
    border-bottom: 1px solid #172c3532;
  }
  footer {
    top: auto;
    bottom: 0;
    pointer-events: auto;
  }
  footer div {
    flex: 1;
    height: 2px;
    background: #172c3536;
  }
  footer b {
    display: block;
    background: #172c35;
    height: 100%;
  }
  button,
  select,
  input {
    background: transparent;
    border: 0;
    accent-color: #172c35;
    color: inherit;
    font: inherit;
  }
  nav select {
    max-width: 43vw;
    text-align: center;
  }
  option {
    color: black;
    background: #fffce7;
  }
  .info {
    position: absolute;
    left: 4vw;
    top: 49%;
    transform: translateY(-50%);
    width: 41vw;
  }
  small,
  .info a,
  .info button,
  input {
    font: clamp(11px, 1.02vw, 18px) var(--mono);
    text-transform: uppercase;
    letter-spacing: 0.035em;
  }
  h1 {
    font:
      700 min(25vh, calc(71vw / var(--n)))/1 "Barlow Condensed",
      sans-serif;
    letter-spacing: -0.04em;
    margin: 0.12em 0 0.15em;
    text-transform: uppercase;
    white-space: nowrap;
  }
  [data-room="cove"] h1,
  [data-room="pines"] h1 {
    font: 400 min(22vh, calc(75vw / var(--n)))/1.09 var(--serif);
    text-transform: none;
    font-style: italic;
  }
  .info {
    isolation: isolate;
  }
  .info:before {
    content: "";
    display: block;
    width: 2.8rem;
    height: 0.4rem;
    margin-bottom: 1.8vh;
    background: #e7512e;
  }
  small {
    color: #8d361f;
  }
  .strip {
    position: absolute;
    left: 43%;
    width: 54%;
    height: 54%;
    top: 23%;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    grid-template-rows: minmax(0, 1fr);
    gap: 4px;
  }
  @media (max-aspect-ratio: 1/1) {
    .strip {
      top: 18%;
      left: 4%;
      width: 92%;
      height: 36%;
    }
  }
  .info button {
    display: block;
  }
  h1 span {
    display: inline-block;
  }
  p {
    font-size: clamp(15px, 1.3vw, 26px);
    line-height: 1.32;
    max-width: 35ch;
  }
  .info a,
  .info button,
  input {
    border-bottom: 2px solid;
    max-width: 100%;
    margin-top: 1.5vh;
  }
  input {
    cursor: text;
  }
  input::placeholder {
    color: #172c3599;
  }
  input[type="range"] {
    display: block;
    width: min(290px, 90%);
    cursor: pointer;
  }
  @media (max-aspect-ratio: 1/1) {
    .info {
      top: 74%;
      width: 91vw;
    }
    h1,
    [data-room] h1 {
      font-size: min(10.8vh, calc(130vw / var(--n))) !important;
    }
    p {
      font-size: clamp(13px, 1.9vh, 20px);
      max-width: 54ch;
    }
    nav {
      top: 0.4vh;
    }
    small,
    .info a,
    .info button,
    input {
      font-size: 11px;
      margin-top: 0;
    }
    footer {
      bottom: 0.4vh;
    }
    nav,
    footer {
      font-size: 11px;
    }
  }
  @media (max-height: 520px) {
    .info {
      top: 48%;
    }
    h1,
    [data-room] h1 {
      font-size: min(15vh, calc(57vw / var(--n))) !important;
    }
    nav {
      top: 0;
    }
    p {
      font-size: 13px;
    }
  }
  footer {
    padding: 0;
    height: 7dvh;
    color: #172c35;
  }
  @media (max-aspect-ratio: 1/1) and (max-height: 700px) {
    .info p {
      font-size: 12px;
    }
    .info input,
    .info a,
    .info button {
      min-height: 27px;
    }
  }
  @media (max-height: 700px) {
    .info:before {
      display: none;
    }
  }
  @media (min-aspect-ratio: 1/1) {
    .info:after {
      content: "";
      position: absolute;
      left: 0;
      top: calc(100% + 5vh);
      width: 13vw;
      height: 9px;
      background: repeating-linear-gradient(90deg, #20323c 0 2px, transparent 2px 1vw);
      border-bottom: 1px solid;
    }
  }
  @media (max-height: 600px) {
    .info:after {
      display: none;
    }
  }
</style>
