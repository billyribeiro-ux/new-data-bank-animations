<script lang="ts">
  import { scenes, titles, paintCue, cues } from "./cue";
  let {
    value,
    change,
    quiet,
    label,
    chapter,
  }: {
    value: number;
    change: (v: number) => void;
    quiet: boolean;
    label: string;
    chapter: number;
  } = $props();
  let dialog = $state<HTMLDialogElement>(),
    preview = $state<HTMLCanvasElement>();
  let scene = $state(0),
    style = $state(0),
    visible = $state(false);
  const draft = $derived(scene * 10 + style + 1);
  function show() {
    const i = Math.max(0, value - 1);
    scene = Math.floor(i / 10);
    style = i % 10;
    dialog?.showModal();
    visible = true;
  }
  function apply(n: number) {
    dialog?.close();
    change(n);
  }
  $effect(() => {
    const el = preview,
      n = draft,
      caption = label,
      part = chapter,
      reduced = quiet;
    if (!visible || !el) return;
    const start = performance.now();
    let id = 0;
    function render(now: number) {
      const t = reduced ? 0.42 : ((now - start) % 3600) / 3600;
      paintCue(el!, n, t, caption, part);
      if (!reduced) id = requestAnimationFrame(render);
    }
    render(start);
    return () => cancelAnimationFrame(id);
  });
</script>

<button
  class="trigger"
  onclick={show}
  title={
    value
      ? cues[value - 1].scene + " / " + cues[value - 1].title
      : "Choose artwork and title motion"
  }
>
  Cue {value ? String(value).padStart(2, "0") : "+"}
</button>
<dialog bind:this={dialog} onclose={() => (visible = false)} aria-label="Cue studio">
  <div class="top">
    <div>
      <small>Relay / {String(draft).padStart(2, "0")} of 100</small>
      <h2>Cue studio</h2>
    </div>
    <button aria-label="Close studio" onclick={() => dialog?.close()}>×</button>
  </div>
  <canvas
    bind:this={preview}
    width="760"
    height="332"
    aria-label="Chapter transition preview"
  ></canvas>
  <div class="fields">
    <label>
      Scene<select aria-label="Art scene" bind:value={scene}>
        {#each scenes as s, i}<option value={i}>{s}</option>{/each}
      </select>
    </label>
    <label>
      Title motion<select aria-label="Title motion" bind:value={style}>
        {#each titles as s, i}<option value={i}>{s}</option>{/each}
      </select>
    </label>
  </div>
  <div class="actions">
    <button onclick={() => apply(0)}>No cue</button><button
      class="play"
      onclick={() => apply(draft)}
    >
      Apply cue {draft} ↗
    </button>
  </div>
</dialog>

<style>
  button,
  select {
    cursor: pointer;
    background: #30312f;
    border: 1px solid #ffffff40;
    color: white;
    font: inherit;
    padding: 10px 12px;
    border-radius: 6px;
    white-space: nowrap;
  }
  button:hover {
    background: #444;
  }
  .trigger {
    color: #ff926e;
    background: transparent;
    border-color: #fb754880;
  }
  dialog {
    padding: clamp(15px, 3vw, 28px);
    max-width: 85vw;
    width: 560px;
    border: 1px solid #ffffff40;
    color: #f9f8f0;
    background: #1b1c18;
    border-radius: 12px;
    box-sizing: border-box;
  }
  dialog::backdrop {
    background: #080908af;
    backdrop-filter: blur(8px);
  }
  h2 {
    font: 36px Georgia;
    margin: 4px 0 0;
  }
  small {
    font: 12px monospace;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: #ff926e;
  }
  .top,
  .actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
  }
  .top button {
    font-size: 22px;
    line-height: 1;
  }
  canvas {
    display: block;
    width: 100%;
    border-radius: 6px;
    margin: 20px 0;
  }
  .fields {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
    margin: 20px 0;
  }
  label {
    display: grid;
    gap: 8px;
    color: #ccc;
    font-size: 13px;
  }
  select {
    width: 100%;
    min-width: 0;
    padding-inline: 5px;
    font-size: 14px;
  }
  .play {
    color: #151614;
    background: #ff7756;
    font-weight: bold;
  }
  .play:hover {
    background: #ff9e7d;
  }
  @media (max-width: 840px) {
    .trigger {
      font-size: 12px;
      padding: 9px 5px;
    }
  }
  @media (max-width: 420px) {
    .fields {
      grid-template-columns: 1fr;
    }
  }
</style>
