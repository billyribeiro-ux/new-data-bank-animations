<script lang="ts">
  import "#lib/base.css";
  import { onMount } from "svelte";
  import { plan, plans, edition, link, options, two } from "#lib/overdrive/catalog";
  import { shot } from "#lib/overdrive/motion";
  import { saveFile } from "#lib/catalog";
  import View from "#lib/overdrive/View.svelte";
  let n = $state<number | undefined>(1),
    s = $state(-1),
    time = $state(0.46),
    tilt = $state(0),
    paused = $state(false);
  const valid = $derived(n != null && Number.isInteger(n) && n > 0 && n <= plans);
  const number = $derived(valid ? n! : 1),
    pick = $derived(plan(number)),
    site = $derived(edition(pick.r, pick.id));
  const frame = $derived({
    id: shot(site.r, site.id, Math.max(0, s)),
    time,
    tilt,
    chapter: Math.max(0, s),
    seed: site.work.v,
  });
  function set(i: number) {
    n = Math.min(plans, Math.max(1, i));
  }
  async function archive() {
    const { zipSync, strToU8 } = await import("fflate");
    const { sectionHTML } = await import("#lib/sectionHTML");
    const files: Record<string, Uint8Array> = {};
    const run = site;
    for (const [i, label] of run.room.labels.entries()) {
      const url = location.origin + link(run.r, run.id, i);
      files[two(i + 1) + "-" + label.toLowerCase().replaceAll(" ", "-") + ".html"] = strToU8(
        sectionHTML({ title: run.title, label, url }),
      );
    }
    const blob = new Blob([new Uint8Array(zipSync(files, { level: 5 }))], {
      type: "application/zip",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = run.work.slug + "-" + number + ".zip";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
  function save() {
    saveFile(
      site.work.slug + "-run-" + number + ".json",
      JSON.stringify(
        {
          number,
          edition: String(site.id + 1n),
          series: site.room.key,
          url: link(site.r, site.id),
          sections: site.room.labels.map((label, i) => ({
            label,
            url: link(site.r, site.id, i),
            motion: shot(site.r, site.id, i),
          })),
        },
        null,
        2,
      ),
      "application/json",
    );
  }
  onMount(() => {
    const q = new URLSearchParams(location.search),
      v = Number(q.get("run")),
      k = Number(q.get("section"));
    if (Number.isInteger(v) && v >= 1 && v <= plans) n = v;
    if (Number.isInteger(k) && k > 0 && k <= 38) s = k - 1;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0,
      last = performance.now();
    function tick(now: number) {
      if (!paused && !media.matches) time += Math.min(50, now - last) * 0.00049;
      last = now;
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  });
</script>

<svelte:head>
  <title>Overdrive — Run finder</title>
</svelte:head>
<main>
  <div class="art"><View {frame} /></div>
  <nav>
    <a href="/overdrive/">↯ Overdrive</a><button onclick={() => (paused = !paused)}>
      {paused ? "Play" : "Pause"}
    </button><a href="/sections/">Library ↗</a>
  </nav>
  <section>
    <small>{site.room.name} / {site.work.family}</small>
    <h1>{site.work.title}</h1>
    <p>
      {options[0][site.a[0]]} · {options[1][site.a[1]]} · {options[9][site.a[9]]} ·
      {options[15][site.a[15]]} · {options[16][site.a[16]]} · {options[17][site.a[17]]}
    </p>
    <label>
      Run number <span>1 – 3,456,000,000</span>
      <input type="number" min="1" max={plans} bind:value={n} />
    </label>
    <div class="actions">
      <button disabled={number === 1} onclick={() => set(number - 1)}>← Prev</button><button
        onclick={() => set(Math.floor(Math.random() * plans) + 1)}
      >
        Shuffle
      </button><button disabled={number === plans} onclick={() => set(number + 1)}>Next →</button>
    </div>
    <select aria-label="Section" bind:value={s}>
      <option value={-1}>Full experience</option>
      {#each site.room.labels as name, i}<option value={i}>{two(i + 1)} / {name}</option>{/each}
    </select>
    <label>Camera lean <input type="range" min="-1" max="1" step=".02" bind:value={tilt} /></label>
    {#if valid}
      <div class="actions">
        <a class="open" href={link(site.r, site.id, s < 0 ? undefined : s)}>
          Open {s < 0 ? "run" : "scene"} ↗
        </a><button onclick={save}>Save links ↓</button>
      </div>
      <button class="zip" onclick={archive}>Download 38 HTML files ↓</button>
      <p class="note">Each chapter loads from this server. Keep it running during playback.</p>
    {:else}
      <p role="alert">Enter a whole number from 1 to 3,456,000,000.</p>
    {/if}
  </section>
</main>

<style>
  main {
    position: relative;
    isolation: isolate;
    background: #080a14;
    color: #fff;
    min-height: 100dvh;
    padding: 0 5vw 4vh;
  }
  .art {
    position: fixed;
    inset: 0;
    z-index: -1;
  }
  nav,
  .actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.6em;
  }
  nav {
    height: 8vh;
    border-bottom: 1px solid #ffffff66;
    font: 14px var(--mono);
  }
  nav a:first-child {
    margin-right: auto;
  }
  section {
    width: min(35vw, 480px);
    margin-top: 4vh;
  }
  small,
  label,
  select,
  button,
  .actions {
    font: clamp(12px, 1.2vw, 17px) var(--mono);
  }
  h1 {
    font:
      italic 700 clamp(38px, 5.3vw, 110px)/1 "Barlow Condensed",
      sans-serif;
    text-transform: uppercase;
    letter-spacing: -0.04em;
    margin: 0.08em 0;
  }
  p {
    margin-bottom: 3vh;
  }
  input,
  select,
  button {
    color: inherit;
    background: transparent;
    accent-color: #dfff30;
    border: 0;
  }
  label,
  select {
    display: block;
    margin: 1.8vh 0 0.5vh;
  }
  span {
    float: right;
  }
  input,
  select {
    display: block;
    width: 100%;
    padding: 8px;
    border: 1px solid #ffffff77;
  }
  input[type="number"] {
    font: 700 24px Manrope;
  }
  button,
  .open {
    padding: 9px 6px;
  }
  .open {
    color: #060a11;
    background: #dfff30;
    padding: 11px 18px;
  }
  button:disabled {
    opacity: 0.45;
  }
  @media (max-aspect-ratio: 1/1), (max-width: 780px) {
    .art {
      position: absolute;
      top: 7vh;
      width: 100%;
      height: 42vh;
      left: 0;
    }
    section {
      margin: 41vh auto 0;
      width: min(100%, 490px);
    }
    nav {
      font-size: 12px;
    }
  }
  .zip {
    margin-top: 1vh;
    color: #dfff30;
    border-bottom: 1px solid;
  }
  .note {
    font-size: 13px;
    margin-top: 0.6rem;
  }
  option {
    background: #090914;
  }
  section {
    background: #090914bb;
    padding: 1.1rem;
  }
  @media (max-width: 480px) {
    .actions {
      gap: 0;
      font-size: 11px;
    }
    button,
    .open {
      padding: 10px 4px;
    }
    label {
      font-size: 11px;
    }
  }
</style>
