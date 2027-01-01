<script lang="ts">
  import { onMount } from "svelte";
  import Lenis from "lenis";
  import { solar } from "#lib/atlas/solar";
  import "@fontsource/instrument-serif/latin-400.css";
  import "@fontsource/instrument-serif/latin-400-italic.css";
  import "@fontsource/manrope/latin-500.css";
  import "@fontsource/manrope/latin-700.css";
  import "#lib/atlas/solar.css";
  const chapters = [
    {
      name: "The instrument",
      title: "Atlas",
      tag: "A mechanical almanac",
      body: "",
      value: "",
      unit: "",
    },
    {
      name: "The Sun",
      title: "The furnace",
      tag: "Sol · G-type star",
      body: "In the core, hydrogen becomes helium. The energy of that exchange takes thousands of years to escape the star, then just eight minutes to reach Earth.",
      value: "08ʹ 20ʺ",
      unit: "Light travel time to Earth",
    },
    {
      name: "Mercury",
      title: "Quick silver",
      tag: "Mercury · Planet I",
      body: "The closest planet races around the Sun twice between one noon and the next. A single solar day here spans two Mercurian years.",
      value: "88",
      unit: "Earth days per orbit",
    },
    {
      name: "Earth",
      title: "The blue hour",
      tag: "Earth · Planet III",
      body: "Our tilted axis tips one hemisphere toward the Sun while the other leans away. Turn the dial and watch the changing angle of light.",
      value: "23.4°",
      unit: "Axial tilt",
    },
    {
      name: "Saturn",
      title: "A disc of ice",
      tag: "Saturn · Planet VI",
      body: "From here the rings look solid. Up close, each bright thread resolves into fragments of ice, each following an orbit of its own.",
      value: "29.4",
      unit: "Earth years per orbit",
    },
    {
      name: "Colophon",
      title: "Around again",
      tag: "The end of one revolution",
      body: "A hand-built digital orrery in four studies. Distances, sizes and speeds are compressed for the instrument.",
      value: "",
      unit: "",
    },
  ];
  let page: HTMLElement, canvas: HTMLCanvasElement, menu: HTMLDialogElement;
  let index = $state(0),
    paused = $state(false),
    quiet = $state(false),
    ready = $state(false),
    fallback = $state(false),
    speed = $state(1);
  let chapter = $derived(chapters[index]);
  let turn = (_n: number) => {},
    go = (_n: number) => {};
  function select(i: number) {
    menu.close();
    go(i);
  }
  onMount(() => {
    const art = solar(canvas);
    fallback = !art;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const ctrl = new AbortController(),
      options = { signal: ctrl.signal };
    let lenis: Lenis | undefined;
    let pos = 0,
      desired = 0,
      angle = 0,
      x = 0,
      y = 0,
      tx = 0,
      ty = 0,
      velocity = 0,
      frame = 0,
      previous = 0,
      time = 0;
    let jump: { from: number; to: number; start: number; fraction: number } | undefined;
    let clock = 0,
      held = false;
    let settle = 0,
      anchor = 0;
    let dragging = false,
      dragX = 0,
      lastDraw = "",
      goal = -1;
    function preferences() {
      clearTimeout(settle);
      jump = undefined;
      goal = -1;
      quiet = motion.matches;
      paused = false;
      held = false;
      lenis?.destroy();
      lenis = quiet
        ? undefined
        : new Lenis({ lerp: 0.085, smoothWheel: true, smoothKeyboard: false });
      page.dataset.engine = quiet ? "native" : "lenis";
      lastDraw = "";
    }
    preferences();
    motion.addEventListener("change", preferences, options);
    const step = () => Math.max(1, (page.offsetHeight - innerHeight) / (chapters.length - 1));
    const initial = Number(new URL(location.href).searchParams.get("chapter"));
    if (Number.isInteger(initial) && initial >= 1 && initial <= chapters.length) {
      const offset = (initial - 1) * step();
      if (lenis) lenis.scrollTo(offset, { immediate: true });
      else scrollTo(0, offset);
    }
    go = (n) => {
      clearTimeout(settle);
      goal = Math.max(0, Math.min(5, n));
      const to = goal * step();
      jump =
        lenis && !paused && Math.abs(goal - index) > 1
          ? { from: index, to: goal, start: pos, fraction: 0 }
          : undefined;
      if (!lenis || paused) {
        if (lenis) lenis.scrollTo(to, { immediate: true, force: true });
        else window.scrollTo(0, to);
        goal = -1;
      } else
        lenis.scrollTo(to, {
          force: true,
          duration: 0.78 + 0.17 * Math.abs(goal - pos),
          easing: (t) => t * t * (3 - 2 * t),
          onComplete: () => {
            jump = undefined;
            goal = -1;
          },
        });
    };
    turn = (n) => {
      desired += n * 0.35;
      if (paused) angle = desired;
      velocity = 0;
    };
    function settleAfterInput(event: Event) {
      if (paused || menu.open) return;
      jump = undefined;
      if (event.target === canvas && event.type === "touchend" && dragging) return;
      goal = -1;
      clearTimeout(settle);
      if (!lenis || paused || menu.open) return;
      settle = window.setTimeout(() => {
        if (!lenis || menu.open || paused) return;
        const target = lenis.targetScroll / step(),
          delta = target - anchor;
        go(
          Math.abs(delta) > 0.085 && Math.abs(delta) < 0.5
            ? anchor + Math.sign(delta)
            : Math.round(target),
        );
      }, 240);
    }
    window.addEventListener("wheel", settleAfterInput, options);
    window.addEventListener("touchend", settleAfterInput, options);
    window.addEventListener(
      "touchstart",
      () => {
        goal = -1;
        clearTimeout(settle);
      },
      options,
    );
    window.addEventListener(
      "keydown",
      (e) => {
        if (e.altKey || e.metaKey || e.ctrlKey || menu.open) return;
        const current = goal === -1 ? index : goal;
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") turn(e.key === "ArrowRight" ? 1 : -1);
        else if (e.key === "ArrowUp" || e.key === "PageUp") go(current - 1);
        else if (e.key === "ArrowDown" || e.key === "PageDown") go(current + 1);
        else if (e.key === "Home") go(0);
        else if (e.key === "End") go(5);
        else if (!quiet && e.key === " " && !(e.target instanceof HTMLButtonElement))
          paused = !paused;
        else return;
        e.preventDefault();
      },
      options,
    );
    canvas.addEventListener(
      "pointerdown",
      (e) => {
        canvas.setPointerCapture(e.pointerId);
        dragging = true;
        dragX = e.clientX;
        velocity = 0;
      },
      options,
    );
    canvas.addEventListener(
      "lostpointercapture",
      () => {
        dragging = false;
      },
      options,
    );
    canvas.addEventListener(
      "pointermove",
      (e) => {
        if (dragging) {
          const diff = ((e.clientX - dragX) * 5) / innerWidth;
          desired += diff;
          if (paused) angle = desired;
          velocity = Math.max(-3, Math.min(3, diff * 40));
          dragX = e.clientX;
        }
        tx = e.clientX / innerWidth - 0.5;
        ty = e.clientY / innerHeight - 0.5;
      },
      options,
    );
    function render(now: number) {
      const dt = Math.min(0.05, (now - previous) * 0.001);
      previous = now;
      const freeze = paused || menu.open;
      if (freeze !== held) {
        held = freeze;
        if (held) {
          clearTimeout(settle);
          lenis?.lock();
        } else {
          lenis?.unlock();
          if (goal === -1 && Math.abs(index - pos) > 0.001) go(index);
        }
      }
      if (!freeze) {
        clock += dt * 1000;
        lenis?.raf(clock);
      }
      pos = Math.min(5, Math.max(0, scrollY / step()));
      // A chapter selection flies straight between the two bodies.
      if (jump)
        jump.fraction = Math.max(0, Math.min(1, (pos - jump.start) / (jump.to - jump.start)));
      index = jump ? (jump.fraction < 0.5 ? jump.from : jump.to) : Math.round(pos);
      if (Math.abs(index - pos) < 0.01) anchor = index;
      const still = quiet || paused || menu.open;
      if (!still) {
        time += dt * speed;
        if (!dragging) {
          desired += velocity * dt;
          velocity *= Math.exp(-dt * 5.5);
        }
        const smooth = 1 - Math.exp(-dt * 8);
        angle += (desired - angle) * (dragging ? 0.7 : smooth);
        x += (tx - x) * smooth;
        y += (ty - y) * smooth;
      } else if (quiet) {
        angle = desired;
        velocity = 0;
        x = y = 0;
      }
      const position = quiet ? index : pos;
      const key = [position, time, angle, innerWidth, innerHeight, quiet].join();
      if (key !== lastDraw) {
        art?.draw({ position, time, angle, x, y, quiet, jump });
        if (!art) page.style.setProperty("--rotation", angle + time * 0.06 + "rad");
        lastDraw = key;
        ready = true;
      }
      const diff = jump ? (jump.fraction < 0.5 ? -jump.fraction : 1 - jump.fraction) : index - pos;
      const reveal = quiet ? 1 : Math.max(0, Math.min(1, (0.5 - Math.abs(diff)) * 4));
      page.style.setProperty("--reveal", String(reveal));
      page.style.setProperty("--drift", quiet ? "0px" : diff * 74 + "px");
      page.style.setProperty("--progress", String(pos / 5));
      frame = requestAnimationFrame(render);
    }
    frame = requestAnimationFrame(render);
    return () => {
      ctrl.abort();
      clearTimeout(settle);
      cancelAnimationFrame(frame);
      lenis?.destroy();
      art?.destroy();
    };
  });
