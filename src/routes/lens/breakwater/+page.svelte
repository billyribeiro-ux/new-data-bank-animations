<script lang="ts">
  import { onMount } from "svelte";
  import Lenis from "lenis";
  import "lenis/dist/lenis.css";
  import "@fontsource/instrument-serif/latin-400.css";
  import "@fontsource/instrument-serif/latin-400-italic.css";
  import "@fontsource/space-mono/latin-400.css";
  import "@fontsource-variable/roboto-flex/standard.css";
  import { press, surface, inks } from "#lib/lens/print/press";
  import "#lib/lens/print/print.css";
  let hero: HTMLCanvasElement, stage: HTMLElement, output: HTMLCanvasElement;
  let stopped = $state(false),
    reduced = $state(false),
    ready = $state(false),
    ink = $state(0),
    tide = $state(36),
    layer = $state(2);
  let move = (id: string) => {
    void id;
  };
  let splash = () => {};
  let proof: ReturnType<typeof press> | undefined = $state();
  const plates = [
    [
      "The sun",
      "A circle cut from pear wood. Short, shallow cuts let the grain show through the first wash of orange.",
    ],
    [
      "The swell",
      "A second block lays down the green sea. Watch the paper show through the gaps between the waves.",
    ],
    [
      "The keeper",
      "A final impression in midnight ink brings the light station into focus. The smallest cut is a single window.",
    ],
  ];
  function plate(node: HTMLCanvasElement, index: number) {
    press(node)(inks[index], index * 1.4, index * 0.43);
  }
  function save() {
    const a = document.createElement("a");
    a.href = output.toDataURL("image/png");
    a.download = "Breakwater-" + inks[ink].name + "-" + tide + "-" + (layer + 1) + ".png";
    a.click();
  }
  $effect(() => {
    proof?.(inks[ink], tide / 12, tide / 100, undefined, layer);
  });
  onMount(() => {
    proof = press(output);
    const paint = press(hero),
      surf = surface(),
      mq = matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | undefined,
      frame = 0,
      last = 0,
      acc = 0,
      t = 0,
      previous = "",
      progress = 0;
    const ac = new AbortController(),
      opt = { signal: ac.signal };
    function preference() {
      reduced = mq.matches;
      lenis?.destroy();
      lenis = reduced
        ? undefined
        : new Lenis({ lerp: 0.071, smoothWheel: true, wheelMultiplier: 0.93 });
      previous = "";
    }
    preference();
    mq.addEventListener("change", preference, opt);
    move = (id) => {
      const target = document.getElementById(id);
      if (!target) return;
      if (lenis && !stopped)
        lenis.scrollTo(target, { duration: 1.6, easing: (x) => x * x * (3 - 2 * x) });
      else target.scrollIntoView();
      target.focus({ preventScroll: true });
    };
    splash = () => {
      if (!reduced && !stopped) surf.drop(0.4);
    };
    hero.addEventListener(
      "pointermove",
      (e) => {
        if (!stopped && !reduced && e.clientY > innerHeight * 0.7)
          surf.drop(e.clientX / innerWidth);
      },
      opt,
    );
    const measure = () => {
      const dpr = Math.min(1.65, devicePixelRatio);
      hero.width = Math.max(1, Math.round(hero.clientWidth * dpr));
      hero.height = Math.max(1, Math.round(hero.clientHeight * dpr));
      previous = "";
    };
    const observer = new ResizeObserver(measure);
    observer.observe(hero);
    measure();
    function tick(now: number) {
      frame = requestAnimationFrame(tick);
      lenis?.raf(now);
      const dt = Math.min(0.05, (now - last) * 0.001);
      last = now;
      const box = stage.getBoundingClientRect();
      if (box.bottom <= 0 || box.top > innerHeight) return;
      if (!stopped && !reduced) {
        progress = Math.max(0, Math.min(1, -box.top / Math.max(1, box.height - innerHeight)));
        acc += dt;
        while (acc >= 1 / 60) {
          surf.tick();
          acc -= 1 / 60;
        }
        t += dt;
      } else if (reduced) progress = 0;
      const key = [progress, Math.floor(t * 30), reduced].join("/");
      if (previous === key) return;
      previous = key;
      stage.style.setProperty("--fall", String(progress));
      paint(inks[0], reduced ? 0 : t, progress, reduced ? undefined : surf.y);
    }
    tick(performance.now());
    ready = true;
    return () => {
      ac.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
      lenis?.destroy();
    };
  });
</script>

<svelte:head>
  <title>Breakwater — A print in three tides</title>
  <meta
    name="description"
    content="Follow a lighthouse from first cut to final impression, mix the inks and take home a digital woodcut."
  />
