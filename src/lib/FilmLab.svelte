<script lang="ts">
  import "#lib/base.css";
  import { onMount } from "svelte";
  import { untrack } from "svelte";
  import type { Component } from "svelte";
  import type { Frame } from "./afterlight/render";
  let {
    config,
    View,
    label,
    path,
    names,
    chapters,
  }: {
    config: typeof import("./afterlight/motion");
    View: Component<{ frame: Frame }>;
    label: string;
    path: string;
    names: string[];
    chapters: number;
  } = $props();
  const { axes, gates, total, cuts, decode, encode, travel, typeMove } = untrack(() => config);
  let m = $state("23"),
    chapter = $state(0),
    c = $state("1053"),
    time = $state(0.46),
    p = $state(0),
    seed = $state(0),
    playing = $state(false),
    status = $state("");
  const layers = $derived(
    [false, true].map((incoming) => ({ incoming, tr: travel(c, p, incoming) })),
  );

  const values = $derived([...decode(m), ...decode(c, gates)]);
  const url = $derived(
    path +
      "lab/?m=" +
      m +
      "&c=" +
      c +
      "&chapter=" +
      chapter +
      "&seed=" +
      seed +
      "&time=" +
      time.toFixed(4) +
      "&p=" +
      p,
  );
  function edit(i: number, v: number) {
    const a = [...values];
    a[i] = v;
    m = encode(a.slice(0, axes.length));
    c = encode(a.slice(axes.length), gates);
    if (i >= axes.length && (p === 0 || p === 1)) p = 0.416;
    status = "";
  }
  onMount(() => {
    const q = new URLSearchParams(location.search);
    function field(k: string, max: number, initial: number, whole = true) {
      const n = Number(q.get(k));
      return q.has(k) && n >= 0 && n <= max && (!whole || Number.isInteger(n)) ? n : initial;
    }
    const raw = q.get("m") ?? "";
    m = /^\d{1,24}$/.test(raw) && BigInt(raw) < total ? BigInt(raw).toString() : "23";
    const cut = q.get("c") ?? "";
    c = /^\d{1,20}$/.test(cut) && BigInt(cut) < cuts ? BigInt(cut).toString() : "1053";
    chapter = field("chapter", chapters - 1, 0);
    seed = field("seed", 9, 0);
    time = field("time", 1000000, 0.46, false);
    p = field("p", 1, 0, false);
    let last = performance.now(),
      raf = 0;
    function tick(now: number) {
      if (playing) time += Math.min(55, now - last) * 0.00051;
      last = now;
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  });
  async function copy() {
    playing = false;
    try {
      await navigator.clipboard.writeText(location.origin + url);
      status = "Copied";
    } catch {
      status = "Open settings";
    }
  }
</script>

<svelte:head>
  <title>{label} — Motion lab</title>
</svelte:head>
<main>
  <div class="stageview">
    {#each layers as { incoming, tr } (incoming)}
      <div class="film" style:clip-path={tr.mask}>
        <div class="plate" style:transform={tr.art}>
          <View
            frame={{
              id: incoming ? ((BigInt(m) + total / 6n + 125n) % total).toString() : m,
              time,
              tilt: 0,
              seed,
              chapter,
            }}
          />
        </div>
        <h1 style:opacity={tr.alpha}>
          {#each (incoming ? "Passage" : "Beyond").split("") as ch, j (j)}
            <span style:transform={typeMove(tr, j, incoming ? 7 : 6)}>{ch}</span>
          {/each}
        </h1>
        <div
          style="position:absolute;inset:0;color:white"
          style:background={tr.veil}
          style:opacity={tr.strength}
        ></div>
      </div>
    {/each}
  </div>
  <aside>
    <a href={path}>← {label}</a><a href="/sections/">Sections ↗</a>
    <h2>Motion lab</h2>
    <small>Motion {BigInt(m) + 1n} / Cut {BigInt(c) + 1n}</small>
    <label>
      Time<input
        aria-label="Time"
        type="range"
        min="0"
        max={Math.max(18, Math.ceil(time))}
        step=".001"
        bind:value={time}
        oninput={() => (playing = false)}
      />
    </label>
    <label>
      Transition<input
        aria-label="Transition"
        type="range"
        min="0"
        max="1"
        step=".001"
        bind:value={p}
      />
    </label>
    <div class="bar">
      <button onclick={() => (playing = !playing)}>{playing ? "Pause" : "Play"}</button><button
        onclick={() => {
          m = encode(axes.map((a) => Math.floor(Math.random() * a.length)));
          c = encode(
            gates.map((a) => Math.floor(Math.random() * a.length)),
            gates,
          );
          status = "";
        }}
      >
        Shuffle
      </button><button onclick={copy}>Copy link</button>
    </div>
    {#if status}<a href={url} data-sveltekit-reload>{status} ↗</a>{/if}
    {#each [...axes, ...gates] as axis, i (names[i])}
      <label>
        {names[i]}<select
          aria-label={names[i]}
          value={values[i]}
          onchange={(e) => edit(i, Number(e.currentTarget.value))}
        >
          {#each axis as opt, j (opt)}<option value={j}>{opt}</option>{/each}
        </select>
      </label>
    {/each}
  </aside>
</main>

<style>
  main {
    display: grid;
    grid-template-columns: 1fr min(410px, 39vw);
    background: #101116;
    color: #fff1d8;
  }
  .stageview {
    position: sticky;
    top: 0;
    overflow: hidden;
    height: 100dvh;
  }
  .film,
  .plate {
    position: absolute;
    inset: 0;
    background: #101116;
  }
  h1 {
    font: 700 min(13vw, 21dvh)/0.95 "Barlow Condensed";
    text-transform: uppercase;
    letter-spacing: -0.035em;
    position: absolute;
    left: 6%;
    top: 12%;
    background: #101116;
    color: white;
    padding: 0 0.1em;
  }
  h1 span {
    display: inline-block;
  }
  aside {
    padding: 3dvh 24px;
  }
  h2 {
    font: 700 55px/1.2 "Barlow Condensed";
    letter-spacing: -0.01em;
    margin: 24px 0 10px;
    text-transform: uppercase;
  }
  aside a {
    margin-right: 14px;
  }
  small {
    font: 12px var(--mono);
    color: #ffb566;
  }
  label,
  .bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 14px;
    border-bottom: 1px solid #fff4;
  }
  button {
    background: #ffb566;
    color: #101116;
    padding: 0 12px;
  }
  input,
  select {
    background: none;
    border: none;
    color: inherit;
    width: 55%;
    accent-color: #ffb566;
  }
  option {
    color: #151525;
  }
  @media (max-width: 760px) {
    main {
      display: block;
    }
    .stageview {
      height: 42dvh;
      z-index: 2;
    }
    aside {
      padding: 10px 16px;
    }
    h2 {
      margin: 2px 0;
      font-size: 39px;
    }
    label {
      scroll-margin-top: 44dvh;
    }
  }
</style>
