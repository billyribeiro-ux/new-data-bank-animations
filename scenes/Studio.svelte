<script lang="ts">
  import { getContext, onMount } from "svelte";
  import Panel from "#lib/Panel.svelte";
  import type { Addition } from "./editions";
  import { mountArtist, type Artist } from "./artists";
  let { site, go, progress }: { site: Addition; go: (i: number) => void; progress: number } =
    $props();
  const stage = getContext<{ reduced: boolean }>("stage");
  const themes: Record<string, [string, string, number[], string, string]> = {
    orbitals: [
      "Blue moon",
      "Move a satellite through the rings of a distant ice giant.",
      [24, 43, 41, 59, 29, 76],
      "var(--serif)",
      "Position the moon",
    ],
    plume: [
      "High lines",
      "Pull a range of luminous hills out of a field of noise.",
      [59, 78, 42, 45, 56, 43],
      "'Space Grotesk',sans-serif",
      "Shift the terrain",
    ],
    kinetic: [
      "In type",
      "Make a type specimen that moves one letter at a time.",
      [50, 36, 65, 81, 29, 65],
      "'Archivo Black',sans-serif",
      "Shuffle type",
    ],
    matter: [
      "Drop it",
      "Play with the weight, rebound and drift of a box of toys.",
      [81, 47, 94, 85, 49, 76],
      "'Archivo Black',sans-serif",
      "Toss again",
    ],
    tint: [
      "Lab to light",
      "Build a colour wheel with soft steps through Lab colour space.",
      [1, 55, 83, 89, 8, 74],
      "'Bodoni Moda',serif",
      "Change hue",
    ],
    petal: [
      "In bloom",
      "Grow a flower by repeating one ellipse around a centre.",
      [46, 91, 49, 37, 93, 42],
      "var(--serif)",
      "Rotate flower",
    ],
    trace: [
      "Pen play",
      "Roll a small circle inside a larger one and follow the pen.",
      [73, 40, 83, 91, 19, 66],
      "'Space Grotesk',sans-serif",
      "Turn pen",
    ],
    signal: [
      "Afterglow",
      "Layer silent light waves into a moving graphic score.",
      [47, 44, 70, 50, 28, 68],
      "'Barlow Condensed',sans-serif",
      "Shift phase",
    ],
  };
  const theme = $derived(themes[site.slug]);
  let values = $state<number[]>([]),
    title = $state("JOLT"),
    turn = $state(0),
    paused = $state(false);
  let ready = $state(false),
    error = $state(false);
  let canvas: HTMLCanvasElement;
  let start = 0,
    base = 0;
  const active = $derived(Math.round(progress));
  const left = $derived(["tint", "trace", "kinetic"].includes(site.slug));
  onMount(() => {
    values = [...theme[2]];
    let artist: Artist | undefined,
      dead = false,
      frame = 0,
      last = 0,
      time = 0,
      key = "";
    function tick(now: number) {
      const running = !paused && !stage.reduced && !document.hidden && progress < 7.95;
      if (running) time += Math.min(50, now - last) / 1000;
      const signature = [...values, progress, title, time, turn].join("/");
      if (key !== signature) {
        artist?.paint({ p: progress, d: values, title, time, turn });
        key = signature;
      }
      last = now;
      frame = requestAnimationFrame(tick);
    }
    mountArtist(canvas, site.slug, site.color, site.ink)
      .then((a) => {
        if (dead) {
          a.dispose();
          return;
        }
        artist = a;
        tick(performance.now());
        ready = true;
      })
      .catch(() => {
        error = true;
      });
    return () => {
      dead = true;
      cancelAnimationFrame(frame);
      artist?.dispose();
    };
  });
  function pan(i: number) {
    return [0, 1, 4, 7].includes(i) !== left ? 1 : -1;
  }
  function pad(e: PointerEvent & { currentTarget: HTMLButtonElement }) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const rect = e.currentTarget.getBoundingClientRect();
    values[4] = Math.max(
      0,
      Math.min(100, Math.round(((e.clientX - rect.left) / rect.width) * 100)),
    );
    values[5] = Math.max(
      0,
      Math.min(100, Math.round((1 - (e.clientY - rect.top) / rect.height) * 100)),
    );
  }
  const frame = $derived.by(() => {
    const k = Math.min(7, Math.floor(progress)),
      u = progress - k,
      t = u * u * (3 - 2 * u);
    const tween = (a: number, b: number) => a + (b - a) * t;
    const zoom = [1, 0.83, 1, 0.79, 0.92, 0.82, 1, 0.86, 0.86];
    return { x: tween(pan(k), pan(k + 1)), size: tween(zoom[k], zoom[k + 1]) };
  });
  function download() {
    const node = document.createElement("a");
    node.download = site.slug + "-print.png";
    node.href = canvas.toDataURL("image/png");
    node.click();
  }
