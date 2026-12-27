<script lang="ts">
  import "#lib/base.css";
  import { onMount } from "svelte";
  import { plan, plans, trail, trails, edition, link, options, two } from "#lib/wildlight/catalog";
  import { template } from "#lib/wildlight/book";
  import { shot } from "#lib/wildlight/motion";
  import { saveFile } from "#lib/catalog";
  import View from "#lib/wildlight/View.svelte";
  let n = $state<number | undefined>(1),
    s = $state(-1),
    time = $state(0.46),
    tilt = $state(0),
    paused = $state(false);
  let stored = $state(false);
  const limit = $derived(stored ? trails : plans);
  const valid = $derived(n != null && Number.isInteger(n) && n > 0 && n <= limit);
  const number = $derived(valid ? n! : 1),
    pick = $derived(stored ? trail(number) : plan(number)),
    site = $derived(edition(pick.r, pick.id));
  const frame = $derived({
    id: shot(site.r, site.id, Math.max(0, s)),
    time,
    tilt,
    chapter: Math.max(0, s),
    seed: site.work.v,
  });
  function set(i: number) {
    n = Math.min(limit, Math.max(1, i));
  }
  let message = $state("");
  async function archive() {
    const code = stored ? "T" : "P";
    const chosen = number,
      fragment = site;
    try {
      const { zipSync, strToU8 } = await import("fflate");
      const res = await fetch("/wildlight/player.js");
      if (!res.ok) throw Error();
      const files: Record<string, Uint8Array> = {
        "player.js": new Uint8Array(await res.arrayBuffer()),
      };
      const make = (s: number) => strToU8(template(fragment.r, fragment.d, s).join(code + chosen));
      files["index.html"] = make(-1);
      fragment.room.labels.forEach((name, i) => {
        files[two(i + 1) + "-" + name.toLowerCase().replaceAll(" ", "-") + ".html"] = make(i);
      });
      const blob = new Blob([new Uint8Array(zipSync(files, { level: 6 }))], {
        type: "application/zip",
      });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = fragment.work.slug + "-" + chosen + ".zip";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      message = "Unzip and open index.html to play offline.";
    } catch {
      message = "Download unavailable. Check your connection and try again.";
    }
  }
  function save() {
    saveFile(
      site.work.slug + (stored ? "-trail-" : "-piece-") + number + ".json",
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
      v = Number(q.get("trail") ?? q.get("piece")),
      k = Number(q.get("section"));
    stored = q.has("trail");
    if (Number.isInteger(v) && v >= 1 && v <= (stored ? trails : plans)) n = v;
    if (Number.isInteger(k) && k > 0 && k <= 42) s = k - 1;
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
  <title>Wildlight — Trail finder</title>
</svelte:head>
<main>
  <div class="art"><View {frame} /></div>
  <nav>
    <a href="/wildlight/">◇ Wildlight</a><button onclick={() => (paused = !paused)}>
      {paused ? "Play" : "Pause"}
    </button><a href="/sections/">Library ↗</a>
  </nav>
  <section>
    <small>{site.room.name} / {site.work.family}</small>
    <h1>{site.work.title}</h1>
    <p>
      {options[0][site.a[0]]} · {options[1][site.a[1]]} · {options[9][site.a[9]]} ·
      {options[15][site.a[15]]} · {options[16][site.a[16]]} · {options[17][site.a[17]]} ·
      {options[18][site.a[18]]} · {options[19][site.a[19]]} · {options[20][site.a[20]]} ·
      {options[21][site.a[21]]}
    </p>
    <label>
      <input
        type="checkbox"
        bind:checked={stored}
        onchange={() => {
          n = 1;
          message = "";
        }}
      />
      Saved trails
    </label><label>
      {stored ? "Trail" : "Piece"} number <span>1 – {limit.toLocaleString("en-US")}</span>
      <input type="number" min="1" max={limit} bind:value={n} />
    </label>
    <div class="actions">
      <button disabled={number === 1} onclick={() => set(number - 1)}>← Prev</button><button
        onclick={() => set(Math.floor(Math.random() * limit) + 1)}
      >
        Shuffle
      </button><button disabled={number === limit} onclick={() => set(number + 1)}>Next →</button>
    </div>
    <select aria-label="Section" bind:value={s}>
      <option value={-1}>Full experience</option>
      {#each site.room.labels as name, i}<option value={i}>{two(i + 1)} / {name}</option>{/each}
    </select>
    <label>Pan view <input type="range" min="-1" max="1" step=".02" bind:value={tilt} /></label>
    {#if valid}
      <div class="actions">
        <a class="open" href={link(site.r, site.id, s < 0 ? undefined : s)}>
          Open {s < 0 ? "piece" : "scene"} ↗
        </a><button onclick={save}>Save links ↓</button>
      </div>
      {#if stored}
        <a
          class="play"
          data-sveltekit-reload
          href={"/wildlight/trail/" + number + "/" + (s >= 0 ? s + 1 + "/" : "")}
        >
          Play saved trail ↗
        </a>
      {/if}<button class="zip" onclick={archive}>Download offline set ↓</button>
      <p class="note" aria-live="polite">
        {message || "Includes a full scroll piece, 42 separate chapters and their offline player."}
      </p>
    {:else}
      <p role="alert">Enter a whole number from 1 to {limit.toLocaleString("en-US")}.</p>
    {/if}
  </section>
</main>

<style>
  main {
    position: relative;
    isolation: isolate;
    background: #eee8e4;
    color: #332333;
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
    border-bottom: 1px solid #35243455;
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
      italic 400 clamp(38px, 5.3vw, 110px)/1 var(--serif),
      sans-serif;
    text-transform: none;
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
    accent-color: #743451;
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
    border: 1px solid #35243477;
  }
  input[type="number"] {
    font: 700 24px Manrope;
  }
  button,
  .open {
    padding: 9px 6px;
  }
  .open {
    color: #ffffff;
    background: #743451;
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
    color: #743451;
    border-bottom: 1px solid;
  }
  .note {
    font-size: 13px;
    margin-top: 0.6rem;
  }
  option {
    background: #fffefa;
  }
  section {
    background: #faf9f1e3;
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
  .art:after {
    content: "";
    position: absolute;
    inset: 0;
    background:
      linear-gradient(90deg, #091729ef, transparent 72%),
      linear-gradient(#09172988, transparent 23%);
  }
  main {
    color: #fffaed;
  }
  select option {
    color: #151b26;
  }
  section button,
  .open {
    background: #ffe9ba;
    color: #102236;
  }
  select,
  input {
    border-color: #fff9;
    accent-color: #ffcd8c;
  }
  @media (max-width: 800px) {
    .art:after {
      background: #04162abf;
    }
  }
  main {
    background: #091729;
  }
  section {
    background: #091729d9;
  }
  .zip {
    color: #132331;
  }
  @media (max-aspect-ratio: 1/1), (max-width: 780px) {
    .art:after {
      background: none;
    }
    section {
      background: #091729;
    }
  }
  input[type="checkbox"] {
    display: inline-block;
    width: auto;
    margin-right: 8px;
  }
  .play {
    display: block;
    margin: 1rem 0;
    text-decoration: underline;
  }
  .open {
    font: 600 14px Manrope;
  }
</style>
