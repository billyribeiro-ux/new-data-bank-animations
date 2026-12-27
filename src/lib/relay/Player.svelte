<script lang="ts">
  import { onMount, tick, type Snippet } from "svelte";
  import { gate, camera, takes, smooth, clamp } from "./score";
  import CuePicker from "./CuePicker.svelte";
  import { paintCue } from "./cue";
  import { two, type Film } from "./volume";
  let {
    movie,
    title,
    labels,
    initial,
    direction = 0,
    chapter,
    offline,
    urls,
    menu,
    download,
  }: {
    movie?: Film;
    title: string;
    labels: readonly string[];
    initial: number;
    direction?: number;
    chapter: number;
    offline?: "pack" | "single";
    urls?: string[];
    menu?: Snippet;
    download?: (n: number, cue: number) => Promise<void>;
  } = $props();
  let cueId = $state(0),
    overlay = $state<HTMLCanvasElement>(),
    take = $state(1),
    current = $state(0),
    previous = $state(-1),
    playing = $state(false),
    p = $state(1),
    quiet = $state(false),
    paused = $state(false),
    busy = $state(false),
    failure = $state(false);
  let frame: HTMLElement,
    dialog = $state<HTMLDialogElement>();
  let w = $state(1),
    h = $state(1),
    ready = $state(false);
  let start = 0,
    anim = 0,
    last = 0,
    time = 0,
    tilt = 0,
    aim = 0,
    travel = $state(1),
    touch = 0,
    wheel = 0,
    wheelTime = 0;
  const solo = $derived(chapter > 0);
  const stages = $derived(previous < 0 ? [current] : [previous, current]);
  const progress = $derived(smooth(p));
  const layers = $derived(
    stages.map((i) => {
      const active = i === current,
        u = travel * (active ? 1 - progress : -progress);
      return { i, active, u, shot: camera(take, u) };
    }),
  );
  const duration = $derived(cueId ? 3600 : 2650);
  function selectCue(n: number) {
    cueId = n;
    if (!offline) {
      const address = new URL(location.href);
      if (n) address.searchParams.set("cue", String(n));
      else address.searchParams.delete("cue");
      history.replaceState(history.state, "", address);
    }
    cue(current);
  }
  $effect(() => {
    if (overlay && playing && cueId && !quiet)
      paintCue(overlay, cueId, p, labels[current], current + 1, travel < 0);
  });
  const loaded = new WeakMap<HTMLCanvasElement, CanvasRenderingContext2D>();
  function draw() {
    if (!movie) return;
    for (const el of frame.querySelectorAll<HTMLCanvasElement>("canvas[data-index]")) {
      const i = Number(el.dataset.index),
        ratio = Math.min(1.75, window.devicePixelRatio, 1750 / Math.max(w, h)),
        width = Math.max(1, Math.round(w * ratio)),
        height = Math.max(1, Math.round(h * ratio));
      if (el.width !== width || el.height !== height) {
        el.width = width;
        el.height = height;
      }
      const ctx = loaded.get(el) ?? el.getContext("2d")!;
      loaded.set(el, ctx);
      movie.paint(ctx, { id: movie.ids[i], time, tilt, seed: movie.seed, chapter: i });
    }
  }
  function loop(now: number) {
    const dt = Math.min(64, now - last);
    last = now;
    if (!paused && !quiet) {
      time += dt * 0.00045;
      tilt += (aim - tilt) * 0.065;
    }
    if (playing && ready) {
      p = quiet ? 1 : clamp((now - start) / duration);
      if (p === 1) {
        previous = -1;
        playing = false;
      }
    }
    if (movie && ((!quiet && !paused) || playing)) draw();
    anim = requestAnimationFrame(loop);
  }
  function begin() {
    ready = true;
    start = performance.now();
    draw();
  }
  function cue(i: number) {
    if (i < 0 || i >= labels.length) return;
    travel = i < current ? -1 : 1;
    previous = i !== current && !quiet ? current : -1;
    ready = false;
    playing = !quiet;
    p = quiet ? 1 : 0;
    const same = i === current;
    current = i;
    if (movie || same) void tick().then(begin);
    if (!offline && !solo) {
      const url = new URL(location.href);
      url.searchParams.set("at", String(current + 1));
      history.replaceState(history.state, "", url);
    }
  }
  function step(delta: number) {
    if (playing && !quiet) return;
    cue(solo ? current : current + delta);
  }
  function change(value: number) {
    take = value;
    if (!offline) {
      const url = new URL(location.href);
      url.searchParams.set("take", String(take));
      history.replaceState(history.state, "", url);
    }
    cue(current);
  }
  function link(i: number) {
    if (offline) {
      const q = "?cue=" + cueId + "&take=" + take;
      return i ? "section-" + two(i) + ".html" + q : "index.html" + q + "#" + (current + 1);
    }
    const url = new URL(location.href);
    if (i) {
      url.searchParams.set("section", String(i));
      url.searchParams.delete("at");
    } else {
      url.searchParams.delete("section");
      url.searchParams.set("at", String(current + 1));
    }
    url.searchParams.set("take", String(take));
    if (cueId) url.searchParams.set("cue", String(cueId));
    else url.searchParams.delete("cue");
    return url.pathname + url.search;
  }
  async function save() {
    if (!download) return;
    busy = true;
    failure = false;
    try {
      await download(take, cueId);
    } catch {
      failure = true;
    } finally {
      busy = false;
    }
  }
  function key(e: KeyboardEvent) {
    if (
      document.querySelector("dialog[open]") ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      (e.target instanceof Element && e.target.closest("select,input,textarea"))
    )
      return;
    if (["ArrowDown", "ArrowRight", "PageDown", "ArrowUp", "ArrowLeft", "PageUp"].includes(e.key)) {
      e.preventDefault();
      step(["ArrowUp", "ArrowLeft", "PageUp"].includes(e.key) ? -1 : 1);
    }
  }
  onMount(() => {
    const preference = matchMedia("(prefers-reduced-motion:reduce)");
    const motion = () => {
      quiet = preference.matches;
      if (quiet) {
        p = 1;
        playing = false;
        previous = -1;
        void tick().then(draw);
      }
    };
    motion();
    const observer = new ResizeObserver(() => {
      w = frame.clientWidth;
      h = frame.clientHeight;
      draw();
    });
    observer.observe(frame);
    preference.addEventListener("change", motion);
    take = initial;
    cueId = direction;
    const at = Number(
      offline ? location.hash.slice(1) : new URLSearchParams(location.search).get("at"),
    );
    current = chapter
      ? chapter - 1
      : Number.isSafeInteger(at) && at > 0 && at <= labels.length
        ? at - 1
        : 0;
    if ((chapter || direction) && !quiet) {
      playing = true;
      p = 0;
      if (movie) void tick().then(begin);
    }
    function scroll(e: WheelEvent) {
      if (e.ctrlKey || dialog?.open) return;
      e.preventDefault();
      const now = performance.now();
      if (playing || now - wheelTime < 450) return;
      wheel += e.deltaY * (e.deltaMode ? 32 : 1);
      if (Math.abs(wheel) > 34) {
        step(Math.sign(wheel));
        wheelTime = now;
        wheel = 0;
      }
    }
    frame.addEventListener("wheel", scroll, { passive: false });
    frame.ontouchstart = (e) => {
      touch = e.touches[0].clientY;
    };
    frame.ontouchend = (e) => {
      const dy = touch - e.changedTouches[0].clientY;
      if (Math.abs(dy) > 36) step(Math.sign(dy));
    };
    frame.onpointermove = (e) => {
      aim = (e.clientX / innerWidth - 0.5) * 0.75;
    };
    window.addEventListener("keydown", key);
    anim = requestAnimationFrame(loop);
    void tick().then(draw);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", motion);
      cancelAnimationFrame(anim);
      window.removeEventListener("keydown", key);
      frame.removeEventListener("wheel", scroll);
    };
  });
