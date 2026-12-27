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
  let height = $state(100),
    zoom = $state(100),
    rate = $state(100),
    still = $state(2),
    note = $state(""),
    by = $state(""),
    clean = $state(false);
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
    last: 29,
    paused: () => paused,
    rate: 0.00047,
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
    work.title,
    room.subject,
    work.family,
    labels[3],
    options[1][a[1]],
    height + "%",
    labels[6],
    options[2][a[2]],
    inks[a[0]].name,
    options[5][a[5]],
    options[9][a[9]],
    options[3][a[3]],
    options[8][a[8]],
    options[6][a[6]],
    options[7][a[7]],
    zoom + "%",
    "Roll",
    rate + "%",
    "Air",
    "Wide open",
    "Field notes",
    "Observer",
    "Clear view",
    still.toFixed(1) + "s",
    "Postcard",
    "Shot list",
    "Direct",
    room.works[next].title,
    worlds[nextRoom].name,
    "Afterlight",
  ]);
  const story = $derived([
    room.intro,
    "A field journal from " + work.title + ". " + options[10][a[10]] + ".",
    "Follow the bearing until the horizon turns.",
    [
      "Catch the red light running along the edge.",
      "Look for the triangle of the sail.",
      "Look for the sharp light on the eastern face.",
      "Watch the trees slide past one another.",
      "Find the lit rooms above the skyline.",
      "Follow one small moon around the ring.",
    ][r],
    "Watch the line between sky and ground.",
    "Change the silhouette.",
    "Detail level " + (a[4] + 1) + " of 32.",
    "The light changes long before the sun moves.",
    "Three colours hold the landscape together.",
    "A low sun. A longer shadow.",
    "Small movements in the foreground reveal distance.",
    "Look beyond the first layer.",
    "Stay with the moving horizon.",
    "The path changes with the angle of approach.",
    "An offset brings a different moment into view.",
    "Move closer or pull back.",
    "A slow roll across the frame.",
    "Set the speed of the journey.",
    "Watch the light thin at the edges.",
    "A last wide shot before the journal.",
    "Leave a line for the print.",
    "Sign the postcard.",
    "Take a moment with the landscape.",
    "Choose the instant to print.",
    "Print the still from chapter 24 at 2400 × 1600.",
    "Save all 30 section links and motion settings.",
    "Change the camera and transition in the lab.",
    "Keep these settings at the next location.",
    "Take this weather into a different world.",
    "Six journeys through imagined places.",
  ]);
  function frame(i: number) {
    return {
      id: shot(r, site.id, i),
      time: i === 23 || i === 24 ? still : time + (i - pos) * 0.71,
      tilt: i === 23 || i === 24 ? 0 : tilt,
      seed: work.v,
      chapter: i,
      height: height / 100,
      zoom: (zoom / 100) * ([3, 6, 9, 13, 16].includes(i) ? 1.19 : 1),
    };
  }
  function save() {
    const rows = labels.map((label, i) => ({
      label,
      url: link(r, site.id, i),
      motion: shot(r, site.id, i),
      transition: i === 29 ? null : cut(r, site.id, i),
    }));
    saveFile(
      room.key + "-" + work.slug + ".json",
      JSON.stringify(
        { title: site.title, by, note, height, zoom, rate, photo: frame(23), sections: rows },
        null,
        2,
      ),
      "application/json",
    );
  }
  function print() {
    const cv = document.createElement("canvas");
    cv.width = 2400;
    cv.height = 1600;
    const c = cv.getContext("2d")!;
    paint(c, frame(23));
    c.fillStyle = "#fcf4da";
    c.font = 'italic 185px "Instrument Serif",serif';
    c.fillText(work.title, 100, 1330, 1600);
    c.font = '40px "Space Mono",monospace';
    c.fillText(note.trim() || room.subject, 110, 1450, 1550);
    c.textAlign = "right";
    c.fillText(by.trim() || "Afterlight", 2290, 1450, 550);
    const a = document.createElement("a");
    a.href = cv.toDataURL();
    a.download = work.slug + ".png";
    a.click();
  }
