<script lang="ts">
  import { onMount } from "svelte";
  import { sites, subjects, formats, address, image, pad, type Site } from "#lib/dispatch/catalog";
  import "#lib/dispatch/reader.css";
  const queue = Array.from({ length: sites.length }, (_, k) => sites[(k * 61) % sites.length]);
  const labels = [...new Set(sites.flatMap((s) => s.chapters.map((c) => c.label)))].sort();
  let text = $state(""),
    field = $state(""),
    format = $state(""),
    section = $state(""),
    limit = $state(24);
  let picks = $state<string[]>([]),
    only = $state(false),
    sheet = $state<HTMLDialogElement>(),
    selected = $state<Site>(),
    status = $state("");
  const results = $derived(
    queue.filter(
      (s) =>
        (!only || picks.some((key) => key.startsWith(address(s)))) &&
        (!field || s.field.field === field) &&
        (!format || s.format.label === format) &&
        (!section || s.chapters.some((c) => c.label === section)) &&
        [s.name, s.field.field, s.topic.subject, s.format.label]
          .join(" ")
          .toLowerCase()
          .includes(text.toLowerCase().trim()),
    ),
  );
  const part = (site: Site) => (section ? site.chapters.findIndex((c) => c.label === section) : -1);
  const records = sites.flatMap((s) =>
    s.chapters.map((c, i) => [address(s, i), s.name + " / " + c.label] as const),
  );
  const names = new Map<string, string>(records);
  function toggle(path: string) {
    picks = picks.includes(path) ? picks.filter((k) => k !== path) : [...picks, path];
    try {
      localStorage.setItem("dispatch:links", JSON.stringify(picks));
    } catch {
      status = "Saved in memory until you leave.";
    }
  }
  function reset() {
    field = "";
    format = "";
    section = "";
    text = "";
    limit = 24;
    only = false;
  }
  function exportList() {
    const rows = picks.map((path) => ({ title: names.get(path), url: location.origin + path }));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(rows, null, 2)], { type: "application/json" }),
    );
    a.download = "dispatch-sections.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  onMount(() => {
    try {
      const value = JSON.parse(localStorage.getItem("dispatch:links") ?? "[]");
      if (Array.isArray(value)) picks = value.filter((k) => names.has(k));
    } catch {
      /* Private browsing */
    }
  });
</script>

<svelte:head>
  <title>Dispatch — 1,800 websites & 43,200 sections</title>
