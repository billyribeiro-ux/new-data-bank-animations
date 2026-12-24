<script lang="ts">
  import { onMount } from "svelte";
  import { createLight } from "./orbit";
  import Panel from "#lib/Panel.svelte";
  let { go, progress }: { go: (n: number) => void; progress: number } = $props();
  const phases = [
    "Liquid light",
    "Bend the ring",
    "Tint the metal",
    "Set the pulse",
    "Your edition",
  ];
  const notes = [
    "Shape a light sculpture with scroll and touch. Drag the ring to turn it.",
    "Each lobe bends the reflected light into a new arc.",
    "Move along the spectrum to shift the studio reflections.",
    "Freeze the sculpture or let it turn.",
    "Take a still of the current pose.",
  ];
  let canvas: HTMLCanvasElement;
  let waves = $state(3);
  let hue = $state(4);
  let speed = $state(40);
  let yaw = $state(0);
  let available = $state(true);
  let from = 0;
  let original = 0;
  onMount(() => {
    const studio = createLight(canvas);
    if (!studio) {
      available = false;
      return;
    }
    let time = 0,
      prev = performance.now(),
      raf = 0;
    let last = "";
    function draw(now: number) {
      if (!canvas.closest(".quiet") && !document.hidden)
        time += (Math.min(60, now - prev) * speed) / 100000;
      prev = now;
      const key = [time, waves, hue, yaw, progress, canvas.clientWidth].join("/");
      if (key !== last) {
        studio?.draw(progress, time, waves, hue, yaw);
        last = key;
      }
      raf = requestAnimationFrame(draw);
    }
    draw(prev);
    return () => {
      cancelAnimationFrame(raf);
      studio.dispose();
    };
  });
  function download() {
    const link = document.createElement("a");
    link.href = canvas.toDataURL();
    link.download = "flux-" + waves + ".png";
    link.click();
  }
</script>

{#each phases as title, i (title)}
  <Panel index={i} design="light">
    <div class="safe lab">
      <div class="eyebrow">Flux Lab / Light sculpture</div>
      {#if i === 0}<h1>{title}</h1>{:else}<h2>{title}</h2>{/if}
      <p>{notes[i]}</p>
      {#if i === 1}
        <label>Lobes · {waves}<input type="range" min="2" max="6" bind:value={waves} /></label>
      {:else if i === 2}
        <label>
          Tint · {Math.round((hue * 180) / Math.PI)}°<input
            type="range"
            min="0"
            max="6.28"
            step=".01"
            bind:value={hue}
          />
        </label>
      {:else if i === 3}
        <label>Speed · {speed}%<input type="range" min="0" max="100" bind:value={speed} /></label>
      {/if}
      {#if i === 4}
        <div class="tabs">
          {#if available}<button class="action" onclick={download}>Save PNG</button>{/if}<button
            onclick={() => go(1)}
          >
            Edit
          </button>
        </div>
      {:else}
        <button class="action" onclick={() => go(i + 1)}>
          {i ? "Continue" : "Create an edition"}
        </button>
      {/if}
    </div>
  </Panel>
{/each}
<div class="sculpture">
  <canvas bind:this={canvas} width="512" height="512" aria-label="Twisted metal ring"></canvas>
  {#if available}
    <button
      class="turn"
      aria-label="Turn sculpture"
      onpointerdown={(e) => {
        original = yaw;
        from = e.clientX;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onpointermove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId))
          yaw = original + (e.clientX - from) * 0.009;
      }}
      onpointercancel={() => (yaw = original)}
      onclick={(e) => {
        if (!e.detail || Math.abs(e.clientX - from) < 5) yaw += 0.5;
      }}
    ></button>
  {:else}
    <p>Enable WebGL 2 to shape and export the sculpture.</p>
  {/if}
</div>

<style>
  :global(.flux) {
    --display: "Space Grotesk", sans-serif;
    background: #07050e;
  }
  :global(.light) {
    background: transparent;
  }
  .lab {
    justify-content: end;
    padding-bottom: 3vh;
    gap: 1.5vh;
  }
  .eyebrow {
    color: var(--accent);
  }
  h1,
  h2 {
    font-size: clamp(44px, min(16vw, 8vh), 115px);
    line-height: 0.93;
    letter-spacing: -0.075em;
  }
  label {
    width: 88%;
    font: 13px var(--mono);
  }
  .sculpture {
    position: absolute;
    top: 8vh;
    width: min(96vw, 41dvh);
    aspect-ratio: 1;
    left: 50%;
    transform: translateX(-50%);
    display: grid;
    place-items: center;
  }
  canvas,
  .turn {
    width: 100%;
    height: 100%;
    position: absolute;
    inset: 0;
  }
  canvas {
    mask-image: radial-gradient(black 58%, transparent 71%);
  }
  .turn {
    cursor: grab;
    touch-action: pan-y;
  }
  .turn:active {
    cursor: grabbing;
  }
  .sculpture p {
    z-index: 1;
  }
  @media (min-width: 760px) {
    .sculpture {
      top: 50%;
      left: 72%;
      transform: translate(-50%, -50%);
      width: min(55vw, 86vh);
    }
    .lab {
      width: 43vw;
      justify-content: center;
      gap: 3vh;
      padding-left: 3vw;
    }
    .lab h1,
    .lab h2 {
      font-size: min(10vw, 14vh);
    }
  }
  @media (max-height: 550px) {
    .lab {
      width: 46%;
      justify-content: center;
    }
    .lab p {
      display: none;
    }
    .sculpture {
      top: 16%;
      left: 74%;
      width: 44vw;
      max-width: 66vh;
    }
  }
</style>
