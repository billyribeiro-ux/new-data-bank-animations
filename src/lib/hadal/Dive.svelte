<script lang="ts">
  import { railMotion } from "../rail";
  import { saveFile } from "../catalog";
  import {
    type Site,
    perWork,
    labels,
    traits,
    lights,
    sites,
    currents,
    two,
    link,
  } from "./catalog";
  import { cut, shot, travel, typeMove } from "./motion";
  import View from "./View.svelte";
  import { paint } from "./ocean";
  let { site, pin }: { site: Site; pin: number } = $props();
  let rail: HTMLDivElement;
  let pos = $state(0),
    time = $state(0.46),
    tilt = $state(0),
    paused = $state(false),
    quiet = $state(false);
  let trail = $state(1),
    beam = $state(0),
    zoom = $state(100),
    pace = $state(100),
    focus = $state(1),
    sample = $state(160),
    note = $state(""),
    observer = $state("");
  const work = $derived(site.work),
    water = $derived(lights[site.light]),
    brief = $derived(site.brief),
    locationName = $derived(sites[site.site]);
  const active = $derived(Math.round(pos)),
    base = $derived(Math.floor(pos)),
    p = $derived(pos - base),
    last = labels.length - 1;
  const frames = $derived(
    (p === 0 ? [base] : [base, base + 1]).map((i) => ({
      i,
      tr: travel(cut(site.id, base), p, i > base),
    })),
  );
  const go = railMotion({
    rail: () => rail,
    pin: () => pin,
    last,
    paused: () => paused,
    rate: 0.00047,
    frame: (value, dt, lean, reduce) => {
      pos = value;
      time += (dt * pace) / 100;
      tilt = lean;
      quiet = reduce;
    },
  });
  const tracks = ["Port", "Level", "Starboard"],
    beams = ["Low", "Soft", "Bright"],
    areas = ["Left", "Core", "Right"];
  const date = $derived(two(brief.hour) + ":" + two(brief.minutes));
  const headings = $derived([
    work.name,
    brief.name,
    locationName,
    site.depth + " m",
    work.family,
    "Form " + two(site.form + 1),
    water.name,
    currents[site.flow],
    two(site.school + 5),
    tracks[trail],
    beams[beam],
    zoom + "%",
    pace + "%",
    "Soundings",
    areas[focus],
    (sample / 100).toFixed(2) + " s",
    "Your note",
    "Sign the log",
    "Dive " + two(site.site + 1),
    "Still life",
    "Dive log",
    "Surface",
  ]);
  const notes = $derived([
    work.family + "  /  " + locationName,
    brief.cue,
    "The descent begins at " + date + ". Look past the drifting particles to the ridgeline.",
    "The last sunlight thins as we approach the ridge.",
    "First sighting of " + work.name + ".",
    traits[work.kind],
    "Two strands of light cross the animal’s skin.",
    "Follow the marine snow to read the direction of the water.",
    "Small swimmers hang in the current behind " + work.name + ".",
    "Bank the camera to follow the animal.",
    "Choose a light level for the field photograph.",
    "Frame the subject for your observation.",
    "Slow the movement to follow a single cycle.",
    "A trace of the simulated water column at " + locationName + ".",
    "Pick a region to illuminate in the photograph.",
    "Scrub the photograph to choose an instant.",
    brief.cue,
    "Credit the observer on the image.",
    note.trim() || brief.cue,
    "Save the frame from Time sample as a 2400 × 1600 image.",
    "Save the record and links to all 22 observations.",
    "Your expedition ends at " + locationName + ".",
  ]);
  const observerName = $derived(observer.trim() || "Hadal Observatory");
  function frame(i: number) {
    const locked = i === 15;
    return {
      id: shot(site.id, i),
      seed: work.variant,
      chapter: i,
      time: locked ? sample / 100 : time + (i - pos) * 1.25,
      side: [2, 5, 7, 9, 12, 14, 17, 20].includes(i) ? -1 : 1,
      tilt: locked ? 0 : tilt,
      track: (trail - 1) * 0.46,
      zoom: (zoom / 100) * ([4, 5, 6, 12].includes(i) ? 1.34 : i === 8 ? 0.67 : 1),
      beam,
      focus: focus - 1,
    };
  }
  function record() {
    return {
      url: link(site.id),
      specimen: work.name,
      location: locationName,
      date,
      depth: site.depth,
      observer: observerName,
      note: note.trim(),
      pace,
      photo: { ...frame(15), side: 0 },
      sections: labels.map((label, i) => ({
        label,
        url: link(site.id, i),
        motion: shot(site.id, i),
        transition: i === last ? null : cut(site.id, i),
      })),
    };
  }
  function photo() {
    const canvas = document.createElement("canvas");
    canvas.width = 2400;
    canvas.height = 1600;
    const ctx = canvas.getContext("2d")!;
    paint(ctx, record().photo);
    ctx.strokeStyle = "#ffffff70";
    ctx.lineWidth = 2;
    ctx.strokeRect(54, 54, 2292, 1492);
    ctx.fillStyle = "#ffffff";
    ctx.font = '142px "Instrument Serif",serif';
    ctx.fillText(work.name, 115, 1390);
    ctx.font = '34px "Space Mono",monospace';
    ctx.fillText(
      locationName + "   /   " + site.depth + " m   /   " + date + "   /   " + observerName,
      120,
      1471,
      2100,
    );
    const a = document.createElement("a");
    a.download = work.slug + ".png";
    a.href = canvas.toDataURL();
    a.click();
  }
  function trace(i: number) {
    return Array.from({ length: 88 }, (_, k) =>
      [k * 3, 24 + (i === 3 ? (19 * k) / 87 - 10 : 0) + sinus(k, i)].join(","),
    ).join(" ");
  }
  function sinus(k: number, i: number) {
    return (
      Math.sin(k * 0.18 + site.site) * 6 +
      Math.cos(k * 0.36 + site.flow) * 3 +
      (i === 13 ? Math.sin(k * 0.9 + time) * 7 : 0)
    );
  }
