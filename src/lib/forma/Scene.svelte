<script lang="ts">
  import {
    type Form,
    works,
    palettes,
    finishes,
    lenses,
    modes,
    program,
    url,
    pad,
    featured,
    title,
  } from "./catalog";
  import { type Settings, defaultSettings } from "./view";
  import { obj } from "./geometry";
  import { csv, download } from "./io";
  import Sculpture from "./Object.svelte";
  let {
    s,
    k,
    o = $bindable(),
    quiet,
    go,
    pack,
  }: {
    s: Form;
    k: number;
    o: Settings;
    quiet: boolean;
    go: (k: number) => void;
    pack: (solo: boolean) => void;
  } = $props();
  const idx = $derived(k < 45 ? k : s.work),
    work = $derived(works[idx]),
    pal = $derived(palettes[o.palette]),
    field = $derived(s.subject.field);
  const caption = $derived(title(s, k)),
    file = $derived("forma-" + s.id + "-" + work.name.toLowerCase());
  let frame: HTMLDivElement;
  function mesh() {
    const t = Number(frame?.querySelector("canvas")?.dataset.time ?? o.phase);
    download(file + ".obj", obj(s, idx, t, o.bend), "text/plain");
  }
  function png() {
    const c = frame.querySelector("canvas");
    if (!c) return;
    const a = document.createElement("a");
    a.download = file + ".png";
    a.href = c.toDataURL("image/png");
    a.click();
  }
</script>

{#snippet action(step: number, name: string)}
  <button class="fo-button" onclick={() => go(step)}>{name} <span>↗</span></button>
{/snippet}
{#snippet sculpture()}
  <div class="fo-art" bind:this={frame}>
    <Sculpture {s} k={idx} options={o} still={quiet || k === 56} />
  </div>
{/snippet}
{#snippet slider(key: "bend" | "phase" | "rate" | "zoom", name: string, min: number, max: number)}
  <label>
    <span>{name}<b>{o[key].toFixed(2)}</b></span><input
      type="range"
      aria-label={name}
      {min}
      {max}
      step=".01"
      bind:value={o[key]}
    />
  </label>
{/snippet}
<div
  class={"fo-scene fo-design-" + s.mode + " fo-variation-" + ((s.mode + idx) % 5)}
  data-role={k}
  style:--paper={pal.bg}
  style:--text={pal.ink}
  style:--spot={pal.a}
>
  {#if k === 45 || k < 45}
    <div class="fo-exhibit">
      {@render sculpture()}
      <div class="fo-copy">
        <small>№ {pad(idx + 1)}　/　{work.family}</small>
        <h1 style:--letters={work.name.length}>{work.name}</h1>
        <p>
          {k === 45
            ? s.subject.topic.name + " " + modes[s.mode] + " · " + s.subject.topic.subject
            : work.story}
        </p>
        {#if k === 45}
          {@render action(s.work, "View work")}
        {:else}
          <div class="fo-options">
            <button onclick={mesh}>OBJ ↓</button><button onclick={png}>PNG ↓</button><button
              onclick={() => pack(true)}
            >
              Offline ↓
            </button>
          </div>
        {/if}
      </div>
    </div>
  {:else if k === 46 || k === 47 || k === 52 || k === 60}
    <div class={["fo-bill", { inverse: k === 47 || k === 60 }]}>
      <small>{s.subject.topic.name} / {caption}</small>
      {#if k === 46}
        <h2>{s.subject.topic.subject}</h2>
        <p>{work.story}</p>
        {@render action(56, "Edit the sculpture")}
      {:else if k === 47}
        <blockquote>{field.brief}</blockquote>
        <small>{field.field} / {modes[s.mode]}</small>
      {:else if k === 52}
        <div class="fo-rolling">
          {#each Array(3) as _, i}
            <div>{#each Array(5) as _}{i === 1 ? work.name : s.subject.topic.name} ✳{/each}</div>
          {/each}
        </div>
      {:else}
        <h2>{s.subject.topic.name}</h2>
        <p>{work.name} · {field.field} · {s.length} chapters</p>
        <div class="fo-options">
          {@render action(45, "Replay")}{@render action(59, "Export")}<a
            href={url(featured[(s.work + 1) % works.length].id)}
          >
            Next work ↗
          </a>
        </div>
        <a href="#/">Forma index</a>
      {/if}
    </div>
  {:else if k === 48}
    <div class="fo-contact">
      {#each
        program(s.id)
          .filter((x) => x < 45)
          .slice(0, 6) as m
      }
        <a href={url(s.id, program(s.id).indexOf(m), true)}>
          <Sculpture {s} k={m} options={o} still={quiet} thumb /><small>{works[m].name} ↗</small>
        </a>
      {/each}
    </div>
  {:else}
    <div class={["fo-split", { flip: k % 2 === 0 }]}>
      {@render sculpture()}
      <div class="fo-copy">
        <small>{work.name} / {caption}</small>
        {#if k <= 51}
          <h2>{caption}</h2>
          <p>{field.studies[k - 49].body}</p>
          <small>{s.subject.topic.subject} / {pad(k - 48)}</small>
        {:else if k === 53}
          <h2>Colour</h2>
          <div class="fo-options">
            {#each palettes as pigment, i}
              <button aria-pressed={o.palette === i} onclick={() => (o.palette = i)}>
                <i style:background={pigment.a}></i>{pigment.name}
              </button>
            {/each}
          </div>
          {@render action(54, "Choose camera")}
        {:else if k === 54}
          <h2>Camera</h2>
          <div class="fo-options">
            {#each lenses as name, i}
              <button aria-pressed={o.lens === i} onclick={() => (o.lens = i)}>{name}</button>
            {/each}
          </div>
          {@render slider("zoom", "Zoom", 0.6, 1.6)}
          {@render action(55, "Select finish")}
        {:else if k === 55}
          <h2>Surface</h2>
          <div class="fo-options">
            {#each finishes as name, i}
              <button aria-pressed={o.finish === i} onclick={() => (o.finish = i)}>{name}</button>
            {/each}
          </div>
          {@render action(56, "Shape form")}
        {:else if k === 56}
          <h2>Sculpt</h2>
          {@render slider("bend", "Bend", 0.55, 1.35)}
          {@render slider("phase", "Frame", 0, 1)}
          <div class="fo-options">
            <button onclick={mesh}>Save OBJ ↓</button><button
              onclick={() => {
                o = defaultSettings(s);
              }}
            >
              Reset
            </button>
          </div>
          {@render action(57, "Play motion")}
        {:else if k === 57}
          <h2>Timing</h2>
          {@render slider("rate", "Speed", 0.15, 2.5)}
          {@render slider("zoom", "Zoom", 0.6, 1.6)}
          {@render action(59, "Export files")}
        {:else if k === 58}
          <h2>Notes</h2>
          <textarea
            aria-label="Notes"
            maxlength="800"
            placeholder="A detail, a camera move, a cut…"
            bind:value={o.note}
          ></textarea>
          <button
            class="fo-button"
            onclick={() => download(file + ".txt", s.name + "\n" + o.note, "text/plain")}
          >
            Save notes ↓
          </button>
        {:else}
          <h2>Export</h2>
          <p>Save the visible shape as an OBJ mesh or a transparent PNG.</p>
          <div class="fo-options">
            <button onclick={mesh}>OBJ ↓</button><button onclick={png}>PNG ↓</button><button
              onclick={() => csv(s)}
            >
              Chapter CSV ↓
            </button>
          </div>
          <button class="fo-button" onclick={() => pack(false)}>Offline site ↓</button>
        {/if}
      </div>
    </div>
  {/if}
</div>
