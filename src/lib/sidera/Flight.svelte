<script lang="ts">
  import { railMotion } from "../rail";
  import { saveFile } from "../catalog";
  import {
    type Site,
    labels,
    traits,
    stars,
    sectors,
    moons,
    belts,
    options,
    perWork,
    two,
    link,
  } from "./catalog";
  import { shot, cut, travel, typeMove } from "./motion";
  import { paint } from "./space";
  import View from "./View.svelte";
  let { site, pin }: { site: Site; pin: number } = $props();
  let rail: HTMLDivElement;
  let pos = $state(0),
    time = $state(0.46),
    tilt = $state(0),
    paused = $state(false),
    quiet = $state(false);
  let roll = $state(1),
    view = $state(1),
    zoom = $state(100),
    exposure = $state(0),
    pace = $state(100),
    still = $state(190),
    note = $state(""),
    by = $state(""),
    overlay = $state(true);
  const work = $derived(site.work),
    light = $derived(stars[site.star]),
    sector = $derived(sectors[site.sector]),
    brief = $derived(site.brief),
    observer = $derived(by.trim() || "Sidera Observatory");
  const last = labels.length - 1,
    active = $derived(Math.round(pos)),
    base = $derived(Math.floor(pos)),
    p = $derived(pos - base);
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
    rate: 0.00046,
    frame: (value, delta, lean, reduce) => {
      pos = value;
      time += (delta * pace) / 100;
      tilt = lean;
      quiet = reduce;
    },
  });
  const rolls = ["West", "Level", "East"],
    angles = ["Dawn", "Noon", "Dusk"];
  const heads = $derived([
    work.name,
    brief.name,
    sector,
    light.name,
    work.family,
    "Terrain",
    options[1][site.axis],
    site.day + " hours",
    belts[site.rings],
    moons[site.moon],
    String(80 + 14 * site.dust),
    rolls[roll],
    angles[view],
    zoom + "%",
    exposure > 0 ? "+" + exposure : String(exposure),
    pace + "%",
    "Spectrum",
    (still / 100).toFixed(2) + " s",
    "Field note",
    "Call sign",
    "Orbit " + two(site.sector + 1),
    "Still image",
    "Flight log",
    "Home",
  ]);
  const notes = $derived([
    work.family + "   /   " + sector + " sector",
    brief.cue,
    "Flight window of " + brief.window + " minutes aboard " + brief.crew + ".",
    "The host star casts a pale line along the horizon.",
    "A closer look at " + work.name + ".",
    traits[work.kind],
    "The angle between the equator and our field of view.",
    "One full turn on " + work.name + ".",
    "Several thin bands of dust share an orbital plane.",
    "Follow the satellite across the face of the planet.",
    "Rock fragments crossing the ring system.",
    "Bank the telescope to frame the orbit.",
    "Choose which edge catches the light.",
    "Move closer to the surface or pull back to see the outer rings.",
    "Adjust the brightness of the surface.",
    "Set the speed of the flyby.",
    "A colour study of " + light.name.toLowerCase() + " light.",
    "Scrub the survey and choose a moment for the print.",
    brief.cue,
    "Sign the print and the expedition record.",
    note.trim() || brief.cue,
    "Save the survey frame as a 2400 × 1600 print.",
    "Download your observations and all 24 chapter links.",
    "Mission complete. Explore another system.",
  ]);
  function frame(i: number) {
    const close = [4, 5, 6, 8, 14].includes(i),
      locked = i === 17;
    return {
      id: shot(site.id, i),
      seed: work.variant,
      time: locked ? still / 100 : time + (i - pos) * 1.4,
      tilt: locked ? 0 : tilt,
      chapter: i,
      side: [2, 5, 7, 9, 11, 14, 16, 19, 21].includes(i) ? -1 : 1,
      bank: (roll - 1) * 0.59,
      view: view - 1,
      exposure,
      zoom: (zoom / 100) * (close ? 1.64 : [2, 9, 10].includes(i) ? 0.74 : 1),
      overlay: i === 17 ? overlay : [2, 6, 7, 11, 13, 16].includes(i),
    };
  }
  function record() {
    return {
      url: link(site.id),
      world: work.name,
      observer,
      sector,
      brief,
      pace,
      note: note.trim(),
      photo: { ...frame(17), side: 0 },
      sections: labels.map((label, i) => ({
        label,
        url: link(site.id, i),
        motion: shot(site.id, i),
        transition: i === last ? null : cut(site.id, i),
      })),
    };
  }
  function photo() {
    const cv = document.createElement("canvas");
    cv.width = 2400;
    cv.height = 1600;
    const c = cv.getContext("2d")!;
    paint(c, record().photo);
    c.strokeStyle = "#fff8";
    c.lineWidth = 2;
    c.strokeRect(58, 58, 2284, 1484);
    c.fillStyle = light.high;
    c.font = '40px "Space Mono",monospace';
    c.fillText("✴  SIDERA    /    " + sector.toUpperCase(), 120, 156);
    c.fillStyle = "#fff";
    c.font = '140px "Archivo Black",sans-serif';
    c.fillText(work.name.toUpperCase(), 112, 1450, 1150);
    c.font = '36px "Space Mono",monospace';
    c.textAlign = "right";
    c.fillText(observer, 2280, 1450, 900);
    const a = document.createElement("a");
    a.href = cv.toDataURL();
    a.download = work.slug + ".png";
    a.click();
  }
