<script lang="ts">
  import { railMotion } from "../rail";
  import { saveFile } from "../catalog";
  import { type Site, briefs, marks, fields, inks, formats, labels, link, two } from "./catalog";
  import { shot, cut, travel, typeMove } from "./motion";
  import View from "./View.svelte";
  import { paint } from "./print";
  let { site, pin }: { site: Site; pin: number } = $props();
  let rail: HTMLDivElement;
  let pos = $state(0),
    time = $state(0.46),
    tilt = $state(0),
    paused = $state(false),
    quiet = $state(false);
  let paper = $state(0),
    scale = $state(100),
    shift = $state(0),
    plate = $state(0),
    pace = $state(100),
    freeze = $state(46),
    caption = $state(""),
    by = $state(""),
    run = $state(50);
  const stocks = ["Smooth", "Rag", "Laid"];
  const work = $derived(site.work),
    brief = $derived(briefs[site.brief]),
    ink = $derived(inks[site.ink]),
    format = $derived(formats[site.format]);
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
    rate: 0.00045,
    frame: (value, dt, lean, reduce) => {
      pos = value;
      time += (dt * pace) / 100;
      tilt = lean;
      quiet = reduce;
    },
  });
  const title = $derived(caption.trim() || brief.event),
    artist = $derived(by.trim() || "Prism Press");
  const unit = $derived(2400 / Math.max(format.w, format.h)),
    w = $derived(Math.round(format.w * unit)),
    h = $derived(Math.round(format.h * unit));
  const dimensions = $derived(w + " × " + h + " px");
  const headings = $derived([
    work.name,
    brief.event,
    work.family,
    marks[site.mark],
    fields[site.field],
    ink.name,
    stocks[paper],
    format.name,
    scale + "%",
    shift + " mm",
    plate ? "Ink " + plate : "All inks",
    pace + "%",
    (freeze / 100).toFixed(2) + " s",
    "Headline",
    "Signature",
    run + " prints",
    "Proof",
    "Pull print",
    "Recipe",
    "Prism",
  ]);
  const notes = $derived([
    brief.event + "  /  " + brief.date,
    brief.cue + " at " + brief.venue + ". Design the poster for " + brief.date + ".",
    "The structure behind " + work.name + ". Move across the sheet to tilt the composition.",
    "One shape, repeated in three inks. Follow the edges as the layers split.",
    "A moving field bends each impression out of register.",
    "Paper and three spot colours.",
    "Choose a surface for the final print.",
    dimensions + " · " + format.w + " ∶ " + format.h,
    "Enlarge the motif or leave more paper at its edges.",
    "Shift the second impression away from the first.",
    "Isolate one group of marks for a closer look.",
    "Set the pace of the moving proof.",
    "Scrub to choose the still frame for your print.",
    "Set the headline on the poster.",
    "Sign the lower edge of the edition.",
    "Number the first print in your run.",
    title + " / " + artist,
    dimensions + " · 1 of " + run,
    "Save the commission, inks and press settings.",
    "Printed by " + artist + " for " + brief.event + ".",
  ]);
  function frame(i: number) {
    return {
      id: shot(site.id, i),
      seed: work.variant,
      chapter: i,
      time: i === 12 || i === 17 ? freeze / 100 : time + (i - pos) * 0.9,
      tilt: i === 17 ? 0 : tilt,
      scale: scale / 100,
      shift: shift / 10,
      plate: i === 10 ? plate : 0,
      paper,
    };
  }
  function recipe() {
    return {
      url: link(site.id),
      title,
      artist,
      run,
      brief,
      stock: stocks[paper],
      ink,
      format,
      w,
      h,
      pace,
      proof: frame(17),
      sections: labels.map((label, i) => ({
        label,
        url: link(site.id, i),
        motion: shot(site.id, i),
        transition: i < last ? cut(site.id, i) : null,
      })),
    };
  }
  function download() {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    paint(ctx, frame(17));
    const margin = Math.min(w, h) * 0.045;
    ctx.fillStyle = ink.p[0];
    ctx.fillRect(0, 0, w, margin * 3.8);
    ctx.fillRect(0, h - margin * 2.2, w, margin * 2.2);
    ctx.fillStyle = ink.p[1];
    ctx.font = margin * 2.4 + 'px "Archivo Black",sans-serif';
    ctx.fillText(title, margin, margin * 2.75, w - 2 * margin);
    ctx.font = margin * 0.64 + 'px "Space Mono",monospace';
    ctx.fillText(
      artist + "   /   " + brief.date + "   /   " + brief.venue + "   /   1–" + run,
      margin,
      h - margin * 0.9,
      w - margin * 2,
    );
    const a = document.createElement("a");
    a.href = canvas.toDataURL();
    a.download = work.slug + ".png";
    a.click();
  }
