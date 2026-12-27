<script lang="ts">
  import "#lib/base.css";
  import { onMount } from "svelte";
  import { untrack } from "svelte";
  type Catalog = Pick<
    typeof import("./afterlight/catalog"),
    "worlds" | "options" | "edition" | "link" | "index" | "address" | "sample" | "inks" | "titles"
  >;
  let {
    catalog,
    label,
    path,
    data,
    intro,
  }: { catalog: Catalog; label: string; path: string; data: { r: number }; intro: string } =
    $props();
  const { worlds, options, edition, link, index, address, sample, inks, titles } = untrack(
    () => catalog,
  );
  const r = $derived(data.r),
    room = $derived(worlds[r]),
    works = $derived(room.works),
    labels = $derived(room.labels),
    families = $derived(room.groups);
  const filters = titles;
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
          works[d].title.toLowerCase().includes(search.trim().toLowerCase()),
      )
      .map((d) => ({
        d,
        e: edition(
          r,
          index(
            d,
            address(sample(r, d)).map((v, j) => (choices[j] < 0 ? v : choices[j])),
          ),
        ),
      })),
  );
</script>

<svelte:head>
  <title>{room.name} — {label}</title>
</svelte:head>
<main class="depot" data-ready={ready}>
  <nav>
    <a href={path}>↯ {label}</a><a href={"/sections/?bank=" + room.key}>Sections ↗</a><a
      href={path + "lab/"}
    >
      Motion lab ↗
    </a>
  </nav>
  <div class="introline">
    <h1>{room.name}</h1>
    <p>{room.subject}. Explore 240 studies, {intro}.</p>
  </div>
  <div class="filters" style:--columns={options.length + 2} inert={!ready}>
    <input type="search" aria-label="Search" placeholder="Find a study" bind:value={search} />
    <select aria-label="Class" bind:value={family}>
      <option value={-1}>Class</option>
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
  <div class="count">{entries.length} studies / Covers show the default editions</div>
  <div class="grid">
    {#each entries as { d, e } (d)}
      <a href={link(r, e.id, section < 0 ? undefined : section)} data-sveltekit-reload>
        <figure>
          <img
            loading="lazy"
            width="768"
            height="480"
            src={path + (r * 240 + d) + ".webp"}
            alt=""
          /><small>{e.work.family} / {d + 1}</small>
        </figure>
        <strong>{e.work.title}<span>↗</span></strong>
        <div>{inks[e.a[0]].name} · {options[9][e.a[9]]} · {options[8][e.a[8]]}</div>
        <small>{options[options.length - 1][e.a[options.length - 1]]} · № {e.id + 1n}</small>
      </a>
    {:else}
      <p>No studies found. Try another name or reset the filters.</p>
    {/each}
  </div>
</main>

<style>
  .depot {
    background: #111115;
    color: #fff7ed;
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
    color: #ffcb87;
  }
  .introline {
    justify-content: space-between;
    padding: 5vh 0;
  }
  h1 {
    font: 400 min(12vw, 154px)/0.95 var(--serif);
    letter-spacing: -0.03em;
    text-transform: none;
  }

  p {
    max-width: 31ch;
  }
  .filters {
    display: grid;
    grid-template-columns: 1.4fr repeat(var(--columns), minmax(0, 1fr)) 0.6fr;
    gap: 5px;
    border-block: 1px solid #fff4;
    padding: 12px 0;
  }
  .filters > * {
    width: 100%;
    color: inherit;
    max-width: none;
    background: #27272f;
    border: 0;
    border-radius: 0;
    font: 14px Manrope;
    padding: 5px;
  }
  .filters button {
    background: #ffcb87;
    color: #111115;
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
    background: #111115;
    color: #ffcb87;
    padding: 4px 10px;
  }
  strong {
    font: italic 400 46px var(--serif);
    text-transform: none;
    justify-content: space-between;
    line-height: 1.4;
  }
  strong span {
    font: 24px Manrope;
  }
  small,
  .count {
    font: 12px var(--mono);
    color: #cccadb;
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
  @media (max-width: 1310px) {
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
