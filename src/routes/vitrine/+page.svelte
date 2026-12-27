<script lang="ts">
  import "#lib/base.css";
  import { worlds, two, sample } from "#lib/vitrine/catalog";
  import { shot } from "#lib/vitrine/motion";
  import View from "#lib/vitrine/View.svelte";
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
  <title>Vitrine — Six collections</title>
</svelte:head>
<main>
  <div class="art" style:background-image={"url(/vitrine/" + (r * 240 + d) + ".webp)"}>
    <View
      frame={{ time, id: shot(r, sample(r, d), 0), tilt: 0, seed: room.works[d].v, chapter: 0 }}
    />
  </div>
  <nav>
    <a href="/overdrive/">← Overdrive</a><a href="/vitrine/plans/">Piece finder</a><a
      href="/vitrine/lab/"
    >
      Motion lab
    </a><a href="/wildlight/">Wildlight ↗</a>
  </nav>
  <article>
    <div class="pre"><i></i> ATELIER / {two(r + 1)} — 06</div>
    <h1>Vitrine<span>✧</span></h1>
    <p>
      Six collections in motion.<br />Turn the objects in the light and collect your favourite
      views.
    </p>
    <a class="start" href={"/vitrine/" + room.key + "/" + room.works[d].slug + "/"}>
      View {room.name} ↗
    </a>
  </article>
  <div class="series">
    <div class="meta">
      <span>01–06 / Choose a collection</span><button onclick={() => (paused = !paused)}>
        {paused ? "Play ▶" : "Pause Ⅱ"}
      </button>
    </div>
    <div class="grid">
      {#each worlds as world, i}
        <a
          class={{ current: r === i }}
          onpointerenter={() => (r = i)}
          onfocus={() => (r = i)}
          href={"/vitrine/" + world.key + "/"}
        >
          <img src={"/vitrine/" + (240 * i + covers[i]) + ".webp"} alt="" /><small>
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
    background: #f9f4ed;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 0 4vw 3vh;
    color: #302235;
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
    border-bottom: 1px solid #30223566;
  }
  nav a:first-child {
    margin-right: auto;
  }
  nav a:hover {
    color: #693859;
  }
  .pre {
    color: #693859;
    gap: 1rem;
  }
  i {
    width: 6em;
    height: 1.2em;
    transform: skew(-25deg);
    background: repeating-linear-gradient(90deg, #693859 0 12px, transparent 12px 17px);
  }
  article {
    padding: 4vh 0;
  }
  h1 {
    font: italic 400 min(14vw, 23vh)/1 var(--serif);
    letter-spacing: -0.06em;
    margin: 0.09em 0 0.12em -0.02em;
  }
  h1 span {
    font: 400 0.35em/1 serif;
    vertical-align: top;
    color: #693859;
  }
  article p {
    max-width: min(36vw, 33ch);
  }
  p {
    font:
      500 clamp(14px, 1.23vw, 22px)/1.4 Manrope,
      sans-serif;
  }
  .start {
    margin-top: 2.5vh;
    display: inline-block;
    background: #693859;
    color: #fff;
    font:
      700 clamp(14px, 1.35vw, 23px) Manrope,
      sans-serif;
    padding: 0.7em 1.6em;
    border-radius: 3em;
  }
  .meta {
    justify-content: space-between;
    text-transform: none;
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
    height: min(14vh, 11vw);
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
    border-color: #693859;
    color: #693859;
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
    font-weight: 400;
    font:
      italic 400 3.4vw/1 var(--serif),
      sans-serif;
    text-transform: none;
  }
  @media (max-aspect-ratio: 1/1) {
    .art {
      height: 74%;
      top: 3%;
    }
    article {
      padding: 34vh 0 2vh;
    }
    h1 {
      font-size: min(28vw, 14vh);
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
      font-size: 6.8vw;
    }
    .pre {
      font-size: 11px;
    }
    nav {
      font-size: clamp(9px, 2.7vw, 14px);
      gap: 2vw;
    }
  }
  @media (max-aspect-ratio: 1/1) {
    article p {
      max-width: 32ch;
    }
    nav {
      background: #fffa;
    }
    .pre {
      display: none;
    }
    h1 {
      font-size: min(24vw, 14vh);
      text-shadow: 0 0 15px white;
    }
  }
</style>
