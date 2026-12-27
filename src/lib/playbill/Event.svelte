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

  let session = $state(1),
    people = $state(2),
    pass = $state(0),
    by = $state(""),
    rate = $state(100),
    zoom = $state(100),
    still = $state(2);
  const cost = $derived((pass === 0 ? 12 : 28) * people),
    date = $derived(options[12][a[12]]),
    times = ["10:00", "14:00", "19:00"];
  const plan = $derived({
    event: room.name,
    city: work.title,
    venue: room.venue,
    date,
    session: room.sessions[session],
    time: times[session],
    pass: pass ? "Day" : "Single",
    people,
    cost,
    by,
  });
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
    last: 31,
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
    room.name,
    room.subject,
    work.title,
    room.venue,
    date,
    work.family,
    ...room.sessions,
    room.guests[0],
    room.guests[1],
    room.guests[2],
    "Choose",
    times[session],
    String(people),
    plan.pass,
    "€" + cost,
    "Sign it",
    inks[a[0]].name,
    options[9][a[9]],
    options[10][a[10]],
    rate + "%",
    still.toFixed(1) + "s",
    "Poster",
    "Admit " + people,
    "Your day",
    "32 links",
    "Remix",
    room.works[next].title,
    worlds[nextRoom].name,
    "Explore",
    "Playbill",
  ]);
  const story = $derived([
    room.subject + " in " + work.title + ". " + date + ".",
    room.intro,
    work.title + " hosts this edition of " + room.name + ".",
    "East entrance, " + room.venue + ". Doors open at 09:30.",
    "Three sessions on one day. Pick one or build a day pass.",
    "The programme pairs " + room.guests[0] + " with " + room.guests[1] + ".",
    ...room.sessions.map(
      (_, j) =>
        times[j] +
        " / " +
        room.guests[j] +
        ". " +
        (j === 1 ? room.feature : "Meet at " + room.venue + "."),
    ),
    "Opening guest for " + room.sessions[0].toLowerCase() + ".",
    room.feature,
    "Take a look inside the final session with " + room.guests[2] + ".",
    "Choose a session for your keepsake pass.",
    plan.session + " with " + room.guests[session] + " at " + room.venue + ".",
    "How many people are in your group?",
    "One session for €12 or all three for €28 per person.",
    "Illustrative total for " + people + ". No booking or payment.",
    "Your name stays in this tab and your downloads.",
    "The ink behind this edition.",
    "Watch the lettering on the moving strip.",
    "Zoom in on the printed motif.",
    "Set the playback speed.",
    "Choose a moment for your poster.",
    "Save a 2400 × 1600 souvenir.",
    plan.pass + " pass for " + (by.trim() || "a guest") + ". Souvenir only.",
    "Download your selections and programme as text.",
    "Take home every standalone scene and its motion ID.",
    "Direct this scene in the animation lab.",
    "Follow this event into another city.",
    "Carry this design to the next event.",
    "Choose from six event galleries.",
    "Original motion studies for fictional events.",
  ]);
  function frame(i: number) {
    return {
      id: shot(r, site.id, i),
      time: i === 22 || i === 23 ? still : time + (i - pos) * 0.49,
      tilt: i === 22 || i === 23 ? 0 : tilt,
      seed: work.v,
      chapter: i,
      zoom: zoom / 100,
    };
  }
  function agenda() {
    const list = room.sessions.map((s, i) => times[i] + "   " + s + " / " + room.guests[i]);
    saveFile(
      work.slug + ".txt",
      [
        room.name + " / " + work.title,
        room.venue,
        date,
        by,
        plan.pass + " × " + people,
        "Estimate €" + cost,
        ...(pass ? list : [list[session]]),
        "Fictional programme. No admission.",
      ].join("\n"),
      "text/plain",
    );
  }
  function save() {
    const rows = labels.map((label, i) => ({
      label,
      url: link(r, site.id, i),
      motion: shot(r, site.id, i),
      transition: i === 31 ? null : cut(r, site.id, i),
    }));
    saveFile(
      work.slug + ".json",
      JSON.stringify(
        { title: site.title, plan, rate, zoom, photo: frame(23), sections: rows },
        null,
        2,
      ),
      "application/json",
    );
  }
  function print(ticket: boolean) {
    const cv = document.createElement("canvas");
    cv.width = 2400;
    cv.height = 1600;
    const c = cv.getContext("2d")!;
    paint(c, frame(23));
    c.fillStyle = "#151419";
    c.font = 'bold 260px "Barlow Condensed",sans-serif';
    c.fillText(room.name.toUpperCase(), 108, 460, 915);
    c.font = '55px "Space Mono",monospace';
    [
      work.title,
      room.venue,
      date,
      ticket ? plan.pass + " × " + people + " / " + plan.time : room.subject,
      by.trim() || "Playbill",
      ticket ? "Souvenir only" : work.family,
    ].forEach((s, j) => c.fillText(s, 112, 605 + j * 110, 870));
    const dl = document.createElement("a");
    dl.href = cv.toDataURL();
    dl.download = work.slug + (ticket ? "-pass" : "-poster") + ".png";
    dl.click();
  }
</script>

