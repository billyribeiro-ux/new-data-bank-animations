<script lang="ts">
  import { onMount, tick } from "svelte";
  import { goto } from "$app/navigation";
  import "@fontsource/barlow-condensed/latin-900.css";
  import "@fontsource/space-mono/latin-400.css";
  import "@fontsource/manrope/latin-500.css";
  const shots = [
    ["Eli", "Eli carries the baton out of the stadium shade."],
    ["The approach", "Mara accelerates with her hand open behind her."],
    ["Reach", "Eli lays the free end across Mara’s palm."],
    ["Contact", "Both hands wrap around the same baton."],
    ["Release", "Eli opens his hand. Mara has the full weight."],
    ["Mara", "Under the stands, the light catches Mara again."],
  ];
  const files = ["1", "pass/pursuit", "pass/grip", "pass/grip", "pass/grip", "pass/tunnel"];
  const stops = [0, 0.94, 1.56, 2.07, 2.49, 3.27];
  const end = stops[5];
  const clamp = (x: number) => Math.max(0, Math.min(1, x));
  const curve = (x: number) => {
    const t = clamp(x);
    return t * t * (3 - 2 * t);
  };
  let p = $state(0),
    solo = $state(0),
    reduced = $state(false),
    playing = $state(false),
    ready = $state(false);
  let misses = $state<string[]>([]);
  let index: HTMLDialogElement,
    root: HTMLElement,
    reel = $state<HTMLDivElement>()!;
  const quiet = $derived(reduced || !!solo);
  const current = $derived(
    stops.reduce((a, v, i) => (Math.abs(v - p) < Math.abs(stops[a] - p) ? i : a), 0),
  );
  const a = $derived(curve(p / 0.94)),
    b = $derived(curve((p - 0.94) / 0.62)),
    c = $derived(curve((p - 2.49) / 0.78));
  const strip = $derived(Math.max(0, Math.min(2, current - 2)));
  let request = 0,
    last = 0,
    unit = 1;
  function stop() {
    playing = false;
    cancelAnimationFrame(request);
  }
  function seek(at: number) {
    p = at;
    if (!quiet) window.scrollTo({ top: Math.round(unit * p), behavior: "instant" });
  }
  function jump(i: number) {
    stop();
    index.close();
    if (solo) {
      location.assign("./#s" + (i + 1));
      return;
    }
    void goto("#s" + (i + 1), { shallow: true });
    if (quiet) document.getElementById("s" + (i + 1))?.scrollIntoView();
    else seek(stops[i]);
  }
  function run(now: number) {
    if (!playing) return;
    seek(Math.min(end, p + Math.min(70, now - last) / 3150));
    last = now;
    if (p === end) stop();
    else request = requestAnimationFrame(run);
  }
  function toggle() {
    if (playing) {
      stop();
      return;
    }
    if (p >= end - 0.003) seek(0);
    playing = true;
    last = performance.now();
    request = requestAnimationFrame(run);
  }
  function key(e: KeyboardEvent) {
    if (e.metaKey || e.altKey || e.ctrlKey || index.open || solo) return;
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      jump(Math.min(5, Math.max(0, current + (e.key === "ArrowRight" ? 1 : -1))));
    } else if (
      ["ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"].includes(e.key) ||
      (e.key === " " && e.target === document.body)
    )
      stop();
  }
  onMount(() => {
    const q = Number(new URL(location.href).searchParams.get("solo"));
    if (Number.isInteger(q) && q > 0 && q <= 6) solo = q;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    reduced = motion.matches;
    const target = () => stops[(solo || Number(location.hash.match(/^#s([1-6])$/)?.[1]) || 1) - 1];
    p = target();
    let alive = true;
    const fit = () => {
      if (quiet) return;
      unit = (root.offsetHeight - reel.offsetHeight) / end;
      seek(p);
    };
    function read() {
      if (!ready || quiet || playing) return;
      p = clamp(scrollY / (unit * end)) * end;
    }
    const restore = () => {
      stop();
      if (!quiet) seek(target());
    };
    const changed = async () => {
      stop();
      const n = current;
      reduced = motion.matches;
      await tick();
      if (!alive) return;
      if (quiet) document.getElementById("s" + (n + 1))?.scrollIntoView();
      else {
        fit();
        seek(stops[n]);
      }
    };
    const observer = new ResizeObserver(fit);
    void tick().then(() => {
      if (!alive) return;
      observer.observe(root);
      fit();
      if (quiet && !solo) document.getElementById("s" + (current + 1))?.scrollIntoView();
      ready = true;
    });
    window.addEventListener("popstate", restore);
    window.addEventListener("hashchange", restore);
    window.addEventListener("scroll", read, { passive: true });
    document.addEventListener("visibilitychange", stop);
    motion.addEventListener("change", changed);
    return () => {
      alive = false;
      stop();
      observer.disconnect();
      window.removeEventListener("scroll", read);
      window.removeEventListener("popstate", restore);
      window.removeEventListener("hashchange", restore);
      motion.removeEventListener("change", changed);
      document.removeEventListener("visibilitychange", stop);
    };
  });
  $effect(() => {
    const n = current + 1;
    if (ready && !quiet && location.hash !== "#s" + n && (n > 1 || location.hash))
      void goto("#s" + n, { shallow: true, replace: true });
  });
</script>

<svelte:head>
  <title>Backstretch · First exchange</title>
</svelte:head>
<svelte:window onkeydown={key} onwheel={stop} ontouchstart={stop} />
<main
  bind:this={root}
  class={{ quiet }}
  data-sveltekit-reload
  data-ready={ready ? "yes" : "no"}
  data-shot={current + 1}
>
  <header>
    <a class="brand" href="/motion-desk/" aria-label="Sakae study desk">
      <svg width="42" height="24" viewBox="0 0 42 24" fill="currentColor">
        <path d="M0 22 16 2h8L8 22zm11 0L27 2h13l-6 7h-5l-10 13zm11 0 8-10h8l-8 10z" />
      </svg>
      SAKAE
    </a>
    <button
      onclick={() => {
        stop();
        index.showModal();
      }}
    >
      Shot index <span>☰</span>
    </button>
  </header>
  <dialog bind:this={index}>
    <button onclick={() => index.close()}>Close ×</button>
    <h2>First exchange</h2>
    <p>A photographic study in six stills</p>
    {#each shots as shot, i}
      <div>
        <button onclick={() => jump(i)}>0{i + 1}　{shot[0]}</button><a href={"?solo=" + (i + 1)}>
          Solo ↗
        </a>
      </div>
    {/each}
    <a href="/motion-desk/">Return to studies ↗</a>
  </dialog>
  {#snippet picture(i: number)}
    {#if misses.includes(files[i])}
      <div class="missing">
        <p>{shots[quiet ? i : current][1]}</p>
        <button onclick={() => (misses = misses.filter((name) => name !== files[i]))}>
          Retry photograph ↻
        </button>
      </div>
    {:else}
      <img
        src={"/atlas50/relay/" + files[i] + ".webp"}
        alt={quiet ? shots[i][1] : ""}
        onerror={() => (misses = [...misses, files[i]])}
      />
    {/if}
  {/snippet}
  {#if quiet}
    {#each shots as shot, i}
      {#if !solo || i === solo - 1}
        <section id={"s" + (i + 1)}>
          <h2>0{i + 1}　{shot[0]}</h2>
          {#if i >= 2 && i <= 4}
            <div class="window" style:--strip={i - 2}>{@render picture(i)}</div>
          {:else}
            {@render picture(i)}
          {/if}
          <p>{shot[1]}</p>
          {#if solo}<a href={"./#s" + solo}>Open in sequence ↗</a>{/if}
        </section>
      {/if}
    {/each}
    {#if !solo}<a class="again" href="#s1">Replay ↑</a>{/if}
  {:else}
    {#each shots as shot, i}
      <div id={"s" + (i + 1)} class="anchor" style:top={stops[i] * 100 + "svh"}>
        <h2>{shot[0]}</h2>
        <p>{shot[1]}</p>
      </div>
    {/each}
    <div
      class="reel"
      bind:this={reel}
      style:--a={a}
      style:--b={b}
      style:--c={c}
      style:--strip={strip}
      style:--move={clamp((p - 1.41) / 1.2)}
    >
      <div class="lead" style:visibility={a >= 1 ? "hidden" : undefined}>{@render picture(0)}</div>
      <div class="title">
        <small>05 runners　 /　 1 kilometre</small>
        <h1>Back<span aria-hidden="true">↗</span><br />stretch</h1>
        <p>First exchange　 ·　 Eli to Mara</p>
      </div>
      <div class="wide">{@render picture(1)}</div>
      <div class="handoff" inert={p < 1.38 || p > 2.68}>
        <div class="window">{@render picture(2)}</div>
        <div class="phases">
          {#each shots.slice(2, 5) as shot, i}
            <button
              class={{ live: current === i + 2 }}
              disabled={p < 1.38 || p > 2.68}
              onclick={() => jump(i + 2)}
            >
              {shot[0]}
            </button>
          {/each}
        </div>
      </div>
      <div class="exit">
        {@render picture(5)}
        <div>
          <small>02　/　Underpass</small>
          <h2>Mara</h2>
        </div>
      </div>
      <div class="transport">
        <button
          class="play"
          onclick={toggle}
          aria-label={
            playing ? "Pause sequence" : p >= end - 0.003 ? "Replay sequence" : "Play sequence"
          }
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor">
            <path d={playing ? "M4 2h4v14H4zm7 0h4v14h-4z" : "M4 2v14l12-7z"} />
          </svg>
          {playing ? "Pause" : p >= end - 0.003 ? "Replay" : "Play"}
        </button>
        <div class="rail">
          {#each shots as shot, i}
            <button
              aria-label={shot[0]}
              aria-current={current === i ? "step" : undefined}
              onclick={() => jump(i)}
              style:--fill={
                clamp((p - stops[i]) / (stops[i + 1] - stops[i] || 1) + 0.04) * 100 + "%"
              }
            ></button>
          {/each}
        </div>
        <button class="advance" onclick={() => jump(current === 5 ? 0 : current + 1)}>
          {current === 0 ? "Scroll ↓" : current === 5 ? "Start ↑" : "Next ↓"}
        </button>
      </div>
    </div>
  {/if}
</main>

<style>
  :global(body:has(.reel)),
  :global(body:has(.quiet[data-shot])) {
    margin: 0;
    background: #10100f;
  }
  :global(body:has(main[data-shot] dialog[open])) {
    overflow: hidden;
  }
  * {
    margin: 0;
    box-sizing: border-box;
  }
  .anchor {
    position: absolute;
    left: 0;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(100%);
  }
  main {
    position: relative;
    background: #10100f;
    color: #f6f4ec;
    font:
      500 16px Manrope,
      sans-serif;
    --red: #ff5318;
    --g: 4vw;
    height: 427svh;
  }
  a,
  button {
    border: 0;
    background: none;
    color: inherit;
    text-decoration: none;
    font: inherit;
    padding: 10px 0;
    cursor: pointer;
  }
  button:hover,
  a:hover,
  .live {
    color: var(--red);
  }
  :focus-visible {
    outline: 3px solid #ff8918;
    outline-offset: 5px;
  }
  small,
  header button,
  .transport,
  dialog button,
  dialog a,
  .phases {
    font:
      400 clamp(11px, 1vw, 17px) "Space Mono",
      monospace;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  header,
  .transport {
    display: flex;
    align-items: center;
    justify-content: space-between;
    z-index: 10;
    left: 0;
    right: 0;
    padding: 2.4svh var(--g);
  }
  header {
    position: fixed;
    top: 0;
    background: linear-gradient(#0009, transparent);
  }
  header button {
    display: flex;
    align-items: center;
    gap: 1.2em;
  }
  header button span {
    font-size: 18px;
  }
  .brand {
    font:
      900 25px/0.8 "Barlow Condensed",
      sans-serif;
    letter-spacing: -0.02em;
    display: flex;
    align-items: center;
    gap: 6px;
    transform: skewX(-8deg);
  }
  svg {
    color: var(--red);
  }
  dialog {
    margin: auto;
    background: #141413;
    padding: clamp(17px, 4vw, 52px);
    color: #fff;
    width: min(94%, 560px);
    border: 1px solid #fff3;
  }
  dialog::backdrop {
    background: #000c;
  }
  dialog h2 {
    font-size: clamp(36px, 5vw, 66px);
    margin: 22px 0;
  }
  dialog p {
    margin: 16px auto 32px;
  }
  dialog div {
    display: flex;
    justify-content: space-between;
    border-top: 1px solid #fff4;
  }
  dialog > a {
    display: block;
    margin-top: 16px;
  }
  .reel {
    height: 100svh;
    position: sticky;
    top: 0;
    overflow: hidden;
  }
  .reel > div:not(.transport, .title),
  .lead img,
  .wide img,
  .exit img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .lead {
    transform: translateX(calc(-52% * var(--a)));
  }
  .lead img {
    object-position: 100% 5%;
  }
  .lead:after {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(90deg, #0008, #0003 35%, transparent 68%);
  }
  .title {
    position: absolute;
    left: 5vw;
    top: 48%;
    transform: translate(calc(-135% * var(--a)), -50%);
    text-shadow: 0 2px 17px #0002;
  }
  h1,
  h2 {
    font:
      900 min(15vw, 24svh)/0.75 "Barlow Condensed",
      sans-serif;
    text-transform: uppercase;
    letter-spacing: -0.016em;
    transform: skewX(-9deg);
  }
  h1 {
    margin: 0.16em 0 0.18em;
  }
  h1 span {
    font:
      500 0.67em/1 Manrope,
      sans-serif;
    color: var(--red);
    margin-left: 0.13em;
  }
  .title small {
    margin-left: 3vw;
  }
  .title p {
    font-size: clamp(14px, 1.25vw, 20px);
  }
  .wide {
    overflow: hidden;
    background: #10100f;
    transform: translateX(calc(100% - var(--a) * 100%)) scale(calc(1 - var(--b) * 0.22));
    opacity: calc(1 - var(--b));
  }
  .wide img {
    object-fit: contain;
    transform: scale(calc(1.16 - var(--a) * 0.16));
  }
  .handoff {
    transform: translateY(calc(100% - var(--b) * 100%)) translateX(calc(-48% * var(--c)));
    background: #10100f;
    display: grid;
    place-items: center;
  }
  .window {
    width: 100%;
    height: min(41vw, 75svh);
    overflow: hidden;
    position: relative;
    isolation: isolate;
  }
  .missing {
    position: relative;
    z-index: 4;
    display: grid;
    place-content: center;
    justify-items: center;
    gap: 12px;
    background: #141414;
    text-align: center;
    height: 100%;
    padding: 16px;
  }
  .missing button {
    color: #ff814b;
  }
  .lead:has(.missing) + .title,
  .exit:has(.missing) > div:not(.missing),
  .wide:has(.missing)::before {
    display: none;
  }
  .window img {
    height: 305%;
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, calc(-16.6667% - var(--strip) * 33.3333%));
  }
  .reel .window {
    width: 100%;
    height: min(67svh, 52vw);
    transform: translateY(-1svh);
  }
  .reel .window img {
    height: max(305%, 129vw);
    left: calc(56% - 12% * var(--move));
  }
  .phases {
    position: absolute;
    bottom: 10svh;
    display: flex;
    gap: 3em;
    text-shadow: 0 1px 4px #000;
  }
  .phases button {
    text-transform: uppercase;
    text-shadow: inherit;
  }
  .phases button[disabled] {
    visibility: hidden;
  }
  .exit {
    transform: translateX(calc(100% - var(--c) * 100%));
  }
  .exit img {
    object-position: 66% 0;
  }
  .exit div {
    position: absolute;
    left: 6%;
    bottom: 20%;
    text-shadow: 0 0 1em #0007;
  }
  .exit h2 {
    margin-top: 0.16em;
  }
  .transport {
    position: absolute;
    bottom: 0;
    gap: 3vw;
    background: linear-gradient(transparent, #0009);
  }
  .play,
  .advance {
    display: flex;
    align-items: center;
    gap: 12px;
    text-transform: uppercase;
  }
  .rail {
    display: flex;
    flex: 1;
    gap: 5px;
  }
  .rail button {
    flex: 1;
    height: 42px;
    display: grid;
    place-items: center;
  }
  .rail button:after {
    content: "";
    width: 100%;
    height: 2px;
    background: linear-gradient(90deg, var(--red) var(--fill), #fff7 var(--fill));
  }
  .rail button[aria-current]:after {
    background: var(--red);
  }
  .rail button:hover:after {
    height: 4px;
  }
  main.quiet {
    height: auto;
  }
  section {
    padding: 100px 6vw 44px;
    min-height: 100svh;
    display: grid;
    gap: 28px;
    align-content: center;
  }
  section h2 {
    font-size: clamp(45px, 8vw, 100px);
  }
  section > img {
    width: 100%;
    max-height: 65svh;
    object-fit: contain;
  }
  section .window {
    height: min(36vw, 75svh);
  }
  section a,
  .again {
    color: var(--red);
  }
  .again {
    display: block;
    padding: 2em 6vw;
  }
  @media (max-aspect-ratio: 1/1) {
    .lead {
      max-height: 78%;
    }
    .lead:after {
      background: linear-gradient(transparent 42%, #10100f 97%);
    }
    .lead img {
      object-position: 100% 0;
    }
    .title {
      top: auto;
      bottom: 15%;
      left: 8%;
      transform: translateX(calc(-135% * var(--a)));
    }
    .title small {
      margin-left: 5vw;
    }
    h1 {
      font-size: 25vw;
    }
    .wide img {
      object-fit: cover;
      object-position: calc(12% + var(--a) * 66%) 50%;
      height: min(56svh, 79vw);
      top: 50%;
      transform: translateY(-50%);
    }
    .wide:before {
      content: "Eli / Mara";
      font:
        900 14vw/0.9 "Barlow Condensed",
        sans-serif;
      text-transform: uppercase;
      position: absolute;
      top: 10%;
      left: 5%;
      letter-spacing: -0.02em;
      transform: skewX(-8deg);
    }
    .reel .window,
    section .window {
      height: 77vw;
    }
    .exit img {
      object-position: 68%;
    }
    .exit h2 {
      font-size: 21vw;
    }
    .exit div {
      left: 5%;
      bottom: 14%;
    }
    .exit img {
      object-position: 59% 10%;
      height: 86%;
      mask-image: linear-gradient(black 66%, transparent 100%);
    }
    .phases {
      bottom: 18%;
      font-size: 12px;
      gap: 2em;
    }
    .rail {
      gap: 3px;
    }
  }
</style>
