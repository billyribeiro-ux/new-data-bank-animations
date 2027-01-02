<script lang="ts">
  import { goto } from "$app/navigation";
  import { onMount, tick } from "svelte";
  import { chapters, destinations, pad, receipt, stage, stops } from "./route";
  import "@fontsource/bodoni-moda/latin-500.css";
  let route = $state(0),
    active = $state(0),
    solo = $state(0),
    reading = $state(false),
    ready = $state(false),
    missing = $state(false);
  let deck: HTMLDivElement,
    rail: HTMLDivElement,
    canvas: HTMLCanvasElement,
    index: HTMLDialogElement;
  let pages = $derived(chapters(route)),
    page = $derived(pages[active]),
    d = $derived(destinations[route]);
  let paint = () => {};
  function choose(i: number) {
    if (i === route) return;
    route = i;
    try {
      sessionStorage.setItem("night-mail-route", String(i));
    } catch {
      /* session storage may be unavailable */
    }
    paint();
  }
  function go(i: number) {
    if (index.open) index.close();
    if (solo) {
      location.assign("./#s" + (i + 1));
      return;
    }
    const hash = "#s" + (i + 1);
    if (location.hash !== hash) void goto(hash, { shallow: true });
    document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "instant" });
    active = i;
    paint();
  }
  function arrows(event: KeyboardEvent) {
    if (
      index.open ||
      solo ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      event.shiftKey ||
      event.defaultPrevented
    )
      return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      go(Math.max(0, Math.min(19, active + (event.key === "ArrowLeft" ? -1 : 1))));
    }
  }
  onMount(() => {
    let disposed = false,
      raf = 0,
      starts: number[] = [],
      current = 0;
    let world: ReturnType<typeof import("./depot").createDepot> | undefined;
    const pref = matchMedia("(prefers-reduced-motion: reduce)");
    const q = Number(new URL(location.href).searchParams.get("solo"));
    if (Number.isInteger(q) && q > 0 && q <= 20) solo = q;
    const target = () =>
      Math.max(0, Math.min(19, (solo || Number(location.hash.match(/^#s(\d+)$/)?.[1]) || 1) - 1));
    active = target();
    try {
      if (sessionStorage.getItem("night-mail-route") === "1") route = 1;
    } catch {
      /* use the printed default */
    }
    function measure() {
      starts = Array.from(
        rail.querySelectorAll("section"),
        (s) => s.getBoundingClientRect().top + scrollY,
      );
      paint();
    }
    const resizer = new ResizeObserver(measure);
    function render() {
      raf = 0;
      if (!starts.length || disposed) return;
      let i = 0;
      const y = scrollY + (reading ? innerHeight * 0.3 : 0);
      while (i < starts.length - 1 && y + 0.75 >= starts[i + 1]) i++;
      const amount =
        i >= starts.length - 1
          ? 0
          : Math.min(1, Math.max(0, (y - starts[i]) / (starts[i + 1] - starts[i])));
      current = solo ? solo - 1 : i + amount;
      const next = reading && !solo ? i : Math.round(current);
      if (next !== active) {
        active = next;
        if (!solo && ready) void goto("#s" + (active + 1), { shallow: true, replace: true });
      }
      if (world && !reading) {
        try {
          world.draw(current, route);
        } catch {
          void fallback();
        }
      }
    }
    paint = () => {
      if (!raf && !disposed) raf = requestAnimationFrame(render);
    };
    async function align() {
      const i = target();
      await tick();
      if (disposed) return;
      measure();
      if (!solo && location.hash)
        document.getElementById("s" + (i + 1))?.scrollIntoView({ behavior: "instant" });
      paint();
    }
    async function fallback() {
      missing = true;
      reading = true;
      world?.dispose();
      world = undefined;
      await align();
    }
    async function init() {
      reading = pref.matches || missing;
      ready = false;
      await align();
      if (disposed) return;
      if (!reading && !world) {
        try {
          const { createDepot } = await import("./depot");
          await Promise.allSettled([
            document.fonts.ready,
            document.fonts.load("900 40px 'Barlow Condensed'"),
          ]);
          if (disposed || reading) return;
          world ??= createDepot(canvas);
        } catch {
          await fallback();
        }
      }
      if (disposed) return;
      measure();
      render();
      ready = true;
    }
    function lost(e: Event) {
      e.preventDefault();
      void fallback();
    }
    canvas.addEventListener("webglcontextlost", lost);
    addEventListener("scroll", paint, { passive: true });
    addEventListener("hashchange", align);
    pref.addEventListener("change", init);
    resizer.observe(rail);
    resizer.observe(deck);
    void init();
    return () => {
      disposed = true;
      removeEventListener("scroll", paint);
      removeEventListener("hashchange", align);
      pref.removeEventListener("change", init);
      canvas.removeEventListener("webglcontextlost", lost);
      resizer.disconnect();
      cancelAnimationFrame(raf);
      world?.dispose();
    };
  });
</script>

<svelte:window onkeydown={arrows} />
{#snippet actions(i: number)}
  {#if i === 5}
    <div class="choice" role="group" aria-label="Forwarding address">
      {#each destinations as dest, j}
        <button aria-pressed={j === route} onclick={() => choose(j)}>
          {j === route ? "✓" : "○"} {dest.name}
        </button>
      {/each}
    </div>
  {:else if i === 19}
    <a class="ticket" href={receipt(route)} download={"night-mail-" + d.bay + ".svg"}>
      Save dispatch slip ↓
    </a>
  {/if}
{/snippet}
{#snippet wordmark()}
  <a class="logo" href="/atlas50/" aria-label="Night Mail · Return to the Atlas review desk">
    <svg
      viewBox="0 0 72 36"
      width="52"
      fill="none"
      stroke="currentColor"
      stroke-width="2.6"
      aria-hidden="true"
    >
      <path d="M1 6H36M7 13H30M13 20H27M20 27H30" />
      <circle cx="49" cy="18" r="16" />
      <path d="M39 12H59V24H39Z M39 12L49 20 59 12" />
    </svg>Night Mail
  </a>
{/snippet}
<div
  class={["postal", { reading }]}
  data-sveltekit-reload
  data-ready={ready ? "yes" : undefined}
  data-stop={active + 1}
>
  <header>
    {@render wordmark()}
    <div class="dispatch">THE RETURN SERVICE <span>✳</span> Nº 015</div>
    <button class="index" onclick={() => index.showModal()}>
      Index <span>{pad(active + 1)} / 20</span>
      <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true">
        <path d="M0 2H18M0 10H18" stroke="currentColor" stroke-width="1.5" />
      </svg>
    </button>
  </header>
  <main>
    <div class={["deck", { opening: active === 0 }]} bind:this={deck}>
      <canvas aria-hidden="true" bind:this={canvas}></canvas>
      {#if !reading}
        <div class="print" aria-hidden="true"></div>
        <div class="copy">
          <div class="folio">
            <i></i>
            {active === 0 ? "A postal mystery" : stops[stage(active)] + "   /   " + pad(active + 1)}
          </div>
          {#if active === 0}
            <h1>Return<br /><em>Address</em></h1>
          {:else}
            <h2>{page.title}</h2>
          {/if}
          <p>{page.body}</p>
          {@render actions(active)}
        </div>
        <nav aria-label="Journey">
          {#if solo}
            <a href={"./#s" + solo}>Open in story ↗</a>
          {:else}
            <button
              class="prev"
              onclick={() => go(active - 1)}
              disabled={!active}
              aria-label="Previous stop"
            >
              ←
            </button>
            <div class="stations">
              {#each [0, 4, 9, 13, 16] as n, k}
                <button
                  aria-current={stage(active) === k ? "step" : undefined}
                  aria-label={stops[k]}
                  onclick={() => go(n)}
                >
                  <b></b><span>{stops[k]}</span>
                </button>
              {/each}
            </div>
            <button
              class="next"
              onclick={() => go(active === 19 ? 0 : active + 1)}
              aria-label={active === 19 ? "Replay" : "Next stop"}
            >
              <span>{active === 19 ? "Replay" : active === 0 ? "Scroll to trace" : "Next"}</span>
              {active === 19 ? "↺" : "↓"}
            </button>
          {/if}
        </nav>
      {/if}
    </div>
    <div class="rail" bind:this={rail}>
      {#each pages as scene, i}
        {#if !solo || solo === i + 1}
          <section id={"s" + (i + 1)} aria-label={scene.title} style:--travel={scene.span + "svh"}>
            {#if reading}
              <div class="folio"><i></i>{pad(i + 1)} · {stops[stage(i)]}</div>
              {#if i === 0}
                <h1>Return <em>Address</em></h1>
              {:else}
                <h2>{scene.title}</h2>
              {/if}
              <p>{scene.body}</p>
              {@render actions(i)}
              {#if i === 0 || solo}
                <div class="airmail">
                  <small>{d.service} · {d.code}</small><em>Mara Vale</em>{d.street} / {d.name}
                </div>
              {/if}
            {:else}
              <span>{scene.title}. {scene.body}</span>
            {/if}
          </section>
        {/if}
      {/each}
    </div>
  </main>
  <footer>
    <div>
      <small>Night Mail · 015</small>
      <h2>The return service</h2>
    </div>
    <div class="exit">
      {#if solo}
        <a href={"./#s" + solo}>Open in story ↗</a>
      {:else}
        <button onclick={() => go(5)}>Change address</button><button onclick={() => go(0)}>
          Replay ↑
        </button>
      {/if}
      <a href="/atlas50/">Review desk ↗</a>
    </div>
  </footer>
  <dialog aria-label="Postal route index" bind:this={index}>
    <div class="head">Journey index<button onclick={() => index.close()}>Close ×</button></div>
    {#each pages as scene, i}
      <div class="row">
        <a
          href={"./#s" + (i + 1)}
          aria-current={active === i ? "step" : undefined}
          onclick={(e) => {
            if (!solo && !e.metaKey && !e.ctrlKey) {
              e.preventDefault();
              go(i);
            }
          }}
        >
          {pad(i + 1)}　{scene.title}
        </a>
        <a href={"?solo=" + (i + 1)} aria-label={"Solo preview of " + scene.title}>Solo ↗</a>
      </div>
    {/each}
  </dialog>
</div>

<style>
  @import "./print.css";
</style>