<div bind:this={rail} aria-hidden="true" style:height={pin >= 0 ? "100dvh" : "3200dvh"}></div>
<main data-playbill={String(site.id)} data-room={room.key} data-active={active}>
  {#each frames as { i, tr } (i)}
    <section aria-label={labels[i]} inert={active !== i} data-scene={i} style:clip-path={tr.mask}>
      <div class="vista" style:transform={tr.art}><View frame={frame(i)} /></div>
      <div class="veil" style:opacity={tr.strength} style:background={tr.veil}></div>
      <div class="info" style:opacity={tr.alpha}>
        <small>PB–{two(r + 1)} / {two(i + 1)} — {labels[i]}</small>
        <h1 aria-label={lines[i]} style:--n={Math.max(4, lines[i].length)}>
          {#each [...lines[i]] as ch, j}
            <span aria-hidden="true" style:transform={typeMove(tr, j, lines[i].length)}>
              {ch === " " ? " " : ch}
            </span>
          {/each}
        </h1>
        <p>{story[i]}</p>
        {#if i === 12}
          <select aria-label="Session" bind:value={session}>
            {#each room.sessions as s, j}<option value={j}>{times[j]} / {s}</option>{/each}
          </select>
        {:else if i === 14}
          <input aria-label="People" type="range" min="1" max="8" bind:value={people} />
        {:else if i === 15}
          <button onclick={() => (pass = 1 - pass)}>Switch to {pass ? "single" : "day"} ↗</button>
        {:else if i === 17}
          <input aria-label="Name" maxlength="24" placeholder="Print name" bind:value={by} />
        {:else if i === 20}
          <input type="range" min="65" max="130" aria-label="Zoom" bind:value={zoom} />
        {:else if i === 21}
          <input type="range" min="25" max="200" aria-label="Pace" bind:value={rate} />
        {:else if i === 22}
          <input type="range" min="0" max="20" step=".1" aria-label="Still" bind:value={still} />
        {:else if i === 23 || i === 24}
          <button onclick={() => print(i === 24)}>Save PNG ↓</button>
        {:else if i === 25}
          <button onclick={agenda}>Save plan ↓</button>
        {:else if i === 26}
          <button onclick={save}>Export JSON ↓</button>
        {:else if i === 27}
          <a
            href={
              "/playbill/lab/?m=" +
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
        {:else if i === 28}
          <a href={link(r, BigInt(next) * perWork + (site.id % perWork))}>Next city ↗</a>
        {:else if i === 29}
          <a href={link(nextRoom, site.id)}>Next event ↗</a>
        {:else if i === 30}
          <a href="/playbill/">All events ↗</a>
        {:else if i === 31}
          <a href="/sections/">Section library ↗</a>
        {/if}
      </div>
    </section>
  {/each}
  {#if pin < 0}
    <nav>
      <a href={"/playbill/" + room.key + "/"}>✳ {room.name}</a><select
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
      <div><b style:width={((pos + 1) / 32) * 100 + "%"}></b></div>
      <button disabled={quiet} onclick={() => (paused = !paused)}>
        {quiet ? "Still" : paused ? "Play" : "Pause"}
      </button><button disabled={active === 31} onclick={() => go(active + 1)}>→</button>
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
    color: #151419;
    background: #151419;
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
    border-bottom: 2px solid;
  }
  footer {
    top: auto;
    bottom: 0;
    pointer-events: auto;
  }
  footer div {
    flex: 1;
    height: 2px;
    background: #15141944;
  }
  footer b {
    display: block;
    background: #151419;
    height: 100%;
  }
  button,
  select,
  input {
    background: transparent;
    border: 0;
    accent-color: #151419;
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
    top: 46%;
    transform: translateY(-50%);
    width: 41vw;
  }
  small,
  .info a,
  .info button,
  .info select,
  input {
    font: clamp(11px, 1.02vw, 18px) var(--mono);
    text-transform: uppercase;
    letter-spacing: 0.035em;
  }
  h1 {
    margin: 0.08em 0 0.1em;
    font:
      700 min(27vh, calc(69vw / var(--n)))/1 "Barlow Condensed",
      sans-serif;
    text-transform: uppercase;
    white-space: nowrap;
    letter-spacing: -0.04em;
  }
  [data-room="quire"] h1,
  [data-room="pivot"] h1 {
    font: italic min(25vh, calc(69vw / var(--n)))/1.06 var(--serif);
    text-transform: none;
  }
  [data-room="forma"] h1 {
    font:
      700 min(22vh, calc(62vw / var(--n)))/1 Manrope,
      sans-serif;
    text-transform: none;
    letter-spacing: -0.08em;
  }
  h1 span {
    display: inline-block;
  }
  p {
    font-size: clamp(15px, 1.52vw, 26px);
    line-height: 1.32;
    max-width: 32ch;
  }
  .info a,
  .info button,
  .info select,
  input {
    border-bottom: 2px solid;
    max-width: 100%;
    margin-top: 1.5vh;
  }
  input {
    cursor: text;
  }
  input::placeholder {
    color: #151419a8;
  }
  input[type="range"] {
    width: min(290px, 90%);
    cursor: pointer;
  }
  @media (max-aspect-ratio: 1/1) {
    .info {
      top: 75.8%;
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
    .info select,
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
    height: 6dvh;
    color: #151419;
  }
  @media (max-aspect-ratio: 1/1) and (max-height: 700px) {
    .info p {
      font-size: 12px;
    }
    .info input,
    .info a,
    .info button,
    .info select {
      min-height: 36px;
    }
  }
</style>