</script>

<svelte:head>
  <title>Atlas of the Sun — Solaria</title>
  <meta
    name="description"
    content="Turn a moving brass model of the solar system and follow four studies in light, from the Sun to Saturn."
  />
</svelte:head>
{#snippet sunmark()}
  <svg aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6">
    <circle cx="24" cy="24" r="8" />
    {#each Array(24) as _, i}
      <path transform={"rotate(" + i * 15 + " 24 24)"} d={i % 2 ? "M24 13V6" : "M24 13V1"} />
    {/each}
  </svg>
{/snippet}
{#snippet arrow(direction: number)}
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.5"
    style:transform={"rotate(" + direction + "deg)"}
  >
    <path d="M3 12H21M13 4L21 12L13 20" />
  </svg>
{/snippet}

<main
  class="solaria"
  bind:this={page}
  data-ready={ready}
  data-chapter={index + 1}
  data-paused={paused}
  data-reduced={quiet}
  data-renderer={fallback ? "poster" : "webgl"}
>
  <div class={["observatory", { reverse: index === 1 || index === 3, ending: index === 5 }]}>
    {#if fallback || !ready}
      <div class="solar-poster" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    {/if}
    <canvas
      bind:this={canvas}
      aria-label="A brass orrery with a glowing Sun, Mercury, Earth and Saturn. Drag or use the left and right arrow keys to rotate."
    ></canvas>
    <div class="scrim"></div>
    <header>
      <button class="brand" onclick={() => go(0)} aria-label="Solaria, back to the beginning">
        {@render sunmark()} Solaria
      </button>
      <div class="actions">
        {#if !quiet}
          <button
            class="circle"
            aria-label={paused ? "Resume motion" : "Pause motion"}
            title={paused ? "Resume motion" : "Pause motion"}
            onclick={() => (paused = !paused)}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
              <path d={paused ? "M7 4L20 12L7 20Z" : "M6 5H10V19H6ZM14 5H18V19H14Z"} />
            </svg>
          </button>
        {/if}
        <button class="chapters" aria-haspopup="dialog" onclick={() => menu.showModal()}>
          Chapters <span></span>
        </button>
      </div>
    </header>
    <section aria-live="polite" class={{ cover: index === 0 }}>
      <div class="eyebrow">{chapter.tag}</div>
      {#if index === 0}
        <h1>Atlas<br /><em>of the</em> Sun</h1>
        <button class="explore" onclick={() => go(1)}>
          <span class="circle">{@render arrow(90)}</span> Explore the orrery
        </button>
      {:else if index === 5}
        <h2>Around <em>again</em></h2>
        <p>{chapter.body}</p>
        <footer>
          <button class="explore" onclick={() => go(0)}>
            <span class="circle">{@render arrow(-90)}</span> Start again
          </button>
          <a href="/lens/">Lens gallery ↗</a>
        </footer>
      {:else}
        <h2>
          {chapter.title.slice(0, chapter.title.lastIndexOf(" "))}
          <em>{chapter.title.split(" ").at(-1)}</em>
        </h2>
        <p>{chapter.body}</p>
        <div class="stat"><strong>{chapter.value}</strong> <span>{chapter.unit}</span></div>
      {/if}
    </section>
    <aside aria-label="Instrument controls">
      <button class="circle" onclick={() => turn(-1)} aria-label="Rotate left">
        {@render arrow(180)}
      </button>
      <span>Drag to rotate</span>
      <button class="circle" onclick={() => turn(1)} aria-label="Rotate right">
        {@render arrow(0)}
      </button>
    </aside>
    <div class="transport">
      <nav aria-label="Chapter navigation">
        <span>0{index + 1}</span>
        <div class="track">
          {#each chapters as item, i}
            <button
              onclick={() => go(i)}
              aria-current={index === i ? "step" : undefined}
              title={item.name}
              aria-label={item.name}
            ></button>
          {/each}
        </div>
        <span>06</span>
      </nav>
      {#if !quiet}
        <button
          class="rate"
          aria-label={"Orbital speed " + speed + " times. Change speed"}
          onclick={() => (speed = speed === 1 ? 3 : speed === 3 ? 0.5 : 1)}
        >
          Orbit <b>{speed}×</b>
        </button>
      {/if}
      <button class="next" onclick={() => go(index === 5 ? 0 : index + 1)}>
        {index === 5 ? "Prologue" : chapters[index + 1].name}
        {@render arrow(index === 5 ? -90 : 90)}
      </button>
    </div>
  </div>
  <dialog bind:this={menu} aria-label="Chapters">
    <div class="actions"><button onclick={() => menu.close()}>Close ×</button></div>
    <nav aria-label="Jump to chapter">
      {#each chapters as item, i}
        <button onclick={() => select(i)} aria-current={index === i ? "step" : undefined}>
          <span>0{i + 1}</span>{item.name} {@render arrow(-45)}
        </button>
      {/each}
    </nav>
  </dialog>
</main>
