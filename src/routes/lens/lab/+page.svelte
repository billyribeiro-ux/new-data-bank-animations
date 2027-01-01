<script lang="ts">
  import { onMount } from "svelte";
  import Brand from "#lib/lens/Brand.svelte";
  import { clamp, pad } from "#lib/lens/score";
  import "lenis/dist/lenis.css";
  import "#lib/lens/style.css";
  const modes = ["pixi", "rapier", "svg", "ogl", "webgpu", "webcodecs"];
  const labels = ["PixiJS", "Rapier", "SVG", "OGL", "WebGPU", "WebCodecs"];
  let id = $state(0),
    host: HTMLDivElement,
    progress = $state(0),
    ready = $state(false),
    fallback = $state(false),
    error = $state(false),
    quiet = $state(false);
  let seek = (n: number) => {
    void n;
  };
  onMount(() => {
    id = Math.max(0, modes.indexOf(new URL(location.href).searchParams.get("mode") ?? "pixi"));
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false;
    let cleanup = () => {};
    async function init() {
      const [{ default: Lenis }, { default: clock }, scene] = await Promise.all([
        import("lenis"),
        import("tempus"),
        id < 3
          ? import("#lib/lens/lab/kinetic").then((m) => m.kinetic(modes[id], host))
          : import("#lib/lens/lab/optical").then((m) => m.optical(modes[id], host)),
      ]);
      if (disposed) {
        scene.dispose();
        return;
      }
      const input = new Lenis({ autoRaf: false, lerp: 0.085, smoothWheel: !mq.matches });
      let last = -1;
      let elapsed = 0,
        previous = 0;
      seek = (n) => input.scrollTo(n * input.limit, { duration: 1.8, immediate: mq.matches });
      function update() {
        last = -1;
        input.options.smoothWheel = !mq.matches;
      }
      mq.addEventListener("change", update);
      window.addEventListener("resize", update);
      clock.play();
      const off = clock.add(
        ({ time }) => {
          if (disposed || document.hidden) return;
          input.raf(time);
          const delta = Math.max(0, Math.min(time - previous, 65));
          previous = time;
          const u = clamp(input.animatedScroll / Math.max(1, input.limit));
          if (u === last && (quiet || mq.matches)) return;
          if (!quiet && !mq.matches) elapsed += delta;
          scene.draw(u, mq.matches ? 0 : elapsed / 1000);
          progress = u;
          last = u;
          fallback = host.dataset.fallback === "true";
          ready = true;
        },
        { label: "Lens lab" },
      );
      cleanup = () => {
        mq.removeEventListener("change", update);
        window.removeEventListener("resize", update);
        off?.();
        if (!clock.inspect().length) clock.pause();
        input.destroy();
        scene.dispose();
      };
    }
    init().catch((e) => {
      console.error(e);
      error = true;
    });
    return () => {
      disposed = true;
      cleanup();
    };
  });
</script>

<svelte:head>
  <title>Lens Lab — {labels[id]}</title>
</svelte:head>
<div class="lens ln-lab" data-mode={modes[id]} data-ready={ready} data-position={progress}>
  <div class="ln-room">
    <div class="ln-lab-art" bind:this={host}></div>
    <header>
      <Brand /><span class="ln-tag ln-desktop">Lenis　×　Tempus</span><button
        class="ln-text"
        onclick={() => (quiet = !quiet)}
      >
        {quiet ? "Resume" : "Pause"}
      </button>
    </header>
    <div class="ln-info">
      <small>Study {pad(id + 1)}　/　06</small>
      <h1>{labels[id]}</h1>
      <span>
        {error
          ? "This renderer is unavailable"
          : fallback
            ? "Canvas fallback"
            : ready
              ? "Scroll to explore"
              : "Preparing artwork…"}
      </span>
    </div>
    <div class="ln-gauge">
      <button aria-label="Start" onclick={() => seek(0)}>↑</button><span>
        {Math.round(progress * 100)}%
      </span><button aria-label="End" onclick={() => seek(1)}>↓</button>
    </div>
    <nav>
      {#each modes as mode, i}
        <a
          href={"/lens/lab/?mode=" + mode}
          data-sveltekit-reload
          aria-current={i === id ? "page" : undefined}
        >
          {labels[i]}
        </a>
      {/each}
    </nav>
    <i style:transform={"scaleX(" + progress + ")"}></i>
  </div>
</div>

<style>
  .ln-lab {
    height: 600svh;
    --ink: #fff6e4;
    --matte: #101117;
    --spot: #ff743e;
  }
  .ln-room {
    position: sticky;
    top: 0;
    height: 100dvh;
    overflow: hidden;
    isolation: isolate;
  }
  .ln-lab-art {
    position: absolute;
    inset: 0;
    z-index: -3;
  }
  .ln-lab-art :global(canvas),
  .ln-lab-art :global(svg) {
    display: block;
    width: 100%;
    height: 100%;
  }
  .ln-room:before {
    content: "";
    background: linear-gradient(#11121ab5, transparent 20% 65%, #11121aed);
    position: absolute;
    inset: 0;
    z-index: -1;
    pointer-events: none;
  }
  .ln-info,
  .ln-gauge,
  nav {
    position: absolute;
    bottom: 16vh;
    left: var(--pad);
  }
  .ln-info h1 {
    font: 400 clamp(52px, 7vw, 112px)/1.1 "Instrument Serif";
    letter-spacing: -0.05em;
  }
  .ln-info {
    text-shadow: 0 3px 18px #101117;
  }
  .ln-gauge {
    left: auto;
    right: var(--pad);
    display: grid;
    text-align: center;
    font: 400 14px "Space Mono";
  }
  .ln-gauge button {
    font-size: 22px;
  }
  .ln-lab nav {
    bottom: 3vh;
    right: var(--pad);
    display: flex;
    justify-content: space-between;
    gap: 5px;
    flex-wrap: wrap;
  }
  .ln-lab nav a {
    font: 700 clamp(14px, 1.75vw, 26px) "Space Grotesk";
    padding-inline: 6px;
  }
  .ln-lab [aria-current] {
    color: var(--spot);
  }
  .ln-room i {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 5px;
    background: var(--spot);
    transform-origin: left;
  }
  @media (max-width: 620px) {
    .ln-info,
    .ln-gauge {
      bottom: 22dvh;
    }
    .ln-lab nav a {
      width: 30%;
    }
  }
</style>
