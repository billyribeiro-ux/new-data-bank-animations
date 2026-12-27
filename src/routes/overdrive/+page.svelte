<script lang="ts">
  import "#lib/base.css";
  import { worlds, two, sample } from "#lib/overdrive/catalog";
  import { shot } from "#lib/overdrive/motion";
  import View from "#lib/overdrive/View.svelte";
  import { onMount } from "svelte";
  let r = $state(0),
    time = $state(0.46),
    paused = $state(false);
  const covers = [80, 43, 81, 124, 74, 191];
  const room = $derived(worlds[r]),
    d = $derived(covers[r]);
  onMount(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let last = performance.now(),
      raf = 0;
    function tick(now: number) {
      if (!paused && !motion.matches) time += Math.min(54, now - last) * 0.00054;
      last = now;
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  });
</script>

<svelte:head>
  <title>Overdrive — Six races</title>
</svelte:head>
<main>
  <div class="art" style:background-image={"url(/overdrive/" + (r * 240 + d) + ".webp)"}>
    <View
      frame={{ time, id: shot(r, sample(r, d), 0), tilt: 0, seed: room.works[d].v, chapter: 0 }}
    />
  </div>
  <nav>
    <a href="/vitrine/">Vitrine ↗</a><a href="/overdrive/plans/">Run finder</a><a
      href="/overdrive/lab/"
    >
      Motion lab
    </a><a href="/sections/">Sections ↗</a>
  </nav>
  <article>
    <div class="pre"><i></i> NIGHT SERIES / {two(r + 1)} — 06</div>
    <h1>OVER<span>DRIVE</span></h1>
    <p>Six races. Thirty-eight shots per run.<br />Take the controls and direct the replay.</p>
    <a class="start" href={"/overdrive/" + room.key + "/" + room.works[d].slug + "/"}>
      Start {room.name} ↗
    </a>
  </article>
  <div class="series">
    <div class="meta">
      <span>01–06 / Choose a series</span><button onclick={() => (paused = !paused)}>
        {paused ? "Play ▶" : "Pause Ⅱ"}
      </button>
    </div>
    <div class="grid">
      {#each worlds as world, i}
        <a
          class={{ current: r === i }}
          onpointerenter={() => (r = i)}
          onfocus={() => (r = i)}
          href={"/overdrive/" + world.key + "/"}
        >
          <img src={"/overdrive/" + (240 * i + covers[i]) + ".webp"} alt="" /><small>
            {two(i + 1)} /
          </small><strong>{world.name}</strong>
        </a>
      {/each}
    </div>
  </div>
</main>

<style>
  main {
    isolation: isolate;
    position: relative;
    min-height: 100dvh;
    background: #080914;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 0 4vw 3vh;
    color: #f8f8ec;
  }
  .art {
    background-size: cover;
    background-position: center;
    z-index: -1;
    position: absolute;
    inset: 0;
    overflow: hidden;
  }
  nav,
  .meta,
  .pre {
    display: flex;
    align-items: center;
    gap: 2.6vw;
    font: clamp(11px, 1vw, 17px) var(--mono);
  }
  nav {
    height: 8vh;
    border-bottom: 1px solid #ffffff50;
  }
  nav a:first-child {
    margin-right: auto;
  }
  nav a:hover {
    color: #dfff33;
  }
  .pre {
    color: #dfff33;
    gap: 1rem;
  }
  i {
    width: 6em;
    height: 1.2em;
    transform: skew(-25deg);
    background: repeating-linear-gradient(90deg, #dfff33 0 12px, transparent 12px 17px);
  }
  article {
    padding: 4vh 0;
  }
  h1 {
    font:
      italic 700 min(15.7vw, 18vh)/0.76 "Barlow Condensed",
      sans-serif;
    letter-spacing: -0.05em;
    margin: 0.11em 0 0.17em -0.02em;
  }
  h1 span {
    display: block;
    color: #dfff33;
  }
  p {
    font:
      500 clamp(14px, 1.23vw, 22px)/1.4 Manrope,
      sans-serif;
  }
  .start {
    margin-top: 2.5vh;
    display: inline-block;
    background: #dfff33;
    color: #090b14;
    font:
      700 clamp(14px, 1.35vw, 23px) Manrope,
      sans-serif;
    padding: 0.7em 1.6em;
    transform: skew(-9deg);
  }
  .meta {
    justify-content: space-between;
    text-transform: uppercase;
    margin-bottom: 0.9vh;
  }
  button {
    font: inherit;
    color: inherit;
    background: transparent;
    border: 0;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 0.55vw;
  }
  .grid a {
    align-items: flex-start;
    height: min(13vh, 10vw);
    position: relative;
    isolation: isolate;
    padding: 0.7vw;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    border-bottom: 3px solid transparent;
  }
  .grid .current {
    border-color: #dfff33;
    color: #dfff33;
  }
  img {
    position: absolute;
    inset: 0;
    z-index: -1;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  small {
    font: clamp(10px, 1vw, 15px) var(--mono);
  }
  strong {
    font:
      italic 700 2.6vw/1 "Barlow Condensed",
      sans-serif;
    text-transform: uppercase;
  }
  @media (max-aspect-ratio: 1/1) {
    .art {
      height: 74%;
      top: 3%;
    }
    article {
      padding: 30vh 0 3vh;
    }
    h1 {
      font-size: min(26vw, 12vh);
    }
    p {
      font-size: 14px;
    }
    .grid {
      grid-template-columns: repeat(3, 1fr);
      gap: 4px;
    }
    .grid a {
      align-items: flex-start;
      height: min(20vw, 10vh);
      padding: 1.4vw;
    }
    strong {
      font-size: 5vw;
    }
    .pre {
      font-size: 11px;
    }
    nav {
      font-size: clamp(9px, 2.7vw, 14px);
      gap: 2vw;
    }
  }
</style>