</script>

<div bind:this={rail} aria-hidden="true" style:height={pin >= 0 ? "100dvh" : "2400dvh"}></div>
<main
  data-sidera={site.id}
  data-active={active}
  style:--accent={light.high}
  style:--sun={light.glow}
>
  {#each frames as { i, tr } (i)}
    <section
      aria-label={labels[i]}
      inert={i !== active}
      data-scene={i}
      style:clip-path={tr.mask}
      class={{
        reverse: frame(i).side < 0,
        hero: i === 0 || i === 23,
        macro: [4, 5, 6, 8].includes(i),
      }}
    >
      <div class="space" style:transform={tr.art}><View frame={frame(i)} /></div>
      <div class="shade"></div>
      <div class="info" style:opacity={tr.alpha}>
        <small>
          <i></i
          >{i === 0
            ? "World " + String(Math.floor(site.id / perWork) + 1).padStart(3, "0")
            : two(i + 1) + "   /   " + labels[i]}
        </small>
        <h1 aria-label={heads[i]} style:--n={Math.max(5, heads[i].length)}>
          {#each Array.from(heads[i]) as ch, j (j)}
            <span aria-hidden="true" style:transform={typeMove(tr, j, heads[i].length)}>
              {ch === " " ? "\u00a0" : ch}
            </span>
          {/each}
        </h1>
        <p>{notes[i]}</p>
        <div class="tools">
          {#if i === 0}
            <small>◌ &nbsp; {options[1][site.axis]} &nbsp; &nbsp; ◷ &nbsp; {site.day} h</small>
          {:else if i === 2}
            <svg viewBox="0 0 300 74" aria-label="Flight path" role="img">
              <path
                d="M8 51 Q118 -34 287 58"
                fill="none"
                stroke="currentColor"
                stroke-dasharray="4 4"
              />
              {#each Array.from({ length: 6 }, (_, j) => j / 5) as u, j (j)}
                <circle
                  cx={8 + 220 * u + 59 * u * u}
                  cy={51 - 170 * u + 177 * u * u}
                  r={site.sector % 6 === j ? 7 : 3}
                  fill={site.sector % 6 === j ? "var(--sun)" : "white"}
                />
              {/each}
            </svg>
          {:else if i === 3 || i === 16}
            <div
              class="spectrum"
              style:background={
                "linear-gradient(90deg," + light.base + "," + light.glow + "," + light.high + ")"
              }
            ></div>
            <small>{light.glow} &nbsp; → &nbsp; {light.high}</small>
          {:else if i === 11 || i === 12}
            {#each i === 11 ? rolls : angles as label, j (label)}
              <button
                aria-pressed={(i === 11 ? roll : view) === j}
                onclick={() => {
                  if (i === 11) roll = j;
                  else view = j;
                }}
              >
                {label}
              </button>
            {/each}
          {:else if i === 13}
            <input aria-label="Zoom" type="range" min="55" max="165" bind:value={zoom} />
          {:else if i === 14}
            <input aria-label="Exposure" type="range" min="-3" max="4" bind:value={exposure} />
          {:else if i === 15}
            <input aria-label="Speed" type="range" min="15" max="200" bind:value={pace} />
          {:else if i === 17}
            <input
              aria-label="Survey time"
              type="range"
              min="0"
              max="2000"
              bind:value={still}
            /><button aria-pressed={overlay} onclick={() => (overlay = !overlay)}>
              Guide ring
            </button>
          {:else if i === 18}
            <input
              aria-label="Observation"
              placeholder="What did you see?"
              maxlength="68"
              bind:value={note}
            />
          {:else if i === 19}
            <input
              aria-label="Call sign"
              placeholder="Observer name"
              maxlength="24"
              bind:value={by}
            />
          {:else if i === 20}
            <small>{observer} / {work.name}<br />{brief.crew} · {zoom}% · {rolls[roll]}</small>
          {:else if i === 21}
            <button onclick={photo}>Save PNG ↓</button>
          {:else if i === 22}
            <button
              onclick={() =>
                saveFile(work.slug + ".json", JSON.stringify(record(), null, 2), "application/json")
              }
            >
              Save JSON ↓
            </button>
          {:else if i === 23}
            <a href="/sidera/">Atlas ↗</a><a href="/sections/?bank=sidera">Sections ↗</a>
          {:else}
            <a
              href={
                "/sidera/lab/?m=" +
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
        style:background={tr.pattern + ", " + tr.flare + ", " + tr.streak}
        style:opacity={tr.strength}
      ></div>
    </section>
  {/each}
  {#if pin < 0}
    <nav>
      <a href="/sidera/"><em>✴</em> SIDERA</a><select
        value={active}
        aria-label="Chapter"
        onchange={(e) => go(+e.currentTarget.value)}
      >
        {#each labels as label, j (label)}<option value={j}>{two(j + 1)} / {label}</option>{/each}
      </select>
      {#if !quiet}
        <button onclick={() => (paused = !paused)}>{paused ? "Play" : "Pause"}</button>
      {/if}
    </nav>
    <footer>
      <button disabled={!active} onclick={() => go(active - 1)}>↑ Back</button>
      <div class="route"><div style:width={((pos + 1) / 24) * 100 + "%"}></div></div>
      <button onclick={() => go(active === last ? 0 : active + 1)}>
        {active === last ? "Restart ↑" : active ? "Next ↓" : "Scroll to launch ↓"}
      </button>
    </footer>
  {/if}
</main>

<style>
  main,
  section,
  .space,
  .shade,
  .veil {
    position: fixed;
    inset: 0;
    overflow: hidden;
  }
  main,
  section {
    background: #060710;
    color: #fffbf2;
  }
  .shade {
    background:
      linear-gradient(90deg, #06050dbc, transparent 60%),
      linear-gradient(#03051366, transparent 23%, transparent 76%, #02041388);
  }
  .reverse .shade {
    transform: scaleX(-1);
  }
  .veil {
    pointer-events: none;
  }
  .info {
    position: absolute;
    left: 6%;
    width: 39%;
    top: 51%;
    transform: translateY(-50%);
    text-shadow: 0 2px 18px #03050d;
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
    gap: 13px;
    letter-spacing: 0.09em;
    text-transform: uppercase;
    overflow-wrap: anywhere;
    color: var(--accent);
  }
  i {
    width: 10px;
    height: 10px;
    display: block;
    border-radius: 100%;
    background: var(--sun);
    box-shadow: 0 0 12px var(--sun);
  }
  h1 {
    font: 700 min(calc(73vw / var(--n)), 20dvh)/0.96 "Barlow Condensed";
    text-transform: uppercase;
    letter-spacing: -0.03em;
    white-space: nowrap;
    margin: 2.6vh 0;
  }
  .hero h1 {
    font: 400 min(calc(53vw / var(--n)), 18dvh)/0.96 "Archivo Black";
    letter-spacing: -0.072em;
  }
  .macro h1 {
    font: italic 400 min(calc(74vw / var(--n)), 18dvh)/0.96 var(--serif);
    text-transform: none;
  }
  h1 span {
    display: inline-block;
  }
  p {
    max-width: 32ch;
    overflow-wrap: anywhere;
  }
  .tools {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-top: 3.4vh;
  }
  .tools :is(a, button, input) {
    padding: 0 16px;
    border: 1px solid #fff8;
    background: #0c081865;
    border-radius: 4px;
    font-size: 14px;
    color: white;
  }
  .tools input {
    width: 94%;
    accent-color: var(--sun);
  }
  .tools input[type="range"] {
    border: none;
    padding: 0;
    background: transparent;
  }
  .tools input::placeholder {
    color: #fff;
  }
  .tools :is(a:hover, button:hover, button[aria-pressed="true"]) {
    background: var(--accent);
    color: #060611;
    text-shadow: none;
  }
  .spectrum {
    width: 82%;
    height: 24px;
  }
  svg {
    width: 75%;
    max-height: 70px;
  }
  nav,
  footer {
    position: absolute;
    inset: 0 5% auto;
    height: 11%;
    display: flex;
    gap: 2vw;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid #fff3;
  }
  nav a {
    font: 400 clamp(14px, 1.8vw, 29px) "Archivo Black";
    gap: 0.5em;
    letter-spacing: 0.03em;
  }
  em {
    font: normal 1.62em sans-serif;
    color: var(--sun);
  }
  nav select {
    max-width: 48%;
    color: inherit;
    background: transparent;
    border: none;
    font: inherit;
  }
  option {
    color: #161625;
    background: white;
  }
  footer {
    inset: auto 5% 0;
    border: 0;
    border-top: 1px solid #fff3;
    gap: 3vw;
  }
  footer button {
    white-space: nowrap;
    flex: none;
  }
  .route {
    flex: 1;
    height: 2px;
    background: #ffffff38;
  }
  .route div {
    position: relative;
    height: 100%;
    background: var(--sun);
  }
  .route div::after {
    content: "";
    position: absolute;
    right: -4px;
    top: -3px;
    width: 8px;
    height: 8px;
    background: var(--sun);
    border-radius: 50%;
    box-shadow: 0 0 9px var(--sun);
  }
  @media (max-aspect-ratio: 1/1) {
    .shade {
      background: linear-gradient(0deg, #04050c 9%, #050611b5 40%, transparent 65%, #02030c55);
    }
    .info,
    .reverse .info {
      top: 69%;
      left: 7%;
      width: 86%;
    }
    h1,
    .macro h1,
    .hero h1 {
      font-size: min(calc(137vw / var(--n)), 10dvh);
      margin: 1vh 0;
    }
    .hero h1 {
      font-size: min(calc(107vw / var(--n)), 10dvh);
    }
    p {
      font-size: clamp(13px, 2vh, 18px);
      line-height: 1.36;
    }
    .tools {
      margin-top: 1.4vh;
      gap: 4px;
    }
    .tools :is(button, a) {
      padding: 0 12px;
    }
    small {
      letter-spacing: 0.025em;
    }
  }
  @media (max-height: 680px) {
    h1,
    .macro h1,
    .hero h1 {
      font-size: min(calc(59vw / var(--n)), 13dvh);
      margin: 1vh 0;
    }
    .tools {
      margin-top: 1vh;
    }
    p {
      font-size: 13px;
    }
    .tools input[type="range"] {
      min-height: 32px;
    }
  }
</style>