</script>

<div
  class={["labsite", { left, compact: active === 5 }]}
  style:--display={theme[3]}
  style:background={site.ink}
>
  {#each site.chapters.slice(0, 8) as chapter, i (chapter)}
    <Panel index={i} design="workbench">
      <div class={["copy", { other: pan(i) < 0, meter: i === 2, dual: i === 5 }]}>
        <div class="eyebrow">
          {site.name} ® / {i === 0 ? site.subject : "0" + i + " — " + site.method}
        </div>
        {#if i === 0}
          <h1>{theme[0]}</h1>
          <p>{theme[1]}</p>
        {:else if i === 7}
          <h2>{chapter}</h2>
          <p>Save this frame as a 960 × 960 PNG.</p>
          <div class="tabs">
            <button class="action" disabled={!ready} onclick={download}>Save PNG</button><button
              onclick={() => go(1)}
            >
              Adjust
            </button>
          </div>
        {:else}
          <h2>{chapter}</h2>
          {#if site.slug === "kinetic" && i === 1}
            <input
              aria-label="Your type"
              type="text"
              bind:value={title}
              maxlength="10"
              placeholder="JOLT"
            />
          {:else}
            {#if i === 2}
              <strong class="reading">{String(values[1] ?? theme[2][1]).padStart(2, "0")}</strong>
            {:else if i === 4}
              <div class="tabs">
                {#each [15, 50, 90] as v, j (v)}
                  <button aria-pressed={values[3] === v} onclick={() => (values[3] = v)}>
                    {["Low", "Mid", "High"][j]}
                  </button>
                {/each}
              </div>
            {:else if i === 5}
              <button
                aria-label="Drag to adjust both axes"
                class="pad"
                onpointerdown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  pad(e);
                }}
                onpointermove={pad}
                onclick={(e) => {
                  if (!e.detail) {
                    values[4] = 50;
                    values[5] = 50;
                  }
                }}
              >
                <i style:left={values[4] + "%"} style:bottom={values[5] + "%"}></i>
              </button>
            {/if}
            <label>
              {chapter} · {values[i - 1] ?? theme[2][i - 1]}<input
                type="range"
                min="0"
                max="100"
                bind:value={values[i - 1]}
              />
            </label>
            {#if i === 5}<span class="axis">{site.chapters[6]} · {values[5]}</span>{/if}
          {/if}
        {/if}
        {#if i < 7}
          <button class="action" onclick={() => go(i + 1)}>
            {i === 0 ? "Start creating" : i === 6 ? "Finish" : "Next · " + site.chapters[i + 1]}
          </button>
        {/if}
      </div>
    </Panel>
  {/each}
  <div
    class={["art", { framed: active === 7 }]}
    style:--side={frame.x}
    style:--size={frame.size}
    inert={active === 8}
    style:opacity={Math.min(1, 8 - progress)}
  >
    {#if active === 1 || active === 3 || active === 6}
      <div class="ticks" aria-hidden="true" style:rotate={progress * 68 + "deg"}></div>
    {/if}
    <canvas bind:this={canvas} aria-label={site.subject}></canvas>
    {#if error}<p>Artwork unavailable. Reload to retry.</p>{/if}
    <button
      class="turn"
      aria-label={theme[4]}
      onpointerdown={(e) => {
        start = e.clientX;
        base = turn;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onpointermove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId))
          turn = base + (e.clientX - start) * 0.012;
      }}
      onclick={(e) => {
        if (!e.detail || Math.abs(e.clientX - start) < 6) turn += 0.69;
      }}
    ></button>
    <div class="toolbar">
      <button onclick={() => (turn += 0.74)}>{theme[4]} ↻</button>
      {#if !stage.reduced}
        <button onclick={() => (paused = !paused)}>{paused ? "Play" : "Pause"}</button>
      {/if}
    </div>
  </div>
</div>

<style>
  .labsite {
    position: absolute;
    inset: 0;
  }
  :global(.panel.workbench) {
    background: none;
  }
  .copy {
    position: absolute;
    inset: auto var(--g) calc(var(--foot) + 1.2vh);
    display: grid;
    justify-items: start;
    align-content: center;
    gap: 1.6dvh;
    opacity: clamp(0, 1.1 - var(--distance) * 2.25, 1);
    translate: 0 calc(var(--offset) * 9vh);
  }
  .art {
    position: absolute;
    width: min(92vw, 40dvh);
    aspect-ratio: 1;
    top: var(--head);
    left: 50%;
    transform: translateX(-50%);
  }
  canvas,
  .turn {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .turn {
    cursor: grab;
    touch-action: pan-y;
  }
  .toolbar {
    position: absolute;
    top: 98%;
    width: 100%;
    display: flex;
    justify-content: center;
    gap: 20px;
  }
  .toolbar button {
    font: 12px var(--mono);
    color: var(--accent);
  }
  .eyebrow {
    color: var(--accent);
  }
  .reading {
    font: clamp(52px, 8dvh, 120px)/0.92 var(--display);
    color: var(--accent);
    letter-spacing: -0.07em;
  }
  .art canvas,
  .turn {
    scale: var(--size);
  }
  .art.framed canvas {
    outline: 1px solid color-mix(in srgb, var(--accent) 45%, transparent);
    box-shadow: 0 1.5vh 4vh #0004;
  }
  .ticks {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: repeating-conic-gradient(var(--accent) 0 0.35deg, transparent 0.35deg 5deg);
    mask: radial-gradient(closest-side, transparent 96%, #000 96%);
    opacity: 0.68;
    z-index: 1;
    pointer-events: none;
  }
  .pad {
    width: 100%;
    height: 9dvh;
    position: relative;
    touch-action: none;
    cursor: crosshair;
    border: 1px solid currentColor;
    background:
      linear-gradient(90deg, #fff3 1px, transparent 1px),
      linear-gradient(0deg, #fff3 1px, transparent 1px);
    background-size: 10% 20%;
  }
  .pad i {
    position: absolute;
    width: 18px;
    height: 18px;
    translate: -50% 50%;
    background: var(--accent);
    box-shadow: 0 0 0 5px #fff4;
    border-radius: 50%;
  }
  .axis {
    font: 11px var(--mono);
  }
  .dual,
  .meter {
    gap: 1dvh;
  }
  .dual h2,
  .meter h2 {
    font-size: clamp(32px, 5dvh, 78px);
  }
  @media (max-width: 759px) {
    .labsite.compact .art {
      width: min(78vw, 32dvh);
    }
    .art {
      width: min(90vw, 38dvh);
    }
    .labsite .copy {
      gap: 1.2dvh;
    }
    .dual .eyebrow {
      display: none;
    }
  }

  h1,
  h2 {
    font-size: clamp(41px, min(14vw, 7.4dvh), 124px);
    line-height: 0.97;
    letter-spacing: -0.058em;
  }
  label,
  input {
    width: 100%;
  }
  input[type="text"] {
    font-size: 24px;
  }
  label {
    font: 14px var(--mono);
  }
  :global(.signal) h1 {
    text-transform: uppercase;
  }
  :global(.petal) h1,
  :global(.orbitals) h1 {
    font-style: italic;
  }
  @media (min-width: 760px) {
    .art {
      width: min(54vw, 75dvh);
      top: 48%;
      left: 70%;
      transform: translate(-50%, -50%);
    }
    .copy {
      inset: var(--head) 57% var(--foot) 6%;
      gap: 3dvh;
    }
    .copy.other {
      inset-inline: 57% 6%;
    }
    .labsite .art {
      left: calc(50% + var(--side) * 20vw);
    }
    .reading {
      font-size: min(13vw, 19vh);
    }
    .pad {
      height: 23dvh;
    }
    .copy.dual h2 {
      font-size: min(6vw, 10vh);
    }
    .copy.meter h2 {
      font-size: min(5vw, 8vh);
    }
    .art .toolbar {
      top: 100%;
    }
    h1,
    h2 {
      font-size: min(8.3vw, 13vh);
    }
    :global(.kinetic) h2,
    :global(.matter) h2 {
      font-size: min(5.8vw, 11vh);
    }
  }
  @media (max-height: 675px) and (max-width: 759px) {
    .art {
      width: 32dvh;
    }
    .copy {
      gap: 6px;
    }
    .copy p {
      font-size: 13px;
    }
  }
  @media (max-height: 500px) {
    .art {
      left: 73%;
      width: 50vh;
    }
    .copy {
      inset: var(--head) 53% var(--foot) 5%;
    }
    .copy p {
      display: none;
    }
  }
</style>