</script>

<div bind:this={rail} style:height={pin >= 0 ? "100dvh" : "2200dvh"} aria-hidden="true"></div>
<main data-hadal={site.id} data-active={active} style:--glow={water.glow}>
  {#each frames as { i, tr } (i)}
    <section
      data-scene={i}
      aria-label={labels[i]}
      inert={i !== active}
      class={{ reverse: frame(i).side < 0, hero: i === 0 || i === 21 }}
      style:clip-path={tr.mask}
    >
      <div class="water" style:transform={tr.art}><View frame={frame(i)} /></div>
      <div class="shade"></div>
      <div class="info" style:opacity={tr.alpha}>
        <small>
          <i></i
          >{i === 0
            ? "Specimen " + two(Math.floor(site.id / perWork) + 1)
            : two(i + 1) + " / " + labels[i]}
        </small>
        <h1 aria-label={headings[i]} style:--n={Math.max(5, headings[i].length)}>
          {#each Array.from(headings[i]) as ch, j (j)}
            <span aria-hidden="true" style:transform={typeMove(tr, j, headings[i].length)}>
              {ch === " " ? "\u00a0" : ch}
            </span>
          {/each}
        </h1>
        <p>{notes[i]}</p>
        <div class="tools">
          {#if i === 0}
            <small>{date} &nbsp; · &nbsp; {site.depth} m</small>
          {:else if i === 3 || i === 13}
            <svg viewBox="0 0 264 52" role="img" aria-label="Simulated depth trace">
              <polyline points={trace(i)} fill="none" stroke="currentColor" />
            </svg>
          {:else if i === 6}
            {#each [water.glow, water.tip] as color (color)}
              <small><b style:background={color}></b>{color}</small>
            {/each}
          {:else if i === 9 || i === 10 || i === 14}
            {#each i === 9 ? tracks : i === 10 ? beams : areas as choice, j (choice)}
              <button
                aria-pressed={(i === 9 ? trail : i === 10 ? beam : focus) === j}
                onclick={() => {
                  if (i === 9) trail = j;
                  else if (i === 10) beam = j;
                  else focus = j;
                }}
              >
                {choice}
              </button>
            {/each}
          {:else if i === 11}
            <input type="range" min="60" max="165" aria-label="Zoom" bind:value={zoom} />
          {:else if i === 12}
            <input type="range" min="20" max="175" aria-label="Speed" bind:value={pace} />
          {:else if i === 15}
            <input type="range" min="0" max="1400" aria-label="Time sample" bind:value={sample} />
          {:else if i === 16}
            <input
              placeholder="What did you see?"
              aria-label="Field note"
              maxlength="72"
              bind:value={note}
            />
          {:else if i === 17}
            <input
              placeholder="Your name"
              aria-label="Observer"
              maxlength="24"
              bind:value={observer}
            />
          {:else if i === 18}
            <small>{work.name} / {site.depth} m<br />{observerName}</small>
          {:else if i === 19}
            <button onclick={photo}>Save PNG ↓</button>
          {:else if i === 20}
            <button
              onclick={() =>
                saveFile(work.slug + ".json", JSON.stringify(record(), null, 2), "application/json")
              }
            >
              Save JSON ↓
            </button>
          {:else if i === 21}
            <a href="/hadal/">Dive again ↗</a><a href="/sections/?bank=hadal">Sections ↗</a>
          {:else}
            <a
              href={
                "/hadal/lab/?m=" +
                shot(site.id, i) +
                "&c=" +
                cut(site.id, i) +
                "&seed=" +
                work.variant
              }
            >
              Motion lab ↗
            </a>
          {/if}
        </div>
      </div>
      <div
        class="veil"
        style:background={tr.pattern + ", " + tr.flare}
        style:opacity={tr.strength}
      ></div>
    </section>
  {/each}
  {#if pin < 0}
    <nav>
      <a href="/hadal/"><em>◎</em> Hadal</a><select
        aria-label="Chapter"
        value={active}
        onchange={(e) => go(+e.currentTarget.value)}
      >
        {#each labels as name, i (name)}<option value={i}>{two(i + 1)} / {name}</option>{/each}
      </select>
      {#if !quiet}
        <button onclick={() => (paused = !paused)}>{paused ? "Play" : "Pause"}</button>
      {/if}
    </nav>
    <footer>
      <button disabled={active === 0} onclick={() => go(active - 1)}>↑ Back</button>
      <div class="gauge">
        {#each labels as label, j (label)}
          <i style:background={pos + 0.5 >= j ? "var(--glow)" : "#ffffff52"}></i>
        {/each}
      </div>
      <button onclick={() => go(active === last ? 0 : active + 1)}>
        {active === last ? "Restart ↑" : active ? "Next ↓" : "Scroll to dive ↓"}
      </button>
    </footer>
  {/if}
</main>

<style>
  main,
  section,
  .water,
  .shade,
  .veil {
    position: fixed;
    inset: 0;
    overflow: hidden;
  }
  main,
  section {
    color: #f4fcff;
    background: #030e1c;
  }
  .shade {
    background:
      linear-gradient(90deg, #010916c2, transparent 63%),
      linear-gradient(#0005, transparent 22%, transparent 75%, #01081199);
  }
  .reverse .shade {
    transform: scaleX(-1);
  }
  .veil {
    pointer-events: none;
  }
  .info {
    position: absolute;
    left: 7%;
    top: 50%;
    width: 39%;
    transform: translateY(-50%);
    text-shadow: 0 2px 15px #020a13aa;
  }
  .reverse .info {
    left: 56%;
  }
  small,
  nav,
  footer {
    font: clamp(12px, 1vw, 16px)/1.5 var(--mono);
  }
  small {
    display: flex;
    align-items: center;
    gap: 11px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    overflow-wrap: anywhere;
  }
  small i,
  b {
    width: 8px;
    height: 8px;
    display: inline-block;
    background: var(--glow);
    border-radius: 50%;
    box-shadow: 0 0 15px var(--glow);
  }
  b {
    width: 24px;
    height: 24px;
    box-shadow: none;
  }
  h1 {
    font: 400 min(calc(73vw / var(--n)), 18dvh)/0.99 var(--serif);
    letter-spacing: -0.035em;
    white-space: nowrap;
    margin: 2vh 0;
  }
  .hero h1 {
    font-size: min(calc(86vw / var(--n)), 25dvh);
  }
  h1 span {
    display: inline-block;
  }
  p {
    max-width: 32ch;
    line-height: 1.43;
    overflow-wrap: anywhere;
  }
  .tools {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 3.5vh;
  }
  .tools :is(a, button, input) {
    border: 1px solid #ffffff6b;
    padding: 0 16px;
    border-radius: 28px;
    color: white;
    font-size: 14px;
    background: #00101d55;
  }
  .tools input {
    width: 95%;
    accent-color: var(--glow);
  }
  .tools input[type="range"] {
    padding: 0;
    border: none;
    background: none;
  }
  .tools input::placeholder {
    color: white;
  }
  .tools :is(a:hover, button:hover, button[aria-pressed="true"]) {
    color: #020d18;
    background: var(--glow);
    text-shadow: none;
  }
  svg {
    width: 80%;
    max-height: 60px;
    color: var(--glow);
  }
  nav,
  footer {
    position: absolute;
    inset: 0 5% auto;
    height: 11%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid #fff3;
  }
  nav a {
    font: normal clamp(25px, 2.7vw, 50px) var(--serif);
    gap: 8px;
  }
  em {
    color: var(--glow);
    font-style: normal;
  }
  nav select {
    font: inherit;
    background: none;
    color: white;
    border: none;
    max-width: 50%;
  }
  option {
    color: #0a1624;
    background: white;
  }
  footer {
    inset: auto 5% 0;
    border: 0;
    border-top: 1px solid #fff3;
    gap: 3vw;
  }
  .gauge {
    display: flex;
    align-items: center;
    flex: 1;
    justify-content: center;
    gap: 1.25vw;
  }
  footer button {
    white-space: nowrap;
    flex: none;
  }
  .gauge {
    min-width: 0;
    overflow: hidden;
  }
  .gauge i {
    height: 7px;
    width: 2px;
  }
  .gauge i:nth-child(5n + 1) {
    height: 16px;
  }
  @media (max-aspect-ratio: 1/1) {
    .shade {
      background: linear-gradient(0deg, #010917 8%, #010917ac 39%, transparent 64%, #0005);
    }
    .info,
    .reverse .info {
      left: 7%;
      width: 86%;
      top: 69%;
    }
    h1,
    .hero h1 {
      font-size: min(calc(141vw / var(--n)), 10dvh);
      margin: 1.2vh 0;
    }
    p {
      font-size: clamp(14px, 2vh, 19px);
    }
    .tools {
      margin-top: 1.5vh;
    }
    .tools :is(a, button) {
      padding: 0 10px;
    }
    small {
      letter-spacing: 0.025em;
    }
  }
  @media (max-height: 560px) {
    h1,
    .hero h1 {
      margin: 1vh 0;
      font-size: min(calc(67vw / var(--n)), 14dvh);
    }
    .tools {
      margin-top: 1vh;
    }
    p {
      font-size: 13px;
    }
  }
</style>
