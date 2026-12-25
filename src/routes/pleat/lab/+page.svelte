<script lang="ts">
  import "#lib/base.css";
  import { onMount } from "svelte";
  import { inks } from "#lib/pleat/collection";
  import { decode, encode, axes, gates, total, cuts, glyph, transition } from "#lib/pleat/motion";
  import Cloth from "#lib/pleat/Cloth.svelte";
  let m = $state(41039),
    c = $state(479),
    v = $state(0),
    ink = $state(0),
    time = $state(0.32),
    p = $state(0),
    play = $state(false),
    status = $state("");
  const labels = [
    "Form",
    "Print",
    "Drape",
    "Camera",
    "Light",
    "Pleats",
    "Rhythm",
    "Reveal",
    "Exit",
    "Entrance",
    "Letters",
  ];
  const values = $derived([...decode(m), ...decode(c, gates)]);
  function change(i: number, n: number) {
    const a = [...values];
    a[i] = n;
    m = encode(a.slice(0, 7));
    c = encode(a.slice(7), gates);
    if (i >= 7 && (p === 0 || p === 1)) p = 0.49;
    status = "";
  }
  const url = $derived(
    "/pleat/lab/?m=" +
      m +
      "&c=" +
      c +
      "&ink=" +
      ink +
      "&v=" +
      v +
      "&t=" +
      time.toFixed(4) +
      "&p=" +
      p,
  );
  onMount(() => {
    const q = new URLSearchParams(location.search);
    function get(k: string, cap: number, fallback = 0) {
      const n = Number(q.get(k));
      return q.has(k) && Number.isInteger(n) && n >= 0 && n < cap ? n : fallback;
    }
    m = get("m", total, 41039);
    c = get("c", cuts, 479);
    ink = get("ink", 20);
    v = get("v", 10);
    if (q.has("p")) p = Math.min(1, Math.max(0, +q.get("p")! || 0));
    if (q.has("t")) time = Math.min(6.284, Math.max(0, +q.get("t")! || 0));
    let last = performance.now(),
      raf = 0;
    function tick(n: number) {
      if (play) time = (time + Math.min(70, n - last) * 0.00038) % (2 * Math.PI);
      last = n;
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  });
  async function copy() {
    play = false;
    try {
      await navigator.clipboard.writeText(location.origin + url);
      status = "Link copied";
    } catch {
      status = "Open link to share";
    }
  }
  const layers = $derived(
    [false, true].map((incoming) => ({ incoming, tr: transition(c, p, incoming) })),
  );
</script>

<svelte:head>
  <title>Pleat — Motion lab</title>
</svelte:head>
<main>
  <div class="view">
    {#each layers as { incoming, tr } (incoming)}
      <div class={["layer", { incoming }]} style:clip-path={tr.mask}>
        <div class="art" style:transform={tr.art}>
          <Cloth
            frame={{
              id: incoming ? (m + 6412923) % total : m,
              ink: incoming ? (ink + 3) % 20 : ink,
              variant: v,
              time,
              scale: 20,
              pitch: 0,
              zoom: 1,
            }}
          />
        </div>
        <h1 style:transform={tr.text} style:opacity={tr.opacity}>
          {#each (incoming ? "Weft" : "Warp").split("") as l, j (j)}
            <span style:transform={glyph(tr.reveal, j, tr.offset)}>{l}</span>
          {/each}
        </h1>
      </div>
    {/each}
  </div>
  <aside>
    <a href="/pleat/">← Pleat</a><a href="/sections/">Sections ↗</a>
    <h2>Motion lab</h2>
    <small>Motion {m + 1} &nbsp; / &nbsp; Cut {c + 1}</small>
    <label>
      Time<input
        type="range"
        min="0"
        max="6.284"
        step=".001"
        bind:value={time}
        oninput={() => (play = false)}
      />
    </label>
    <label>Transition<input type="range" min="0" max="1" step=".001" bind:value={p} /></label>
    <div>
      <button onclick={() => (play = !play)}>{play ? "Pause" : "Play"}</button>
      <button
        onclick={() => {
          m = Math.floor(Math.random() * total);
          c = Math.floor(Math.random() * cuts);
          status = "";
        }}
      >
        Shuffle
      </button><button onclick={copy}>Copy link</button>
    </div>
    {#if status}<a href={url} data-sveltekit-reload>{status} ↗</a>{/if}
    {#each [...axes, ...gates] as group, i (labels[i])}
      <label>
        {labels[i]}<select value={values[i]} onchange={(e) => change(i, +e.currentTarget.value)}>
          {#each group as name, k (name)}<option value={k}>{name}</option>{/each}
        </select>
      </label>
    {/each}
    <label>
      Ink<select bind:value={ink}>
        {#each inks as a, i (a.name)}<option value={i}>{a.name}</option>{/each}
      </select>
    </label>
  </aside>
</main>

<style>
  select {
    color: inherit;
    max-width: 100%;
  }
  main {
    display: grid;
    grid-template-columns: 1fr min(39vw, 400px);
  }
  .view {
    height: 100dvh;
    position: sticky;
    top: 0;
    overflow: hidden;
  }
  .layer,
  .art {
    position: absolute;
    inset: 0;
  }
  .layer {
    background: #1b1916;
  }
  .incoming,
  aside {
    background: #eee8db;
    color: #171511;
  }
  h1 {
    position: absolute;
    bottom: 6%;
    left: 6%;
    font-size: min(15vw, 22vh);
  }
  h1 span {
    display: inline-block;
  }
  aside {
    padding: 24px;
  }
  h2 {
    font-size: 56px;
    margin: 22px 0;
  }
  small {
    font: 12px var(--mono);
  }
  label,
  aside div {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid #17151144;
    font-size: 14px;
  }
  a {
    margin-right: 20px;
  }
  button {
    padding: 0 10px;
    background: #1b1916;
    color: #fff;
  }
  select,
  input {
    background: none;
    border: none;
    width: 57%;
  }
  @media (max-width: 730px) {
    main {
      display: block;
    }
    .view {
      z-index: 2;
      height: 42dvh;
    }
    aside {
      padding: 14px 22px;
    }
    h2 {
      margin: 8px 0;
      font-size: 40px;
    }
    label {
      scroll-margin-top: 45dvh;
    }
  }
</style>
