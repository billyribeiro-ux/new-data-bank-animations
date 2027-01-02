<script lang="ts">
  import { onMount } from "svelte";
  let { line, pressure }: { line: string; pressure: number } = $props();
  let canvas: HTMLCanvasElement,
    press = $state.raw<Awaited<ReturnType<typeof import("./ink").press>>>(),
    failed = $state(false);
  $effect(() => {
    if (press && !failed) press.draw(line, pressure);
  });
  onMount(() => {
    let alive = true;
    const lost = () => (failed = true);
    canvas.addEventListener("webglcontextlost", lost);
    const obs = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        obs.disconnect();
        if (!canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, stencil: true }))
          return;
        void import("./ink")
          .then((mod) => (alive ? mod.press(canvas) : undefined))
          .then((p) => {
            if (alive) press = p;
            else p?.destroy();
          })
          .catch(lost);
      },
      { rootMargin: "250px" },
    );
    obs.observe(canvas);
    return () => {
      alive = false;
      obs.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      press?.destroy();
    };
  });
</script>

<div class="leaves">
  {#each ["STATION ORIGINAL", "PASSENGER COPY", "STORE COPY"] as label, i}
    <div class="leaf">
      <small>0{i + 1} &nbsp; {label}</small>
      <b style:opacity={press && !failed ? 0 : 1 - i * (0.42 - pressure * 0.0028)}>{line}</b>
    </div>
  {/each}
  <canvas bind:this={canvas} aria-hidden="true" class={{ off: failed }}></canvas>
</div>

<style>
  .leaves {
    position: relative;
    aspect-ratio: 112/66;
    isolation: isolate;
    transform: rotate(-2deg);
  }
  .leaf {
    height: 33.333%;
    padding: 2% 6%;
    background: #fffaed;
    box-shadow:
      0 3px 3px #26180844,
      2px 8px 12px #140e0b21;
    position: relative;
    color: #191d1b;
  }
  .leaf:before,
  .leaf:after {
    content: "";
    position: absolute;
    top: 0;
    bottom: 0;
    left: 1.2%;
    width: 2%;
    background: radial-gradient(circle, #313121 43%, transparent 49%) center/100% 20%;
  }
  .leaf:after {
    left: auto;
    right: 1.2%;
  }
  .leaf:nth-child(2) {
    background: #ffab99;
    z-index: -1;
  }
  .leaf:nth-child(3) {
    background: #ffdb63;
    z-index: -2;
  }
  small {
    font:
      400 clamp(9px, 1vw, 14px)/1.2 "Space Mono",
      monospace;
    display: block;
    border-bottom: 1px solid #251e1880;
    padding-bottom: 1%;
  }
  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  .off {
    display: none;
  }
  b {
    display: block;
    font: bold min(3vw, 2.4em)/1.3 monospace;
    padding-top: 2%;
    overflow-wrap: anywhere;
  }
  @media (max-width: 760px) {
    b {
      font-size: 4.3vw;
    }
  }
</style>
