<script lang="ts">
  import { onMount } from "svelte";
  import { sprint } from "./sprint";
  import Lenis from "lenis";
  import { pad, type Site } from "./book";
  import { course } from "./course";
  let { site }: { site: Site } = $props();
  const names = ["Stadium", "Underpass", "Market", "Viaduct", "Cinder oval"];
  const runners = ["Eli", "Mara", "Teo", "Jules", "Nia"];
  const notes = [
    "Five runners. One kilometre. Follow the orange baton through the city.",
    "Eli drives off the line. His first three steps carry him out of the stadium shade.",
    "He holds the inside of lane four. Mara waits at the tunnel mouth.",
    "Mara reaches back. Eli lets go only when her fingers close.",
    "The crowd drops away. Mara runs by the sound of her own feet.",
    "Each pillar hides the daylight for a stride. She keeps her eyes on the exit.",
    "Two sets of steps ring off the concrete. Teo has started his run.",
    "They meet in the last patch of shade. Teo takes the baton into the sun.",
    "The morning stalls are already open. Teo aims for the gap between two carts.",
    "A crate juts into his path. He drops a shoulder and slips past.",
    "He swings wide around the last stall. Jules is moving along the kerb.",
    "Teo calls out once. A hand opens behind Jules and the baton changes hands.",
    "Jules climbs onto the bridge. The river flashes between the steel beams.",
    "A gust cuts across the span. Jules tucks the baton close.",
    "Nia looks back once, then accelerates. Their strides fall into sync.",
    "For a fraction of a second they both hold it. Then Nia is alone.",
    "The tunnel opens onto the cinder oval. Nia hears the crowd again.",
    "She leans into the bend. The finish tape comes into view.",
    "One last straight. Four teammates wait on the other side.",
    "Nia breaks the tape. Five runners carried the baton a kilometre without a drop.",
  ];
  const pages = $derived(site.acts.flat());
  let root: HTMLDivElement,
    dialog: HTMLDialogElement,
    canvas: HTMLCanvasElement,
    scene: HTMLCanvasElement;
  let solo = $state(0),
    position = $state(0),
    playing = $state(false),
    speed = $state(1),
    calm = $state(false);
  const n = $derived(position >= 18.999 ? 19 : Math.min(18, Math.round(position))),
    leg = $derived(Math.floor(n / 4)),
    done = $derived(position >= 18.999);
  let seek: (value: number) => void = () => {};
  function jump(value: number) {
    playing = false;
    if (solo) {
      location.assign("./#s" + (value + 1));
      return;
    }
    seek(value);
    history.replaceState(history.state, "", "#s" + (value + 1));
  }
  function toggle() {
    if (done) jump(0);
    playing = !playing;
  }
  function stop() {
    playing = false;
  }
  function handleKey(e: KeyboardEvent) {
    if (dialog.open || e.metaKey || e.ctrlKey || e.altKey || solo) return;
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      jump(Math.max(0, Math.min(19, n + (e.key === "ArrowRight" ? 1 : -1))));
    } else if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(e.key))
      stop();
  }
  onMount(() => {
    const query = Number(new URL(location.href).searchParams.get("solo"));
    if (Number.isInteger(query) && query > 0 && query <= 20) {
      solo = query;
      position = solo - 1;
    }
    const finish = new Image();
    finish.src = "/atlas50/relay/5.webp";
    const pref = matchMedia("(prefers-reduced-motion: reduce)");
    calm = pref.matches;
    let smooth: Lenis | undefined;
    function setup() {
      calm = pref.matches;
      smooth?.destroy();
      smooth = calm || solo ? undefined : new Lenis({ lerp: 0.075, wheelMultiplier: 0.87 });
    }
    setup();
    pref.addEventListener("change", setup);
    const target = Number(location.hash.match(/^#s(\d+)$/)?.[1]);
    let linked = -1,
      step = 0,
      raf = 0,
      last = 0,
      old = -1;
    function size() {
      step = root.querySelector("section")!.getBoundingClientRect().height;
      old = -1;
    }
    const resize = new ResizeObserver(size);
    resize.observe(root);
    size();
    seek = (value) => {
      position = value;
      const y = Math.round(value * step);
      if (smooth) smooth.scrollTo(y, { immediate: true, force: true });
      else window.scrollTo({ top: y, behavior: "instant" });
    };
    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      smooth?.raf(now);
      if (!solo && step) {
        if (playing && !document.hidden && !dialog.open) {
          seek(Math.min(19, position + (Math.min(65, now - last) * speed) / 2800));
          if (position >= 19) playing = false;
        } else if (!playing) {
          const actual = Math.min(19, Math.max(0, scrollY / step));
          position = Math.abs(actual - Math.round(actual)) < 0.002 ? Math.round(actual) : actual;
        }
      }
      last = now;
      if (!solo && linked !== n) {
        if (linked >= 0) history.replaceState(history.state, "", "#s" + (n + 1));
        linked = n;
      }
      const value = calm ? n : position;
      if (value !== old) {
        const distance =
          value < 3.5 ? value / 3.5 : value < 15.5 ? (value + 0.5) / 4 : 4 + (value - 15.5) / 3.5;
        course(canvas, distance, calm);
        sprint(scene, value);
        old = value;
      }
    }
    raf = requestAnimationFrame(() => {
      if (!solo && target >= 1 && target <= 20) seek(target - 1);
      raf = requestAnimationFrame(frame);
      root.dataset.ready = "yes";
    });
    return () => {
      cancelAnimationFrame(raf);
      smooth?.destroy();
      pref.removeEventListener("change", setup);
      resize.disconnect();
    };
  });
</script>

<svelte:window onwheel={stop} ontouchmove={stop} onkeydown={handleKey} />
<div class="relay" data-sveltekit-reload bind:this={root}>
  <main>
    <div class={["stage", { moving: !calm && n > 0 && !done }]}>
      <canvas class="race" bind:this={scene} aria-hidden="true"></canvas>
      {#each names as name, i}
        {const amount = $derived(
          calm
            ? Number(leg === i)
            : i === 0
              ? Math.max(0, 1 - position / 0.68)
              : i === 4
                ? Math.max(0, (position - 18.68) / 0.32)
                : 0,
        )}
        {#if amount > 0}
          <div
            class="shot"
            data-leg={i}
            style:--cut={amount}
            style:--push={calm ? 0 : Math.max(0, position - i * 4) / 4}
          >
            <img
              src={"/atlas50/relay/" + (i + 1) + ".webp"}
              alt={name + " · " + runners[i] + " carries the orange baton"}
              style:object-position={["98% 12%", "68% 50%", "76% 40%", "58% 60%", "40% 35%"][i]}
            />
          </div>
        {/if}
      {/each}
      <div class="shade"></div>
      <header>
        <a href="/atlas50/" aria-label="Return to Atlas review desk">↖ Review desk</a>
        <b><i></i> City relay　/　013</b>
        <button
          onclick={() => {
            stop();
            dialog.showModal();
          }}
        >
          Index　{pad(n + 1)} / 20　☰
        </button>
      </header>
      <div class="copy">
        {#key n}
          <div class="caption">
            <div class="eyebrow"><em>{pad(leg + 1)}</em> {names[leg]}　 /　 {runners[leg]}</div>
            {#if n === 0}
              <h1>Back<br />stretch<span>.</span></h1>
            {:else}
              <h2>{pages[n]}<span>.</span></h2>
            {/if}
            <p>{notes[n]}</p>
          </div>
        {/key}
        {#if solo}
          <a class="play" href={"./#s" + solo}>Open in story ↗</a>
        {:else}
          <div class="controls">
            <button class="play" onclick={toggle}>
              {playing ? "Ⅱ　Pause" : done ? "↺　Replay" : "▶　Play relay"}
            </button>
            <button
              class="speed"
              aria-label={"Playback speed " + speed + " times"}
              onclick={() =>
                (speed = speed === 1 ? 1.5 : speed === 1.5 ? 2 : speed === 2 ? 0.5 : 1)
              }
            >
              {speed}×
            </button>
            {#if !playing && !done}<small>↓　Scroll to run</small>{/if}
          </div>
        {/if}
      </div>
      <div class="track">
        <div class="readout">
          <button aria-label="Previous scene" disabled={!n} onclick={() => jump(n - 1)}>←</button>
          <span>
            {Math.round(
              position < 3.5
                ? (position * 200) / 3.5
                : position < 15.5
                  ? (position + 0.5) * 50
                  : 800 + ((position - 15.5) * 200) / 3.5,
            )}
            m / 1,000 m
          </span>
          <button aria-label="Next scene" disabled={n === 19} onclick={() => jump(n + 1)}>→</button>
        </div>
        <canvas bind:this={canvas} aria-hidden="true"></canvas>
        <nav aria-label="Course">
          {#each names as title, i}
            <button
              aria-label={title}
              aria-current={leg === i ? "step" : undefined}
              onclick={() => jump(i * 4)}
            >
              {pad(i + 1)} <strong>{title}</strong>
            </button>
          {/each}
        </nav>
      </div>
    </div>
    {#each pages as title, i}
      {#if !solo || solo === i + 1}
        <section id={"s" + (i + 1)} aria-label={title}><span>{title}. {notes[i]}</span></section>
      {/if}
    {/each}
  </main>
  <footer>
    <a
      href={solo ? "./#s" + solo : "./#s1"}
      onclick={(e) => {
        if (!solo) {
          e.preventDefault();
          jump(0);
        }
      }}
    >
      {solo ? "Open in story" : "Replay"} ↑
    </a><a href="/atlas50/">Review desk</a><a href="/atlas50/switchyard/">Next site ↗</a>
  </footer>
  <dialog bind:this={dialog} data-lenis-prevent aria-label="Relay index">
    <button onclick={() => dialog.close()}>Close ×</button>
    {#each pages as title, i}
      {#if i % 4 === 0}<h3>{names[i / 4]} · {runners[i / 4]}</h3>{/if}
      <div>
        <a
          href={"./#s" + (i + 1)}
          onclick={(e) => {
            if (!solo && !e.metaKey && !e.ctrlKey) {
              e.preventDefault();
              dialog.close();
              jump(i);
            }
          }}
        >
          {pad(i + 1)}　{title}
        </a><a href={"?solo=" + (i + 1)}>Solo ↗</a>
      </div>
    {/each}
  </dialog>
</div>

<style>
  :global(body:has(.relay)) {
    margin: 0;
    background: #111;
  }
  :global(body:has(.relay dialog[open])) {
    overflow: hidden;
  }
  .relay {
    --red: #ff5528;
    --white: #fff9ed;
    color: var(--white);
    font:
      400 clamp(11px, 1vw, 16px)/1.4 "Space Mono",
      monospace;
    text-transform: uppercase;
    --edge: 4.5vw;
    --vh: 100svh;
  }
  * {
    box-sizing: border-box;
  }
  button,
  a {
    font: inherit;
    color: inherit;
    background: none;
    border: 0;
    text-transform: inherit;
    text-decoration: none;
    cursor: pointer;
    padding: 10px 0;
  }
  button:hover,
  a:hover,
  button[aria-current] {
    color: var(--red);
  }
  button:disabled {
    opacity: 0.35;
    cursor: default;
  }
  section {
    height: 66svh;
    pointer-events: none;
  }
  section:first-of-type {
    margin-top: calc(-1 * var(--vh));
  }
  section:last-child {
    height: var(--vh);
  }
  section span {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  .stage {
    isolation: isolate;
    position: sticky;
    top: 0;
    height: var(--vh);
    overflow: hidden;
    background: #121212;
  }
  .shot,
  .shade {
    position: absolute;
    inset: 0;
    z-index: -2;
  }
  .shot {
    clip-path: polygon(
      calc(115% - var(--cut) * 130%) 0,
      100% 0,
      100% 100%,
      calc(130% - var(--cut) * 130%) 100%
    );
  }
  .shot img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transform: scale(calc(1 + var(--push) * 0.145));
    transform-origin: 75% 45%;
  }
  .shade {
    z-index: -1;
    background:
      linear-gradient(90deg, #080909e3, transparent 70%),
      linear-gradient(#0007, transparent 23%, transparent 50%, #070808 99%);
  }
  header,
  footer,
  .readout,
  nav,
  dialog div,
  .controls {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  header,
  footer {
    padding: 1.8vh var(--edge);
  }
  header {
    border-bottom: 1px solid #fff4;
  }
  header b {
    display: flex;
    align-items: center;
    gap: 14px;
    letter-spacing: 0.12em;
  }
  i {
    display: inline-block;
    width: 33px;
    height: 19px;
    transform: skew(-24deg);
    background: repeating-linear-gradient(90deg, var(--red) 0 7px, transparent 7px 11px);
  }
  .copy {
    position: absolute;
    left: var(--edge);
    bottom: 24%;
    width: 48%;
    text-shadow: 0 2px 12px #0004;
  }
  .eyebrow {
    display: flex;
    align-items: center;
    gap: 12px;
    letter-spacing: 0.1em;
  }
  em {
    background: var(--red);
    font-style: normal;
    color: #111;
    padding: 3px 9px;
    font-weight: bold;
    text-shadow: none;
  }
  h1 {
    width: max-content;
  }
  h1,
  h2 {
    font:
      900 min(12vw, 17svh)/0.81 "Barlow Condensed",
      sans-serif;
    letter-spacing: -0.035em;
    transform: skew(-8deg);
    margin: 0.14em 0 0.18em 0.03em;
  }
  h2 {
    font-size: min(9vw, 14svh);
    text-wrap: balance;
    max-width: 10ch;
  }
  h1 span,
  h2 span,
  dialog h3 {
    color: var(--red);
  }
  p {
    font:
      500 clamp(15px, 1.35vw, 23px)/1.45 Manrope,
      sans-serif;
    text-transform: none;
    max-width: 36ch;
    margin: 0 0 2.5vh;
  }
  .controls {
    justify-content: start;
    gap: 1em;
  }
  .play,
  .speed {
    display: inline-block;
    text-shadow: none;
    padding: 14px 22px;
    font-weight: bold;
  }
  .play {
    background: var(--red);
    color: #100f0d;
  }
  .speed {
    border: 1px solid #fff8;
    padding-inline: 13px;
  }
  .play:hover {
    background: var(--white);
    color: black;
  }
  small {
    font-size: inherit;
    margin-left: 1em;
  }
  .track {
    position: absolute;
    bottom: 1.4vh;
    left: var(--edge);
    right: var(--edge);
  }
  .readout {
    gap: 14px;
    justify-content: end;
    height: 22px;
  }
  .readout button {
    font-size: 24px;
  }
  .track canvas {
    width: 100%;
    height: 60px;
    display: block;
  }
  strong {
    font-weight: 400;
  }
  footer {
    position: relative;
    min-height: 20svh;
    background: var(--red);
    color: #101010;
  }
  footer a:hover {
    color: white;
  }
  dialog {
    border: 1px solid #fff5;
    background: #121212;
    color: inherit;
    width: min(92vw, 570px);
    padding: 22px;
    max-height: 87svh;
  }
  dialog::backdrop {
    background: #080808bf;
  }
  dialog div {
    border-top: 1px solid #fff3;
  }
  dialog button {
    position: sticky;
    top: 0;
    background: #121212;
    width: 100%;
    text-align: right;
  }
  @media (prefers-reduced-motion: no-preference) {
    .caption {
      animation: arrive 0.48s cubic-bezier(0.18, 0.75, 0.24, 1) both;
    }
  }
  @keyframes arrive {
    from {
      opacity: 0.15;
      translate: 0 18px;
    }
    to {
      opacity: 1;
      translate: 0 0;
    }
  }
  @media (max-aspect-ratio: 1/1) {
    .shot {
      bottom: 25%;
    }
    .shade {
      background: linear-gradient(#000a, transparent 20%, #0001 32%, #0b0b0bd9 62%, #101010 75%);
    }
    .copy {
      width: 90%;
      bottom: 22%;
    }
    h1 {
      font-size: min(21vw, 11svh);
    }
    h2 {
      font-size: min(15vw, 9svh);
      max-width: 14ch;
    }
    p {
      max-width: 38ch;
      margin-bottom: 1.6vh;
    }
    header b {
      display: none;
    }
    nav button:not([aria-current]) strong {
      display: none;
    }
    .play,
    .speed {
      padding: 12px 14px;
    }
    small {
      margin: 0;
    }
  }
  @media (max-height: 690px) {
    .copy {
      bottom: 25%;
    }
    .track canvas {
      height: 52px;
    }
    .track {
      bottom: 0;
    }
    h1 {
      font-size: 13svh;
    }
    h2 {
      font-size: 10svh;
    }
    .play,
    .speed {
      padding: 8px 12px;
    }
    p {
      margin-bottom: 10px;
      font-size: 14px;
    }
  }
  @media (max-height: 540px) {
    .copy {
      bottom: 24%;
      width: 65%;
    }
    .track {
      bottom: 0;
    }
    .track canvas {
      display: none;
    }
    header {
      padding-block: 0;
    }
    .readout {
      height: 18px;
    }
    nav button {
      padding-block: 6px;
    }
    .eyebrow {
      display: none;
    }
    p {
      max-width: 52ch;
    }
    .play,
    .speed {
      padding-block: 6px;
    }
    h2 {
      max-width: 16ch;
    }
  }
  @media (max-width: 355px) {
    small {
      display: none;
    }
    .copy {
      bottom: 23%;
    }
    h1 {
      font-size: 11svh;
    }
    h2 {
      font-size: 9svh;
    }
    p {
      font-size: 13px;
    }
  }
  @media (max-aspect-ratio: 1/1) {
    .shot[data-leg="4"] {
      background: #101010;
      bottom: 0;
      padding-top: 9svh;
    }
    .shot[data-leg="4"] img {
      height: min(76vw, 45svh);
      transform: none;
      mask-image: linear-gradient(black 70%, transparent);
    }
  }

  .race {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    z-index: -3;
    display: block;
  }
  .moving h2 {
    font-size: min(6.4vw, 11svh);
  }
  .moving .shade {
    background:
      linear-gradient(90deg, #101010ed, transparent 63%),
      linear-gradient(#0009, transparent 22%, transparent 64%, #0c0c0cec 87%);
  }
  @media (max-aspect-ratio: 1/1) {
    .moving .shade {
      background: linear-gradient(
        #0009,
        transparent 18%,
        transparent 44%,
        #101010ee 55%,
        #0e0e0e 75%
      );
    }
    .moving .copy {
      bottom: 19%;
    }
    .moving h2 {
      font-size: min(9vw, 5.5svh);
      max-width: 100%;
      margin: 0.15em 0;
    }
    .moving p {
      font-size: clamp(13px, 1.8svh, 16px);
      margin-bottom: 1svh;
    }
  }
  @media (max-height: 690px) and (max-aspect-ratio: 1/1) {
    .moving .eyebrow {
      display: none;
    }
    .moving .copy {
      bottom: 21%;
    }
    .moving h2 {
      font-size: min(7.8vw, 4.5svh);
    }
  }
  @media (max-height: 540px) and (min-aspect-ratio: 1/1) {
    .moving .copy {
      width: 46%;
    }
    .moving small {
      display: none;
    }
  }
</style>