</script>

<div
  class="booth"
  data-cue={cueId}
  data-take={take}
  data-scene={current + 1}
  data-playing={playing}
>
  <header>
    <div class="brand"><i></i>Relay</div>
    {#if menu}
      <button class="library" onclick={() => dialog?.showModal()}>Library <span>＋</span></button>
      <dialog bind:this={dialog}>
        <button class="close" onclick={() => dialog?.close()} aria-label="Close">
          ×
        </button>{@render menu()}
      </dialog>
    {/if}
    <CuePicker
      value={cueId}
      change={selectCue}
      {quiet}
      label={labels[current]}
      chapter={current + 1}
    />
    <div class="name">{movie?.room ?? "Live"} <b>/</b> {title}</div>
    {#if offline !== "single"}
      <a data-sveltekit-reload href={link(solo ? 0 : current + 1)}>
        {solo ? "Full journey" : "Solo section"} ↗
      </a>
    {/if}
    {#if download}
      <button class="save" disabled={busy} onclick={save}>
        {busy ? "Saving…" : failure ? "Retry" : "ZIP ↓"}
      </button>
    {/if}
  </header>
  <div class="stage" bind:this={frame}>
    {#if playing && previous < 0}
      <div class="leader">
        <small>{title} &nbsp; / &nbsp; {two(current + 1)}</small>
        <div>{labels[current]}</div>
      </div>
    {/if}
    {#each layers as { i, active, u, shot } (i)}
      <div
        class="layer"
        aria-hidden={!active}
        style:clip-path={active ? gate(take, progress, w, h) : "none"}
      >
        <div class="picture" style:transform={shot.transform} style:filter={shot.filter}>
          {#if movie}
            <canvas data-index={i}></canvas>
          {:else if urls}
            <iframe
              title={labels[i]}
              src={urls[i]}
              inert
              tabindex="-1"
              onload={() => {
                if (i === current && !ready) begin();
              }}
            ></iframe>
          {/if}
        </div>
        {#if movie}
          <div class="shade"></div>
          <div
            class="caption"
            style:opacity={clamp(1 - Math.abs(u) * 1.3)}
            style:transform={shot.type}
          >
            <small><em></em> {two(i + 1)} &nbsp; / &nbsp; {labels[i]}</small>
            <h1
              style:letter-spacing={shot.spacing + "em"}
              style:font-size={
                "min(" +
                Math.min(
                  18,
                  126 / Math.max(...movie.headlines[i].split(" ").map((word) => word.length)),
                ) +
                "vw,20dvh)"
              }
            >
              {movie.headlines[i]}
            </h1>
            <p>{movie.story[i]}</p>
          </div>
        {/if}
      </div>
    {/each}
    {#if playing && cueId}
      <canvas
        aria-hidden="true"
        class="cue-art"
        bind:this={overlay}
        width={Math.max(1, Math.round(w * Math.min(1.5, 1600 / Math.max(w, h))))}
        height={Math.max(1, Math.round(h * Math.min(1.5, 1600 / Math.max(w, h))))}
        style:opacity={smooth(clamp(p / 0.18)) * smooth(clamp((1 - p) / 0.4))}
      ></canvas>
    {:else if playing}
      <div
        class="intertitle"
        style:opacity={Math.sin(progress * Math.PI)}
        style:transform={"translateX(" + (progress - 0.5) * travel * 52 + "%)"}
      >
        {labels[current]}
      </div>
    {/if}
    {#if movie}
      <button class="pause" onclick={() => (paused = !paused)} disabled={quiet}>
        {quiet ? "Still" : paused ? "Play ▷" : "Pause Ⅱ"}
      </button>
    {:else if urls}
      <a class="pause" href={urls[current]} target="_blank" rel="noreferrer">Interact ↗</a>
    {/if}
  </div>
  <nav>
    <label>
      Take<select aria-label="Take" value={take} onchange={(e) => change(+e.currentTarget.value)}>
        {#each takes as name, j}<option value={j + 1}>{name}</option>{/each}
      </select>
    </label>
    <button onclick={() => cue(current)} aria-label="Replay" title="Replay">↻</button>
    {#if solo}
      <strong>{two(current + 1)} / {labels[current]}</strong>
    {:else}
      <label class="chapter">
        Chapter<select
          aria-label="Chapter"
          value={current}
          onchange={(e) => cue(+e.currentTarget.value)}
        >
          {#each labels as name, j}<option value={j}>{two(j + 1)} / {name}</option>{/each}
        </select>
      </label>
      <div class="ruler">
        {#each labels as name, j}
          <button
            aria-label={two(j + 1) + " " + name}
            title={name}
            class={{ lit: j === current }}
            onclick={() => cue(j)}
          ></button>
        {/each}
      </div>
      <div class="step">
        <button aria-label="Previous" disabled={current === 0} onclick={() => cue(current - 1)}>
          ←
        </button><button
          aria-label="Next"
          disabled={current === labels.length - 1}
          onclick={() => cue(current + 1)}
        >
          →
        </button>
      </div>
    {/if}
  </nav>
</div>

<style>
  .booth {
    --red: #ff5535;
    position: fixed;
    inset: 0;
    display: grid;
    grid-template-rows: auto minmax(0, 1fr) auto;
    background: #151614;
    color: #f7f5ed;
    font:
      14px Arial,
      sans-serif;
  }
  header,
  nav,
  .step,
  .brand,
  .ruler {
    display: flex;
    align-items: center;
  }
  header,
  nav {
    gap: 1.4vw;
    padding: 14px 2.2vw;
  }
  .brand {
    font: bold 32px/1 Arial;
    letter-spacing: -2px;
    gap: 9px;
    margin-right: 1vw;
  }
  i {
    width: 29px;
    height: 24px;
    background: repeating-linear-gradient(90deg, var(--red) 0 7px, transparent 7px 10px);
    transform: skew(-22deg);
  }
  .name {
    margin: auto;
    text-overflow: ellipsis;
    white-space: nowrap;
    overflow: hidden;
  }
  b {
    color: #888;
    margin: 0 0.6em;
  }
  button,
  a,
  select {
    color: inherit;
    cursor: pointer;
    background: none;
    border: 0;
    font: inherit;
    text-decoration: none;
    white-space: nowrap;
    padding: 9px;
    border-radius: 5px;
  }
  button:disabled {
    opacity: 0.4;
    cursor: default;
  }
  button:hover:not(:disabled),
  a:hover,
  select:hover {
    background: #ffffff24;
  }
  .save,
  .library,
  .close,
  nav > button,
  .step button {
    border: 1px solid #ffffff40;
  }
  .save {
    background: #efece4;
    color: #171915;
    font-weight: bold;
    padding-inline: 15px;
  }
  .save:hover:not(:disabled) {
    background: var(--red);
  }
  .close {
    position: absolute;
    right: 18px;
    top: 18px;
    font-size: 20px;
    padding: 4px 10px;
  }
  dialog {
    background: #22231f;
    color: #faf8ef;
    border: 1px solid #ffffff40;
    border-radius: 12px;
    padding: 28px;
    width: min(425px, 72vw);
  }
  dialog::backdrop {
    background: #0a0a09b5;
    backdrop-filter: blur(9px);
  }
  .cue-art {
    pointer-events: none;
  }
  .stage,
  .layer,
  .picture {
    overflow: hidden;
  }
  .stage {
    position: relative;
    isolation: isolate;
    touch-action: none;
    background: #21221f;
  }
  .layer,
  .picture,
  canvas,
  iframe,
  .shade {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    border: 0;
  }
  iframe {
    pointer-events: none;
  }
  .shade {
    background: linear-gradient(45deg, #080c13db 0%, #05091233 55%, transparent 80%);
  }
  .caption {
    position: absolute;
    left: 6%;
    bottom: 12%;
    width: 88%;
    transform-origin: left bottom;
  }
  small,
  label,
  .pause {
    font:
      11px ui-monospace,
      monospace;
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }
  em {
    display: inline-block;
    width: 9px;
    height: 9px;
    background: var(--red);
    border-radius: 100%;
    margin-right: 9px;
  }
  h1 {
    font:
      normal 9vw/0.96 Georgia,
      serif;
    margin: 0.16em 0 0.22em;
    max-width: 90%;
    text-wrap: balance;
  }
  p {
    font-size: clamp(16px, 1.4vw, 23px);
    line-height: 1.38;
    max-width: 38ch;
    margin: 0;
    text-wrap: pretty;
  }
  .leader {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 22px;
    font: italic 9vw Georgia;
    background: #20211f;
  }
  .leader small {
    color: #ff7657;
  }
  .intertitle {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    font: bold 10vw/0.9 Arial;
    text-transform: uppercase;
    mix-blend-mode: difference;
    letter-spacing: -0.065em;
    pointer-events: none;
    white-space: nowrap;
  }
  .pause {
    position: absolute;
    right: 2.2vw;
    top: 20px;
    background: #111b;
    border-radius: 30px;
    padding: 12px 16px;
  }
  .pause:hover:not(:disabled) {
    background: #111;
  }
  nav {
    padding-block: 18px;
  }
  label {
    display: grid;
    color: #aaa;
    gap: 4px;
    min-width: 0;
  }
  select {
    background: #151614;
    color: white;
    font: 15px Arial;
    max-width: 100%;
    padding: 3px 0;
  }
  option {
    background: #151614;
  }
  .step {
    gap: 6px;
    margin-left: auto;
  }
  .step button,
  nav > button {
    font-size: 21px;
    width: 44px;
    height: 44px;
    padding: 0;
  }
  .ruler {
    flex: 1;
    margin: 0 1vw;
  }
  .ruler button {
    flex: 1;
    padding: 8px 0;
  }
  .ruler button:before {
    content: "";
    display: block;
    width: 2px;
    height: 16px;
    background: #777;
    margin: auto;
  }
  .ruler button.lit:before {
    background: var(--red);
    height: 30px;
  }
  @media (max-width: 420px) {
    .brand i {
      display: none;
    }
    .brand {
      font-size: 19px;
    }
    .library {
      padding-inline: 4px;
    }
    header {
      gap: 3px;
    }
  }
  @media (max-width: 350px) {
    .brand {
      display: none;
    }
  }
  @media (max-width: 840px) {
    .ruler,
    .name,
    span {
      display: none;
    }
    header a {
      margin-left: auto;
    }
    nav,
    .step,
    header {
      gap: 6px;
    }
    nav {
      justify-content: space-between;
    }
    .brand {
      font-size: 23px;
      letter-spacing: -1px;
      gap: 5px;
    }
    i {
      width: 18px;
      height: 17px;
      background-size: 7px;
      background-image: linear-gradient(90deg, var(--red) 0 5px, transparent 5px);
    }
    button,
    a,
    .save {
      padding: 9px 6px;
    }
    header {
      font-size: 12px;
    }
    .caption {
      bottom: 9%;
    }
    .shade {
      background: linear-gradient(0deg, #070b10eb, transparent 80%);
    }
    .step button,
    nav > button {
      width: 34px;
      height: 36px;
      font-size: 18px;
      flex-shrink: 0;
    }
    select {
      font-size: 13px;
      width: 32vw;
    }
    .chapter select {
      width: 24vw;
    }
    label {
      font-size: 10px;
    }
  }
  @media (max-height: 510px) {
    header,
    nav {
      padding-block: 4px;
    }
    h1 {
      max-width: 95%;
      font-size: 12vh !important;
    }
    .caption {
      bottom: 6%;
    }
    p {
      font-size: 13px;
    }
  }
</style>
