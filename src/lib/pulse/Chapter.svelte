<script lang="ts">
  import {
    type Edition,
    scores,
    tones,
    title,
    pad,
    playKey,
    program,
    link,
    featured,
  } from "./catalog";
  import { type Settings, download, downloadCsv, png } from "./tools";
  import { print } from "../vista/print";
  import { kinetic } from "../vista/kinetic";
  import Surface from "./Surface.svelte";
  let {
    s,
    k,
    settings = $bindable(),
    go,
    quiet,
    pack,
  }: {
    s: Edition;
    k: number;
    settings: Settings;
    go: (k: number) => void;
    quiet: boolean;
    pack: (single: boolean) => void;
  } = $props();
  const base = $derived(s.base),
    kind = $derived(playKey(s, k)),
    piece = $derived(scores[kind]),
    u = $derived(base.studio);
  const scheme = $derived(tones(s, settings.tone)),
    label = $derived(title(s, k));
  const geometry = $derived(print(base, settings.plan)),
    motion = $derived(kinetic(base, geometry));
  const variations = $derived((s.base.m + k) % 7);
  let art: HTMLDivElement;
  function saveArt() {
    const canvas = art?.querySelector("canvas");
    if (canvas) png(canvas, s.slug + "-" + piece.slug);
  }
</script>

