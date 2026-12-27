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
    cues = $state([1.2, 4.5, 8]),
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
    last: 33,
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
    ...options.slice(1, 14).map((v, i) => v[a[i + 1]]),
    rate + "%",
    zoom + "%",
    angle + "°",
    still.toFixed(1) + " s",
    ...cues.map((v) => v.toFixed(1) + " s"),
    "Triptych",
    "Notes",
    "34 shots",
    "Direct",
    room.works[next].title,
    worlds[nextRoom].name,
    "Nocturne",
  ]);
  const story = $derived([
    room.subject + " · " + work.title + ". Follow the light through 34 chapters.",
    room.intro,
    "Variation " +
      two(work.v + 1) +
      " in the " +
      room.name +
      " room. Move the pointer across the frame to change the view.",
    ...room.hints,
    "Two colours meet in the brightest parts of the wire.",
    "Look for the change in depth where the lines cross.",
    "The shadows behind the form carry a faint wash of colour.",
    "Small points drift behind the moving structure.",
    "The number of ribs determines how much sky shows through.",
    "Follow the moving highlight across the edges.",
    "The wave travels through each line at a different phase.",
    "The whole sequence starts partway through a cycle.",
    "Perspective makes the nearest points expand as they approach.",
    "Line weight changes the apparent thickness of the surface.",
    "Fine ripples travel along the edges of the form.",
    "Longer exposures leave brighter trails.",
    "Watch the camera path in relation to the background.",
    "These points travel independently of the main structure.",
    "Adjust the playback speed for the rest of the study.",
    "Frame the subject for your contact sheet.",
    "Turn the structure on its axis.",
    "Choose a still frame for the cover.",
    "Mark the first moment of your sequence.",
    "Set the middle frame. Try catching a crossing.",
    "Choose a final pose for the triptych.",
    "Save the three selected moments together as one print.",
    "Add a short credit to your file. It stays on this device.",
    "Download every scene link, camera cue and transition ID.",
    "Open this shot and its outgoing transition in the motion lab.",
    "Keep these settings and explore another variation.",
    "Try the same camera path in another room.",
    "Six rooms of moving light. Create a sequence across the entire library.",
  ]);
  function frame(i: number) {
    const locked = i >= 23 && i <= 27;
    return {
      id: shot(r, site.id, i),
      time: locked ? (i >= 24 && i < 27 ? cues[i - 24] : still) : time + (i - pos) * 0.47,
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
      transition: i === 33 ? null : cut(r, site.id, i),
    }));
    saveFile(
      work.slug + ".json",
      JSON.stringify(
        { title: site.title, by, rate, zoom, angle, cues, photo: frame(23), sections: rows },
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
      c.fillStyle = "#06090e";
      c.fillRect(0, 0, 2400, 1600);
      const page = document.createElement("canvas");
      page.width = 768;
      page.height = 1080;
      const ctx = page.getContext("2d")!;
      c.fillStyle = "#fbf7e7";
      c.font = "100px 'Instrument Serif',serif";
      c.fillText(room.name + "   /   " + work.title, 32, 158);
      c.font = "32px 'Space Mono',monospace";
      cues.forEach((sec, j) => {
        paint(ctx, frame(24 + j));
        c.drawImage(page, 32 + 784 * j, 240);
        c.fillText("0" + (j + 1) + "   /   " + sec.toFixed(1) + " s", 48 + 784 * j, 1370);
      });
      c.fillText(by || "NOCTURNE", 48, 1520);
    } else {
      paint(c, frame(23));
      c.fillStyle = "#fffbe4";
      c.font = "205px 'Instrument Serif',serif";
      c.fillText(room.name, 110, 750, 860);
      c.font = "44px 'Space Mono',monospace";
      c.fillText(work.title + " / " + still.toFixed(1) + "s", 120, 875, 820);
    }
    const dl = document.createElement("a");
    dl.href = cv.toDataURL();
    dl.download = work.slug + (strip ? "-triptych" : "-cover") + ".png";
    dl.click();
  }
</script>