</svelte:head>
<main class="dispatch directory" style:--ink={"#151616"} style:--paper={"#f6f5ef"}>
  <div class="line head">
    <a class="logo" href="/dispatch/"><i></i>Dispatch</a>
    <div class="row">
      <a href="/vista/" data-sveltekit-reload>Vista ↗</a><a href="/#sites" data-sveltekit-reload>
        Original 200 ↗
      </a><a href="/sections/" data-sveltekit-reload>Library ↗</a>
      <button
        class="action"
        onclick={() => {
          selected = undefined;
          sheet?.showModal();
        }}
      >
        Saved · {picks.length}
      </button>
    </div>
  </div>
  <div class="lead">
    <h1>Site index<span>.</span></h1>
    <p>1,800 sites across 30 fields.<br />Open a site or pick from 43,200 individual sections.</p>
  </div>
  <section class="filters">
    <input
      aria-label="Search websites"
      placeholder="Search names or subjects"
      bind:value={text}
      type="search"
    />
    <select aria-label="Field" bind:value={field}>
      <option value="">All fields</option>
      {#each subjects as f}<option>{f.field}</option>{/each}
    </select>
    <select aria-label="Format" bind:value={format}>
      <option value="">All formats</option>
      {#each formats as m}<option>{m.label}</option>{/each}
    </select>
    <select aria-label="Section" bind:value={section}>
      <option value="">Full sites</option>
      {#each labels as l}<option>{l}</option>{/each}
    </select>
    <button onclick={reset}>Reset ↺</button>
  </section>
  <div class="line info">
    <small aria-live="polite">
      {results.length.toLocaleString("en-US")} {section ? "sections" : "websites"}
    </small><button onclick={() => (only = !only)} aria-pressed={only}>
      {only ? "Show all" : "Saved sites only"}
    </button>
  </div>
  <div class="grid">
    {#each results.slice(0, limit) as s (s.id)}
      <article>
        <a
          class={"tile format" + s.m}
          href={address(s, part(s))}
          style:background={s.color}
          style:color={s.ink}
        >
          <figure><img src={image(s)} alt="" loading="lazy" /></figure>
          <strong>{s.name}</strong>
          {#if section}<em>{section} ↗</em>{/if}
        </a>
        <div class="line title">
          <a href={address(s)}>{s.name}</a><button
            onclick={() => {
              selected = s;
              sheet?.showModal();
            }}
          >
            24 sections +
          </button>
        </div>
        <small>{s.field.field} / {s.format.label}</small>
      </article>
    {:else}
      <p>No matches. <button onclick={reset}>Reset filters ↺</button></p>
    {/each}
  </div>
  {#if results.length > limit}
    <button class="action more" onclick={() => (limit += 24)}>Load 24 more ↓</button>
  {/if}
  <dialog bind:this={sheet}>
    <div class="line">
      <h2>{selected?.name ?? "Saved sections"}</h2>
      <button onclick={() => sheet?.close()}>Close ×</button>
    </div>
    {#if selected}
      <p>Open a section on its own or save it to your list.</p>
      {#each selected.chapters as ch, i}
        <div class="line entry">
          <a href={address(selected, i)}>{pad(i + 1)}　{ch.label} ↗</a>
          <button
            aria-label={"Save " + ch.label}
            aria-pressed={picks.includes(address(selected, i))}
            onclick={() => selected && toggle(address(selected, i))}
          >
            {picks.includes(address(selected, i)) ? "✓" : "＋"}
          </button>
        </div>
      {/each}
    {:else}
      {#if picks.length}<button class="action" onclick={exportList}>Download links ↓</button>{/if}
      {#each picks as key}
        <div class="line entry">
          <a href={key}>{names.get(key)} ↗</a><button
            aria-label="Remove"
            onclick={() => toggle(key)}
          >
            −
          </button>
        </div>
      {:else}
        <p>Choose “24 sections” under a cover and use ＋ to collect individual pages here.</p>
      {/each}
    {/if}
    {status}
  </dialog>
</main>

<style>
  .directory {
    overflow: auto;
    padding: 0 3.5vw 64px;
  }
  .head {
    height: 83px;
    border-bottom: 1px solid #19191b40;
  }
  .head .logo {
    font-size: 30px;
  }
  .head .row a {
    border: none;
    font-size: 14px;
  }
  .lead {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 24px;
    padding: 5vh 0;
  }
  .lead h1 {
    font: 500 clamp(68px, 10vw, 184px)/0.96 "Instrument Serif";
    letter-spacing: -0.055em;
  }
  .lead span {
    color: #f45628;
  }
  .lead p {
    max-width: 400px;
    font-size: clamp(14px, 1.5vw, 25px);
    letter-spacing: -0.03em;
  }
  .filters {
    display: grid;
    grid-template-columns: 1.6fr repeat(3, 1fr) auto;
    gap: 8px;
  }
  .filters select,
  .filters input,
  .filters button {
    border: 1px solid #19191b44;
    padding: 14px;
    border-radius: 7px;
    min-width: 0;
  }
  .filters input {
    background: white;
    cursor: text;
  }
  .info {
    padding: 25px 0 16px;
  }
  .info button {
    padding: 7px 12px;
    font-size: 13px;
    border-radius: 2em;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 40px 18px;
  }
  .tile {
    display: flex;
    position: relative;
    isolation: isolate;
    overflow: hidden;
    aspect-ratio: 1.35;
    container-type: inline-size;
    align-items: center;
    justify-content: center;
    border-radius: 4px;
  }
  .tile figure {
    position: absolute;
    inset: 0;
    z-index: -1;
  }
  .tile img {
    transition: transform 1.1s cubic-bezier(0.15, 0.65, 0.23, 1);
  }
  .tile:hover {
    opacity: 1;
  }
  .tile:hover img {
    transform: scale(1.12);
  }
  .tile strong {
    font: normal 11cqw/0.93 "Instrument Serif";
    text-align: center;
    letter-spacing: -0.04em;
    padding: 6%;
    overflow-wrap: anywhere;
  }
  .tile em {
    position: absolute;
    bottom: 12px;
    left: 12px;
    background: #fffaf2;
    color: #111;
    padding: 6px 12px;
    border-radius: 1.5em;
    font-style: normal;
    font-size: 13px;
  }
  .format0 {
    justify-content: flex-start;
  }
  .format0 figure {
    left: 50%;
  }
  .format0 strong {
    font-size: 9cqw;
    width: 50%;
    padding: 4%;
    text-align: left;
  }
  .format1 figure {
    inset: 10% 24%;
    transform: rotate(-12deg);
    box-shadow: 0 15px 24px #0003;
  }
  .format1 strong {
    font: 400 10cqw/0.9 "Archivo Black";
    color: white;
    mix-blend-mode: difference;
    text-transform: uppercase;
  }
  .format2,
  .format5 {
    background: #111 !important;
  }
  .format2 img,
  .format5 img {
    opacity: 0.72;
  }
  .format2 strong {
    font: 400 9cqw/1 "Bodoni Moda";
    color: white;
    text-shadow: 0 2px 8px #0005;
  }
  .format3 figure {
    inset: 9% 7% 22% 23%;
    border: 5px solid white;
    transform: rotate(6deg);
  }
  .format3 strong {
    align-self: end;
    font: 600 9cqw/0.93 "Space Grotesk";
  }
  .format4 figure {
    inset: 6% 27% 32%;
    border-radius: 50%;
  }
  .format4 strong {
    align-self: end;
    font: 800 7cqw/1 Manrope;
  }
  .format5 strong {
    color: white;
    font: 700 14cqw/0.94 "Barlow Condensed";
    text-transform: uppercase;
  }
  .title {
    margin: 13px 0 4px;
  }
  .title a {
    font-weight: 800;
    letter-spacing: -0.04em;
    font-size: clamp(16px, 1.4vw, 26px);
  }
  .title button {
    white-space: nowrap;
    font-size: 13px;
  }
  article small {
    color: #5c5b55;
  }
  .more {
    display: block !important;
    margin: 48px auto;
  }
  dialog {
    width: min(550px, 94vw);
    padding: 24px;
    border-radius: 10px;
    background: #f6f5ef;
    max-height: 80dvh;
    border: none;
  }
  dialog::backdrop {
    background: #12121299;
    backdrop-filter: blur(9px);
  }
  dialog p,
  dialog h2 {
    margin: 18px 0;
  }
  .entry {
    border-top: 1px solid #aaa;
    padding: 6px 0;
  }
  .entry button {
    border-radius: 100%;
    width: 32px;
    height: 32px;
  }
  @media (max-width: 890px) {
    .grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .filters {
      grid-template-columns: 1fr 1fr;
    }
    .filters input {
      grid-column: 1/-1;
    }
    .head .row a {
      display: none;
    }
    .lead {
      align-items: start;
      flex-direction: column;
      gap: 12px;
    }
    .filters select,
    .filters input,
    .filters button {
      padding: 10px;
      font-size: 14px;
    }
  }
  @media (max-width: 570px) {
    .grid {
      grid-template-columns: 1fr;
      gap: 24px;
    }
    .lead {
      padding: 22px 0;
    }
    .head {
      height: 64px;
    }
    .head .logo {
      font-size: 22px;
    }
    .head .action {
      font-size: 12px;
      padding: 8px 12px;
      min-height: 34px;
    }
  }
</style>