{#snippet draw()}
  <div class="px-art" bind:this={art}>
    <Surface
      site={s}
      {kind}
      tone={settings.tone}
      speed={settings.speed}
      gain={settings.gain}
      freeze={quiet}
    />
  </div>
{/snippet}
{#snippet jump(step: number, text: string)}
  <button class="px-btn" onclick={() => go(step)}>{text} <span>↗</span></button>
{/snippet}
{#snippet sliders()}
  <label class="px-range">
    <span>Tempo <b>{settings.speed.toFixed(2)}×</b></span><input
      aria-label="Tempo"
      type="range"
      min=".25"
      max="2"
      step=".05"
      bind:value={settings.speed}
    />
  </label>
  <label class="px-range">
    <span>Amplitude <b>{Math.round(settings.gain * 100)}%</b></span><input
      aria-label="Amplitude"
      type="range"
      min=".5"
      max="1.3"
      step=".05"
      bind:value={settings.gain}
    />
  </label>
{/snippet}
<div
  class={"px-chapter style-" + variations + " format-" + s.base.m}
  data-role={k}
  style:--ground={scheme[0]}
  style:--fg={scheme[1]}
  style:--glow={scheme[2]}
>
  {#if k < 50 || k === 50}
    <div class="px-duo px-show">
      {@render draw()}
      <div class="px-copy">
        <small><i></i> {k === 50 ? base.field.field : piece.family} / {pad(kind + 1)}</small>
        <h1 style:--chars={piece.name.length}>{piece.name}<em>.</em></h1>
        {#if k === 50}
          <p>{base.name}<br />{base.topic.subject} in motion</p>
          {@render jump(51, "Enter studio")}
        {:else}
          <p>{piece.story}</p>
          <div class="px-actions">
            <button onclick={saveArt}>Still ↓</button><button onclick={() => pack(true)}>
              Loop ↓
            </button>
          </div>
        {/if}
      </div>
    </div>
  {:else if k === 52 || k === 53 || k === 58}
    <div class={["px-poster", { ink: k === 53 }]}>
      <small>{base.name}　/　{label}</small>
      {#if k === 52}
        <h2>{base.topic.subject}</h2>
        <p>{base.theme.prompt}</p>
      {:else if k === 53}
        <blockquote>{base.field.brief}</blockquote>
        <small>Notes on {base.field.field}</small>
      {:else}
        <div class="px-ribbons">
          {#each Array(3) as _, i}
            <div>
              {#each Array(6) as _}{i === 1 ? base.topic.subject : base.topic.name} ✳{/each}
            </div>
          {/each}
        </div>
      {/if}
    </div>
  {:else if k === 54}
    <div class="px-sheet">
      {#each
        program(s)
          .filter((v) => v < 50)
          .slice(0, 6) as key
      }
        <a href={link(s, program(s).indexOf(key), true)}>
          <Surface site={s} kind={key} tone={settings.tone} thumb freeze={quiet} /><small>
            {scores[key].name} ↗
          </small>
        </a>
      {/each}
    </div>
  {:else if (k >= 60 && k <= 63) || k === 66}
    <div class="px-duo">
      <div class="px-press"><div class="px-print">{@html k >= 63 ? motion : geometry}</div></div>
      <div class="px-copy">
        <small>{u.product} / {label}</small>
        {#if k < 63}
          {const step = $derived(u.steps[k - 60])}
          <h2>{step.name}</h2>
          <p>{step.help}</p>
          <label class="px-range">
            <span>{step.name}<b>{settings.plan.values[k - 60]}</b></span>
            <input
              aria-label={step.name}
              type="range"
              min={step.min}
              max={step.max}
              bind:value={settings.plan.values[k - 60]}
            />
          </label>
          {@render jump(k + 1, k === 62 ? "See proof" : "Next setting")}
        {:else if k === 63}
          <h2>Proof.</h2>
          <div class="px-actions">
            {#each ["Original", "Reverse", "Spot"] as name, i}
              <button
                aria-pressed={settings.plan.tone === i}
                onclick={() => (settings.plan.tone = i)}
              >
                {name}
              </button>
            {/each}
            <button onclick={() => (settings.plan.rotation = (settings.plan.rotation + 90) % 360)}>
              Rotate ↻
            </button>
          </div>
          {@render jump(66, "Get the files")}
        {:else}
          <h2>Take it home.</h2>
          <div class="px-actions">
            <button onclick={() => download(s.slug + ".svg", geometry, "image/svg+xml")}>
              Still SVG ↓
            </button><button
              onclick={() => download(s.slug + "-motion.svg", motion, "image/svg+xml")}
            >
              Motion SVG ↓
            </button>
          </div>
          <div class="px-actions">
            <button onclick={() => downloadCsv(s)}>Section CSV ↓</button><button
              onclick={() =>
                download(s.slug + ".txt", [s.name, settings.plan.note].join("\n"), "text/plain")
              }
            >
              Notes ↓
            </button>
          </div>
          <button class="px-btn" onclick={() => pack(false)}>Offline site ↓</button>
        {/if}
      </div>
    </div>
  {:else if k === 67}
    <footer class="px-poster">
      <small>{s.name} / End</small>
      <h2>{base.topic.name}<em>✳</em></h2>
      <p>{u.label} · {base.field.field} · {s.length} chapters</p>
      <div class="px-actions">
        {@render jump(50, "Replay")}{@render jump(66, "Downloads")}<a
          class="px-btn"
          href={link(featured[(s.lead + 1) % 50])}
        >
          Next studio ↗
        </a>
      </div>
      <a href="#/">Browse Pulse</a>
    </footer>
  {:else}
    <div class={["px-duo", { swap: k % 2 === 1 }]}>
      {@render draw()}
      <div class="px-copy">
        <small>{base.topic.name} / {label}</small>
        {#if k === 51}
          <h2>{u.cta}</h2>
          <p>{u.intro}</p>
          {@render jump(60, "Open workshop")}
        {:else if k >= 55 && k <= 57}
          <h2>{base.field.studies[k - 55].title}</h2>
          <p>{base.field.studies[k - 55].body}</p>
          <small>{base.topic.subject} · {pad(k - 54)} / 03</small>
        {:else if k === 59}
          <h2>Colour.</h2>
          <p>{base.theme.prompt}</p>
          <div class="px-actions">
            {#each ["Night", "Paper", "Reverse", "Electric"] as n, i}
              <button onclick={() => (settings.tone = i)} aria-pressed={settings.tone === i}>
                {n}
              </button>
            {/each}
          </div>
        {:else if k === 64}
          <h2>Tempo.</h2>
          {@render sliders()}<button class="px-btn" onclick={saveArt}>Save frame ↓</button>
        {:else}
          <h2>Notebook.</h2>
          <p>{piece.story}</p>
          <textarea
            placeholder="Write a note about this piece…"
            aria-label="Note"
            maxlength="600"
            bind:value={settings.plan.note}
          ></textarea>
          {@render jump(66, "Go to downloads")}
        {/if}
      </div>
    </div>
  {/if}
</div>