<div bind:this={rail} aria-hidden="true" style:height={pin >= 0 ? "100dvh" : "3400dvh"}></div>
<main data-nocturne={String(site.id)} data-room={room.key} data-active={active}>
  {#each frames as { i, tr } (i)}
    <section aria-label={labels[i]} inert={active !== i} data-scene={i} style:clip-path={tr.mask}>
      <div class="vista" style:transform={tr.art}>
        <View frame={frame(i)} />
        {#if i === 27}
          <div style="position:absolute;inset:0;background:#06090ef5"></div>
          <div class="strip">
            {#each [24, 25, 26] as index}<View frame={frame(index)} />{/each}
          </div>
        {/if}
      </div>
      <div class="veil" style:opacity={tr.strength} style:background={tr.veil}></div>
      <div class="info" style:opacity={tr.alpha}>
        <small>Nº {two(r + 1)} / {two(i + 1)} — {labels[i]}</small>
        <h1 aria-label={lines[i]} style:--n={Math.max(4, lines[i].length)}>
          {#each [...lines[i]] as ch, j}
            <span aria-hidden="true" style:transform={typeMove(tr, j, lines[i].length)}>
              {ch === " " ? " " : ch}
            </span>
          {/each}
        </h1>
        <p>{story[i]}</p>

        {#if i === 20}
          <input type="range" min="25" max="200" aria-label="Tempo" bind:value={rate} />
        {:else if i === 21}
          <input type="range" min="60" max="155" aria-label="Scale" bind:value={zoom} />
        {:else if i === 22}
          <input type="range" min="-90" max="90" aria-label="Viewpoint" bind:value={angle} />
        {:else if i === 23}
          <input
            type="range"
            min="0"
            max="20"
            step=".1"
            aria-label="Still"
            bind:value={still}
          /><button onclick={() => print(false)}>Save cover ↓</button>
        {:else if i >= 24 && i <= 26}
          <input
            type="range"
            min="0"
            max="20"
            step=".1"
            aria-label={labels[i]}
            bind:value={cues[i - 24]}
          />
        {:else if i === 27}
          <button onclick={() => print(true)}>Save print ↓</button>
        {:else if i === 28}
          <input maxlength="36" placeholder="Credit" aria-label="Credit" bind:value={by} /><button
            onclick={notes}
          >
            Notes ↓
          </button>
        {:else if i === 29}
          <button onclick={save}>Export JSON ↓</button>
        {:else if i === 30}
          <a
            href={
              "/nocturne/lab/?m=" +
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
        {:else if i === 31}
          <a href={link(r, BigInt(next) * perWork + (site.id % perWork))}>Next study ↗</a>
        {:else if i === 32}
          <a href={link(nextRoom, site.id)}>Next room ↗</a>
        {:else if i === 33}
          <a href="/sections/">Section library ↗</a>
        {/if}
      </div>
    </section>
  {/each}
  {#if pin < 0}
    <nav>
      <a href={"/nocturne/" + room.key + "/"}>✧ {room.name}</a><select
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
      <div><b style:width={((pos + 1) / 34) * 100 + "%"}></b></div>
      <button disabled={quiet} onclick={() => (paused = !paused)}>
        {quiet ? "Still" : paused ? "Play" : "Pause"}
      </button><button disabled={active === 33} onclick={() => go(active + 1)}>→</button>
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
    color: #eff6ff;
    background: #050910;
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
    border-bottom: 1px solid #ffffff32;
  }
  footer {
    top: auto;
    bottom: 0;
    pointer-events: auto;
  }
  footer div {
    flex: 1;
    height: 2px;
    background: #ffffff36;
  }
  footer b {
    display: block;
    background: #eff6ff;
    height: 100%;
  }
  button,
  select,
  input {
    background: transparent;
    border: 0;
    accent-color: #eff6ff;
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
    font: 400 min(24vh, calc(78vw / var(--n)))/1.08 var(--serif);
    letter-spacing: -0.04em;
    margin: 0.12em 0 0.18em;
    white-space: nowrap;
  }
  [data-room="helix"] h1,
  [data-room="echo"] h1 {
    font:
      600 min(18vh, calc(57vw / var(--n)))/1.12 "Space Grotesk",
      sans-serif;
    letter-spacing: -0.065em;
  }
  [data-room="corolla"] h1,
  [data-room="medusa"] h1 {
    font-style: italic;
  }
  .info {
    text-shadow: 0 2px 18px #000c;
  }
  small {
    color: #a7e1db;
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
    color: #e5e5ffb8;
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
    color: #eff6ff;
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
</style>