</script>

<div bind:this={rail} aria-hidden="true" style:height={pin >= 0 ? "100dvh" : "3000dvh"}></div>
<main
  data-afterlight={String(site.id)}
  data-room={room.key}
  data-active={active}
  style:--tone={inks[a[0]].high}
>
  {#each frames as { i, tr } (i)}
    <section
      aria-label={labels[i]}
      inert={active !== i}
      data-scene={i}
      style:clip-path={tr.mask}
      class={{
        reverse: i % 5 === 2 || i % 5 === 4,
        center: i % 5 === 1 || i === 29,
        display: i === 0 || i === 29,
      }}
    >
      <div class="vista" style:transform={tr.art}>
        <View frame={frame(i)} />
      </div>
      <div class="veil" style:background={tr.veil} style:opacity={tr.strength}></div>
      <div class="info" style:opacity={tr.alpha}>
        {#if i !== 22 || !clean}
          <small>{two(i + 1)} / {labels[i]} &nbsp; · &nbsp; {room.name}</small>
          <h1 aria-label={lines[i]} style:--len={Math.max(5, lines[i].length)}>
            {#each [...lines[i]] as ch, j}
              <span aria-hidden="true" style:transform={typeMove(tr, j, lines[i].length)}>
                {ch === " " ? " " : ch}
              </span>
            {/each}
          </h1>
          <p>{story[i]}</p>
        {/if}
        {#if i === 5}
          <input aria-label={labels[i]} type="range" min="55" max="145" bind:value={height} />
        {:else if i === 8}
          <div class="chips">
            {#each [inks[a[0]].base, inks[a[0]].glow, inks[a[0]].high] as col}
              <i style:background={col}></i>
            {/each}
          </div>
        {:else if i === 15}
          <input aria-label="Zoom" type="range" min="100" max="180" bind:value={zoom} />
        {:else if i === 17}
          <input aria-label="Speed" type="range" min="25" max="200" bind:value={rate} />
        {:else if i === 20}
          <input
            aria-label="Note"
            placeholder="A line for the print"
            maxlength="60"
            bind:value={note}
          />
        {:else if i === 21}
          <input aria-label="Signature" placeholder="Name" maxlength="25" bind:value={by} />
        {:else if i === 22}
          <button onclick={() => (clean = !clean)}>{clean ? "Show type" : "Hide type"}</button>
        {:else if i === 23}
          <input
            type="range"
            aria-label="Still time"
            min="0"
            max="20"
            step=".1"
            bind:value={still}
          />
        {:else if i === 24}
          <button onclick={print}>Save PNG ↓</button>
        {:else if i === 25}
          <button onclick={save}>Save JSON ↓</button>
        {:else if i === 26}
          <a
            href={
              "/afterlight/lab/?m=" +
              shot(r, site.id, i) +
              "&c=" +
              cut(r, site.id, i) +
              "&seed=" +
              work.v +
              "&chapter=" +
              i
            }
          >
            Motion lab ↗
          </a>
        {:else if i === 27}
          <a href={link(r, BigInt(next) * perWork + (site.id % perWork))}>Next location ↗</a>
        {:else if i === 28}
          <a href={link(nextRoom, site.id)}>Continue ↗</a>
        {:else if i === 29}
          <a href="/afterlight/">All journeys ↗</a>
        {/if}
      </div>
    </section>
  {/each}
  {#if pin < 0}
    <nav>
      <a href={"/afterlight/" + room.key + "/"}>◒ &nbsp; {room.name}</a><select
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
      <div><b style:width={((pos + 1) / 30) * 100 + "%"}></b></div>
      <button disabled={quiet} onclick={() => (paused = !paused)}>
        {quiet ? "Still" : paused ? "Play" : "Pause"}
      </button>
      <button disabled={active === 29} onclick={() => go(active + 1)}>→</button>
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
  main {
    color: #fffbed;
    background: #05070e;
    font-family: Arial, sans-serif;
  }
  section,
  .vista,
  .veil {
    position: absolute;
  }
  .veil {
    pointer-events: none;
  }
  nav,
  footer {
    position: absolute;
    left: 4vw;
    right: 4vw;
    display: flex;
    gap: 1.4rem;
    align-items: center;
    justify-content: space-between;
    text-shadow: 0 1px 10px black;
  }
  nav {
    top: 4vh;
  }
  footer {
    bottom: 4vh;
  }
  footer div {
    height: 1px;
    flex: 1;
    background: #fff4;
  }
  b {
    display: block;
    height: 2px;
    background: var(--tone);
  }
  small,
  button,
  select,
  nav,
  a,
  input {
    font:
      clamp(11px, 1vw, 15px)/1.25 "Space Mono",
      monospace;
    letter-spacing: 0.025em;
    color: inherit;
  }
  button,
  a,
  select,
  input {
    background: none;
    text-decoration: none;
    cursor: pointer;
    border: 0;
    padding: 0.55em 0;
  }
  button:disabled {
    opacity: 0.6;
  }
  select {
    max-width: 42vw;
    text-align: center;
  }
  option {
    background: #10141c;
  }
  .info {
    position: absolute;
    left: 6vw;
    bottom: 15vh;
    max-width: 88vw;
    text-shadow: 0 2px 18px #0009;
  }
  .reverse .info {
    text-align: right;
    right: 6vw;
    left: auto;
  }
  .center .info {
    inset: auto 6vw 17vh;
    text-align: center;
  }
  small {
    color: var(--tone);
    text-transform: uppercase;
    letter-spacing: 0.12em;
  }
  h1 {
    font:
      italic min(16vh, calc(119vw / var(--len))) / 1 "Instrument Serif",
      serif;
    margin: 0.09em 0 0.14em;
    letter-spacing: -0.025em;
  }
  .display h1 {
    font-size: min(23vh, calc(135vw / var(--len)));
  }
  [data-room="meridian"] h1,
  [data-room="metro"] h1 {
    font:
      700 min(14vh, calc(105vw / var(--len)))/1 Arial,
      sans-serif;
    text-transform: uppercase;
    letter-spacing: -0.065em;
  }
  [data-room="timber"] h1,
  [data-room="alpine"] h1 {
    font-style: normal;
  }
  h1 span {
    display: inline-block;
  }
  p {
    font-size: clamp(15px, 1.22vw, 23px);
    line-height: 1.36;
    max-width: min(36ch, 85vw);
    margin: 0;
  }
  .reverse p {
    margin-left: auto;
  }
  .center p {
    margin: auto;
  }
  .info a,
  .info button,
  input {
    display: inline-block;
    border-bottom: 1px solid;
    margin-top: 1rem;
    accent-color: var(--tone);
  }
  input {
    width: min(300px, 75vw);
    cursor: text;
  }
  input[type="range"] {
    cursor: pointer;
  }
  input::placeholder {
    color: #fffd;
  }
  .chips {
    margin-top: 1rem;
  }
  .chips i {
    display: inline-block;
    height: 20px;
    width: 48px;
    border: 1px solid #fff5;
  }
  @media (max-width: 600px) {
    nav,
    footer {
      gap: 0.45rem;
      left: 5vw;
      right: 5vw;
    }
    nav {
      top: 2vh;
    }
    footer {
      bottom: 3vh;
    }
    small {
      letter-spacing: 0.07em;
    }
    .info {
      bottom: 16vh;
    }
    select {
      max-width: 36vw;
    }
    nav,
    nav a,
    select {
      font-size: 10px;
    }
  }
  @media (max-height: 500px) {
    .info,
    .center .info {
      bottom: 16vh;
    }
    h1,
    .display h1 {
      font-size: min(13vh, 10vw);
    }
    nav {
      top: 1vh;
    }
    footer {
      bottom: 1vh;
    }
    .info a,
    .info button,
    input {
      margin-top: 0.25rem;
    }
    p {
      max-width: 74vw;
      font-size: 13px;
    }
  }
</style>