</script>

<div bind:this={rail} aria-hidden="true" style:height={pin >= 0 ? "100dvh" : "2000dvh"}></div>
<main
  data-prism={site.id}
  data-active={active}
  style:--paper={ink.p[0]}
  style:--ink={ink.p[1]}
  style:--spot={ink.p[2]}
>
  {#each frames as { i, tr } (i)}
    <section
      data-scene={i}
      aria-label={labels[i]}
      inert={active !== i}
      style:clip-path={tr.mask}
      class={{
        reverse: [1, 4, 7, 10, 13, 15, 18].includes(i),
        hero: i === 0 || i === 19,
        black: [2, 5, 8, 11, 14, 16].includes(i),
      }}
    >
      <div class="art" style:transform={tr.art}><View frame={frame(i)} /></div>
      <div class="info" style:opacity={tr.alpha}>
        <div class="stamp"><b></b> {two(i + 1)} / {i === 0 ? "Kinetic prints" : labels[i]}</div>
        <h1 aria-label={headings[i]} style:--n={Math.max(5, headings[i].length)}>
          {#each Array.from(headings[i]) as ch, j (j)}
            <span aria-hidden="true" style:transform={typeMove(tr, j, headings[i].length)}>
              {ch === " " ? "\u00a0" : ch}
            </span>
          {/each}
        </h1>
        <p>{notes[i]}</p>
        <div class="actions">
          {#if i === 0}
            <small>№ {site.id + 1} &nbsp; ✳ &nbsp; {work.family}</small>
          {:else if i === 5}
            {#each ink.p as hex (hex)}
              <span class="swatch" style:background={hex} title={hex}></span>
            {/each}
          {:else if i === 6}
            {#each stocks as stock, j (j)}
              <button aria-pressed={paper === j} onclick={() => (paper = j)}>{stock}</button>
            {/each}
          {:else if i === 8}
            <input aria-label="Scale" type="range" min="50" max="175" bind:value={scale} />
          {:else if i === 9}
            <input aria-label="Shift" type="range" min="-5" max="8" bind:value={shift} />
          {:else if i === 10}
            {#each ["All", "1", "2", "3"] as name, j (name)}
              <button aria-pressed={plate === j} onclick={() => (plate = j)}>{name}</button>
            {/each}
          {:else if i === 11}
            <input aria-label="Pace" type="range" min="25" max="200" bind:value={pace} />
          {:else if i === 12}
            <input aria-label="Exposure" type="range" min="0" max="1400" bind:value={freeze} />
          {:else if i === 13}
            <input
              aria-label="Headline"
              placeholder={brief.event}
              maxlength="24"
              bind:value={caption}
            />
          {:else if i === 14}
            <input aria-label="Artist" placeholder="Prism Press" maxlength="24" bind:value={by} />
          {:else if i === 15}
            <input aria-label="Run" type="range" min="5" max="500" step="5" bind:value={run} />
          {:else if i === 16}
            <small>
              {stocks[paper]} · {ink.name} · {format.name}<br />{scale}% / {shift} mm / 1 of {run}
            </small>
          {:else if i === 17}
            <button onclick={download}>Save PNG ↓</button>
          {:else if i === 18}
            <button
              onclick={() =>
                saveFile(work.slug + ".json", JSON.stringify(recipe(), null, 2), "application/json")
              }
            >
              Save JSON ↓
            </button>
          {:else if i === 19}
            <a href="/prism/">Print archive ↗</a><a href="/sections/?bank=prism">Remix ↗</a>
          {:else}
            <a
              href={
                "/prism/lab/?m=" +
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
      <div class="veil" style:background={tr.pattern} style:opacity={tr.strength}></div>
    </section>
  {/each}
  {#if pin < 0}
    <nav>
      <a href="/prism/">✳ PRISM</a><select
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
      <button disabled={!active} onclick={() => go(active - 1)}>↑ Back</button>
      <div class="progress"><div style:width={((pos + 1) / 20) * 100 + "%"}></div></div>
      <button onclick={() => go(active === last ? 0 : active + 1)}>
        {active === last ? "Restart ↑" : active ? "Next ↓" : "Scroll to print ↓"}
      </button>
    </footer>
  {/if}
</main>

<style>
  main,
  section,
  .art,
  .veil {
    position: fixed;
    inset: 0;
    overflow: hidden;
    background: var(--paper);
    color: var(--ink);
  }
  .art {
    left: 40%;
  }
  .reverse .art {
    left: 0;
    right: 40%;
  }
  .veil {
    pointer-events: none;
  }
  .info {
    position: absolute;
    left: 5%;
    width: 36%;
    top: 50%;
    transform: translateY(-50%);
  }
  .reverse .info {
    left: 62%;
  }
  .black {
    background: var(--ink);
    color: var(--paper);
  }
  .black .art {
    inset: 14% 4% 14% 43%;
    border-radius: 50%;
  }
  .stamp,
  small,
  footer,
  nav {
    font: clamp(12px, 1.1vw, 16px)/1.65 var(--mono);
    text-transform: uppercase;
  }
  .stamp {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  b {
    display: block;
    border-radius: 100%;
    width: 14px;
    height: 14px;
    background: var(--spot);
  }
  h1 {
    font: 700 min(calc(63vw / var(--n)), 19dvh)/0.94 "Barlow Condensed";
    letter-spacing: -0.035em;
    text-transform: uppercase;
    white-space: nowrap;
    margin: 2.4vh 0;
  }
  h1 span {
    display: inline-block;
  }
  .hero h1 {
    font-size: min(calc(69vw / var(--n)), 23dvh);
  }
  p {
    max-width: 30ch;
    overflow-wrap: anywhere;
  }
  .actions {
    margin-top: 3.5vh;
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }
  .actions :is(button, a, input) {
    padding: 0 13px;
    border: 1px solid;
    border-radius: 3px;
    background: none;
    color: inherit;
  }
  .actions input {
    width: 92%;
    accent-color: var(--spot);
  }
  .actions input[type="range"] {
    padding: 0;
    border: none;
  }
  .actions input::placeholder {
    color: inherit;
    opacity: 0.8;
  }
  .actions :is(button[aria-pressed="true"], button:hover, a:hover) {
    background: var(--ink);
    color: var(--paper);
  }
  .swatch {
    height: 50px;
    width: 20%;
    border: 1px solid;
  }
  nav,
  footer {
    position: absolute;
    inset: 0 4% auto;
    height: 10%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid;
    background: var(--paper);
    color: var(--ink);
    box-shadow: 0 0 0 4vw var(--paper);
    clip-path: inset(0 -4vw -1px);
  }
  footer {
    inset: auto 4% 0;
    border: 0;
    border-top: 1px solid;
    gap: 3vw;
    clip-path: inset(-1px -4vw 0);
  }
  nav a {
    font: 1.6em "Archivo Black";
  }
  nav select {
    font: inherit;
    color: inherit;
    background: none;
    border: 0;
    max-width: 52%;
  }
  option {
    color: #141414;
    background: white;
  }
  .progress {
    flex: 1;
    height: 3px;
    background: color-mix(in srgb, var(--ink) 15%, transparent);
  }
  .progress div {
    height: 100%;
    background: var(--ink);
  }
  @media (max-aspect-ratio: 1/1) {
    .art,
    .reverse .art,
    .black .art {
      inset: 6% 0 49%;
      border-radius: 0;
    }
    .info,
    .reverse .info {
      left: 6%;
      width: 88%;
      top: 70%;
    }
    h1,
    .hero h1 {
      font-size: min(calc(150vw / var(--n)), 10dvh);
      margin: 1.2dvh 0;
    }
    p {
      max-width: 100%;
      line-height: 1.3;
      font-size: clamp(13px, 2dvh, 19px);
    }
    .actions {
      margin-top: 1.6dvh;
    }
    nav a {
      font-size: 1.3em;
    }
  }
  @media (max-height: 510px) {
    h1,
    .hero h1 {
      margin: 1vh 0;
      font-size: min(calc(63vw / var(--n)), 13dvh);
    }
    p {
      font-size: 13px;
      line-height: 1.2;
    }
    .actions {
      margin-top: 1vh;
    }
  }
</style>