</svelte:head>
<div class="wood" data-ready={ready} class:still={reduced || stopped}>
  <header>
    <button onclick={() => move("shore")} aria-label="Back to the shore" class="seal">
      <svg viewBox="0 0 56 38" aria-hidden="true">
        <circle fill="currentColor" cx="28" cy="13" r="12" />
        <path
          fill="none"
          stroke="currentColor"
          stroke-width="3"
          d="M1 25 q6 -6 13 0 t14 0 t14 0 t13 0 M1 33 q6 -6 13 0 t14 0 t14 0 t13 0"
        />
      </svg>North Cut
    </button>
    <nav aria-label="Print studio">
      <button onclick={() => move("prints")}>Editions</button><button
        onclick={() => move("workshop")}
      >
        Print room ↘
      </button>
    </nav>
    <button
      class="pause"
      aria-label={stopped ? "Resume animation" : "Pause animation"}
      aria-pressed={stopped}
      disabled={reduced}
      onclick={() => (stopped = !stopped)}
    >
      {reduced ? "Still" : stopped ? "▶ Play" : "Ⅱ Pause"}
    </button>
  </header>
  <main>
    <section class="shore" id="shore" tabindex="-1" bind:this={stage}>
      <div class="window">
        <canvas
          bind:this={hero}
          role="img"
          aria-label="An animated woodcut of gulls, a striped lighthouse and breaking waves against a vermilion sun."
        ></canvas>
        <div class="mast">
          <small>FIELD PRINT　/　Nº 01</small>
          <h1>Break<span>water</span></h1>
        </div>
        <div class="log">
          <small>THE LIGHT STATION　/　DUSK</small>
          <h2>Last <i>light.</i></h2>
          <p>
            At the turn of the tide the cliffs go black. A single pane holds the sun a little
            longer.
          </p>
        </div>
        <div class="foot">
          <button onclick={() => move("prints")}>↓　Explore the prints</button><button
            onclick={() => splash()}
            disabled={reduced || stopped}
          >
            Stir the water 〰
          </button>
        </div>
      </div>
    </section>
    <section class="editions" id="prints" tabindex="-1">
      <small>01　 /　 THE EDITIONS</small>
      <h2>One headland.<br /><i>Three tides.</i></h2>
      <div class="sheets">
        {#each inks as tint, i}
          <button
            onclick={() => {
              ink = i;
              tide = i * 43;
              layer = 2;
              move("workshop");
            }}
            aria-label={"Use " + tint.name + " in the print room"}
          >
            <canvas width="720" height="960" use:plate={i} aria-hidden="true"></canvas>
            <b>{tint.name}<span>↗</span></b><small>
              0{i + 1} / {["Morning", "Twilight", "Low sun"][i]}
            </small>
          </button>
        {/each}
      </div>
    </section>
    <section id="carve" class="process">
      <small>02　 /　 THE CUT</small>
      <h2>From <i>block</i> to <i>paper.</i></h2>
      <div class="blocks">
        {#each plates as [title, text], i}
          <button
            onclick={() => {
              layer = i;
              move("workshop");
            }}
          >
            <svg viewBox="0 0 300 150" aria-hidden="true">
              {#if i === 0}
                <circle cx="150" cy="75" r="70" fill="var(--red)" />
                {#each Array(15) as _, j}
                  <path
                    d={"M" + (80 + j * 5) + " " + (24 + j * 7) + "h" + (12 + ((j * 23) % 39))}
                    stroke="var(--paper)"
                    stroke-width="2"
                  />
                {/each}
              {:else if i === 1}
                {#each Array(9) as _, j}
                  <path
                    d={"M5 " + (50 + j * 10) + "q50 -55 95 -12 t97 -9 t98 4"}
                    stroke="#157978"
                    fill="none"
                    stroke-width={2 + j * 0.56}
                  />
                {/each}
              {:else}
                <path
                  d="M111 145l19 -95h40l19 95ZM116 47v-7h68v7ZM130 38V20h40v18ZM120 17L150 0l30 17Z"
                  fill="currentColor"
                />
                <path d="M124 70h52M119 110h62" stroke="var(--red)" stroke-width="14" />
                <circle cx="150" cy="29" r="8" fill="var(--paper)" />
              {/if}
            </svg>
            <b>{title}<span>↘</span></b>
            <p>{text}</p>
          </button>
        {/each}
      </div>
    </section>
    <section class="shop" id="workshop" tabindex="-1">
      <div>
        <small>03　 /　 MAKE AN IMPRESSION</small>
        <h2>Print <i>room.</i></h2>
        <fieldset>
          <legend>Ink set　/　{inks[ink].name}</legend>
          {#each inks as tint, i}
            <button
              aria-label={tint.name}
              aria-pressed={ink === i}
              onclick={() => (ink = i)}
              style:--a={tint.sun}
              style:--b={tint.sea}
              class="well"
            ></button>
          {/each}
        </fieldset>
        <label>
          Sunset　/　{tide}%<input
            aria-label="Sunset"
            type="range"
            min="0"
            max="100"
            bind:value={tide}
          />
        </label>
        <fieldset>
          <legend>Blocks printed</legend>
          {#each plates as [title], i}
            <button class="block" aria-pressed={layer === i} onclick={() => (layer = i)}>
              {i + 1}　{title}
            </button>
          {/each}
        </fieldset>
        <button class="pull" onclick={save}>
          Download print ↓ <small>PNG　/　1800 × 1350</small>
        </button>
      </div>
      <canvas
        width="1800"
        height="1350"
        role="img"
        aria-label={inks[ink].name + " woodcut with " + (layer + 1) + " blocks printed"}
        bind:this={output}
      ></canvas>
    </section>
  </main>
  <footer>
    <a href="/lens/" data-sveltekit-reload>← Lens library</a><span>North Cut　© 2027</span><button
      onclick={() => move("shore")}
    >
      Back to sea ↑
    </button>
  </footer>
</div>
