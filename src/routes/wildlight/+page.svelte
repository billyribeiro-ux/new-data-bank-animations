<script lang="ts">
  import "#lib/base.css";
  import { onMount } from "svelte";
  import { worlds, sample, two } from "#lib/wildlight/catalog";
  import { shot } from "#lib/wildlight/motion";
  import View from "#lib/wildlight/View.svelte";
  let selected = $state(0),
    time = $state(0.46),
    paused = $state(false),
    tilt = $state(0);
  const covers = [80, 43, 81, 124, 74, 191];
  const room = $derived(worlds[selected]),
    d = $derived(covers[selected]);
  onMount(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let last = performance.now(),
      raf = 0;
    function step(now: number) {
      if (!paused && !media.matches) time += Math.min(54, now - last) * 0.00056;
      last = now;
      raf = requestAnimationFrame(step);
    }
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  });
</script>

<svelte:head>
  <title>Wildlight — Moving landscapes</title>
</svelte:head>
<svelte:window
  onpointermove={(e) => {
    if (!paused && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      tilt = e.clientX / innerWidth - 0.5;
  }}
/>
<main>
  <div class="sky" style:background-image={"url(/wildlight/" + (selected * 240 + d) + ".webp)"}>
    {#key selected}
      <div class="sweep">
        <View
          frame={{
            time,
            id: shot(selected, sample(selected, d), 0),
            tilt,
            seed: room.works[d].v,
            chapter: 0,
          }}
        />
      </div>
    {/key}
  </div>
  <nav>
    <a href="/vitrine/">← Vitrine</a><a href="/wildlight/plans/">Trail finder</a><a
      href="/wildlight/lab/"
    >
      Motion lab
    </a><a href="/sections/">Sections ↗</a>
  </nav>
  <article>
    <div class="tag">
      <svg width="51" height="22" viewBox="0 0 51 22" aria-hidden="true">
        <path
          d="M1 20L17 4l8 8L34 1l16 19H1M10 20l8-9 8 9 10-11 7 11"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
        />
      </svg>
      FIELD NOTES &nbsp; / &nbsp; VOL. {two(selected + 1)}
    </div>
    <h1>Wildlight</h1>
    <p>{room.subject} &nbsp;·&nbsp; 42 chapters</p>
    <a class="open" href={"/wildlight/" + room.key + "/" + room.works[d].slug + "/"}>
      Travel through {room.name} <span>↗</span>
    </a>
  </article>
  <div class="foot">
    <div class="legend">
      Choose a landscape<button onclick={() => (paused = !paused)}>
        {paused ? "Play ▷" : "Pause Ⅱ"}
      </button>
    </div>
    <div class="cards">
      {#each worlds as world, i}
        <a
          class={{ current: i === selected }}
          href={"/wildlight/" + world.key + "/"}
          onpointerenter={() => (selected = i)}
          onfocus={() => (selected = i)}
        >
          <img src={"/wildlight/" + (240 * i + covers[i]) + ".webp"} alt="" /><span>
            {two(i + 1)} /
          </span><strong>{world.name}</strong><b>↗</b>
        </a>
      {/each}
    </div>
  </div>
</main>

<style>
  main {
    isolation: isolate;
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    background: #121931;
    color: #fff7de;
    min-height: 100svh;
    padding: 0 4.5vw 4vh;
    font: clamp(12px, 1vw, 18px) var(--mono);
  }
  .sky,
  .sky:after,
  .sweep {
    position: absolute;
    inset: 0;
  }
  .sky {
    z-index: -1;
    background-size: cover;
    overflow: hidden;
  }
  .sky:after {
    content: "";
    background:
      linear-gradient(90deg, #0b172aa6, transparent 63%),
      linear-gradient(#050c1c66, transparent 30%, transparent 51%, #040919cf);
  }
  @media (prefers-reduced-motion: no-preference) {
    .sweep {
      animation: sail 1.35s cubic-bezier(0.15, 0.68, 0.26, 1);
    }
    @keyframes sail {
      from {
        transform: scale(1.095);
      }
      to {
        transform: scale(1);
      }
    }
  }
  nav,
  .legend,
  .tag,
  .open {
    display: flex;
    gap: 2.2vw;
    align-items: center;
  }
  nav {
    height: 9svh;
    min-height: 50px;
    border-bottom: 1px solid #fff9;
  }
  nav a:first-child,
  .legend button {
    margin-right: auto;
  }
  .legend button {
    margin-left: auto;
    margin-right: 0;
    background: none;
    border: 0;
    color: inherit;
    font: inherit;
  }
  article {
    margin: 6vh 0;
  }
  .tag {
    letter-spacing: 0.13em;
    gap: 1rem;
    color: #ffe5a9;
  }
  h1 {
    font: 400 min(18vw, 27vh)/1.04 var(--serif);
    letter-spacing: -0.053em;
    text-transform: none;
    margin: 0.02em 0 0.065em -0.035em;
  }
  p {
    font: 500 clamp(16px, 1.5vw, 35px) Manrope;
  }
  .open {
    font: 700 clamp(14px, 1.03vw, 20px) Manrope;
    color: #111e2e;
    border-radius: 100px;
    padding: 0.8em 1.5em;
    width: fit-content;
    background: #fff1c7;
    margin-top: 3vh;
  }
  .open span {
    font: 1.5em var(--mono);
  }
  .legend {
    padding: 10px 0 16px;
  }
  .cards {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 1vw;
  }
  .cards a {
    position: relative;
    isolation: isolate;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 1vw;
    height: clamp(96px, 10vw, 20vh);
    text-shadow: 0 1px 5px #020819;
  }
  .cards a:after,
  .cards img {
    position: absolute;
    inset: 0;
    z-index: -1;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .cards a:after {
    content: "";
    background: linear-gradient(#0609166b, transparent 40%, #010918cc);
  }
  .cards strong {
    font: italic 400 min(2.56vw, 6vh)/1 var(--serif);
  }
  .cards b {
    position: absolute;
    right: 8%;
    top: 10%;
  }
  .current,
  .cards a:focus-visible {
    outline: 1px solid #ffebae;
    outline-offset: 4px;
  }
  @media (max-width: 800px) {
    nav {
      font: 11px var(--mono);
      gap: 2vw;
    }
    .cards {
      grid-template-columns: repeat(3, 1fr);
      gap: 11px;
    }
    .cards a {
      padding: 8px;
      height: clamp(73px, 12vh, 124px);
    }
    .cards strong {
      font-size: clamp(20px, 5.5vw, 34px);
    }
    .sky:after {
      background: linear-gradient(#060a2180, transparent 22%, #080e28e6 90%);
    }
    h1 {
      font-size: 23vw;
    }
    article {
      margin: 5vh 0 7vh;
    }
    .legend {
      font-size: 12px;
    }
    .tag {
      font-size: 11px;
    }
  }
  @media (max-width: 365px) {
    nav {
      font-size: 10px;
    }
    .cards strong {
      font-size: 18px;
    }
  }
  .foot {
    position: relative;
  }
  .cards a {
    color: #fff9ec;
  }
  .legend button {
    padding: 0;
  }
  article {
    margin: 3vh 0;
  }
  @media (max-width: 800px) {
    .sky:after {
      background: linear-gradient(#050e2280, #05122975 32%, #09132550 58%, #050d20bf);
    }
    article {
      text-shadow: 0 1px 12px #01091b80;
    }
    .open {
      text-shadow: none;
    }
  }
</style>
