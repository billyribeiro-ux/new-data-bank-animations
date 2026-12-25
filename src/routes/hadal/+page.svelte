<script lang="ts">
  import "#lib/base.css";
  import { onMount } from "svelte";
  import {
    works,
    options,
    edition,
    link,
    index,
    address,
    sample,
    labels,
    families,
    lights,
    currents,
    sites,
    briefs,
  } from "#lib/hadal/catalog";
  const filters = ["Light", "Form", "Current", "Shoal", "Site", "Mission"];
  let search = $state(""),
    family = $state(-1),
    choices = $state(options.map(() => -1)),
    section = $state(-1),
    ready = $state(false);
  onMount(() => {
    ready = true;
  });
  const entries = $derived(
    works
      .map((_, i) => (i % 24) * 10 + (((i % 24) + Math.floor(i / 24)) % 10))
      .filter(
        (d) =>
          (family < 0 || Math.floor(d / 10) === family) &&
          works[d].name.toLowerCase().includes(search.trim().toLowerCase()),
      )
      .map((d) => ({
        d,
        e: edition(
          index(
            d,
            address(sample(d)).map((v, j) => (choices[j] < 0 ? v : choices[j])),
          ),
        ),
      })),
  );
</script>

<svelte:head>
  <title>Hadal — The abyssal archive</title>
</svelte:head>
<main class="depot" data-ready={ready}>
  <nav>
    <a href="/sections/?bank=hadal">Sections ↗</a><a href="/sidera/">Sidera ↗</a><a href="/prism/">
      Prism ↗
    </a><a href="/#sites">Originals ↗</a><a href="/hadal/lab/">Motion lab ↗</a>
  </nav>
  <div class="introline">
    <h1><i>◉</i> Hadal</h1>
    <p>
      An imaginary ocean of 240 creatures. Take a dive, follow a specimen and record your encounter.
    </p>
  </div>
  <div class="filters" inert={!ready}>
    <input type="search" aria-label="Search" placeholder="Find a specimen" bind:value={search} />
    <select aria-label="Family" bind:value={family}>
      <option value={-1}>Family</option>
      {#each families as label, i (label)}<option value={i}>{label}</option>{/each}
    </select>
    {#each options as opts, j (filters[j])}
      <select aria-label={filters[j]} bind:value={choices[j]}>
        <option value={-1}>{filters[j]}</option>
        {#each opts as label, i (label)}<option value={i}>{label}</option>{/each}
      </select>
    {/each}
    <select aria-label="Section" bind:value={section}>
      <option value={-1}>Full site</option>
      {#each labels as label, i (label)}<option value={i}>{label}</option>{/each}
    </select>
    <button
      onclick={() => {
        choices = options.map(() => -1);
        family = section = -1;
        search = "";
      }}
    >
      Reset
    </button>
  </div>
  <div class="count">{entries.length} dives / Images show the original expeditions</div>
  <div class="grid">
    {#each entries as { d, e } (d)}
      <a href={link(e.id, section < 0 ? undefined : section)} data-sveltekit-reload>
        <figure>
          <img
            loading="lazy"
            width="768"
            height="480"
            src={"/hadal/" + d + ".webp"}
            alt=""
          /><small>{e.work.family} / {d + 1}</small>
        </figure>
        <strong>{e.work.name}<span>↗</span></strong>
        <div>{lights[e.light].name} · {currents[e.flow]} · {sites[e.site]}</div>
        <small>{briefs[e.mission].name} · № {e.id + 1}</small>
      </a>
    {:else}
      <p>No dives found. Try another name or reset the filters.</p>
    {/each}
  </div>
</main>

<style>
  .depot {
    background: #020d18;
    color: #effeff;
    min-height: 100dvh;
    padding: 0 4vw 7vh;
  }
  nav,
  .introline,
  strong {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 2vw;
  }
  nav {
    font-size: 14px;
    border-bottom: 1px solid #fff4;
    padding: 8px 0;
  }
  nav a:last-child {
    margin-left: auto;
    color: #7ef4dd;
  }
  .introline {
    justify-content: space-between;
    padding: 5vh 0;
  }
  h1 {
    font: 400 min(13vw, 171px)/0.95 var(--serif);
    letter-spacing: -0.03em;
    text-transform: uppercase;
  }
  h1 i {
    font: normal 0.68em Manrope;
    letter-spacing: -0.06em;
    color: #7ef4dd;
  }
  p {
    max-width: 31ch;
  }
  .filters {
    display: grid;
    grid-template-columns: 1.4fr repeat(8, 1fr) 0.6fr;
    gap: 5px;
    border-block: 1px solid #fff4;
    padding: 12px 0;
  }
  .filters > * {
    width: 100%;
    color: inherit;
    max-width: none;
    background: #0d2432;
    border: 0;
    border-radius: 0;
    font: 14px Manrope;
    padding: 5px;
  }
  .filters button {
    background: #7ef4dd;
    color: #020d18;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(335px, 100%), 1fr));
    gap: 34px 22px;
  }
  .grid a {
    display: block;
  }
  figure {
    position: relative;
    overflow: hidden;
  }
  img {
    width: 100%;
    height: auto;
  }
  figure small {
    position: absolute;
    top: 16px;
    left: 16px;
    background: #020d18;
    color: #7ef4dd;
    padding: 4px 10px;
  }
  strong {
    font: 400 42px var(--serif);
    text-transform: uppercase;
    justify-content: space-between;
    line-height: 1.4;
  }
  strong span {
    font: 24px Manrope;
  }
  small,
  .count {
    font: 12px var(--mono);
    color: #bbd7dd;
  }
  .count {
    padding: 18px 0;
  }
  @media (prefers-reduced-motion: no-preference) {
    img {
      transition: transform 0.8s;
    }
    a:hover img {
      transform: scale(1.1);
    }
  }
  @media (max-width: 1150px) {
    .filters {
      grid-template-columns: repeat(4, 1fr);
    }
  }
  @media (max-width: 680px) {
    nav {
      font-size: 12px;
      gap: 3vw;
    }
    .filters {
      grid-template-columns: repeat(2, 1fr);
    }
    .introline {
      padding: 3vh 0;
    }
    h1 {
      font-size: 17vw;
    }
  }
</style>
