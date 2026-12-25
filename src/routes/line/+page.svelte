<script lang="ts">
  import "#lib/base.css";
  import { onMount } from "svelte";
  import {
    cities,
    labels,
    sample,
    index,
    link,
    address,
    stock,
    routes,
    skies,
    guides,
    regions,
    two,
  } from "#lib/line/atlas";
  let ready = $state(false),
    search = $state(""),
    region = $state(-1),
    line = $state(-1),
    train = $state(-1),
    light = $state(-1),
    guide = $state(-1),
    section = $state(-1);
  onMount(() => {
    ready = true;
  });
  const order = Array.from(
    { length: 240 },
    (_, n) => (n % 24) * 10 + (((n % 24) + Math.floor(n / 24)) % 10),
  );
  function choose(d: number) {
    const a = address(sample(d));
    return index(
      d,
      line < 0 ? a.line : line,
      train < 0 ? a.train : train,
      light < 0 ? a.light : light,
      guide < 0 ? a.guide : guide,
    );
  }
  const entries = $derived(
    order
      .filter(
        (d) =>
          (region < 0 || cities[d].land === region) &&
          [cities[d].name, cities[d].region, ...cities[d].stops]
            .join(" ")
            .toLowerCase()
            .includes(search.trim().toLowerCase()),
      )
      .map((d) => ({ d, id: choose(d), a: address(choose(d)), city: cities[d] })),
  );
</script>

<svelte:head>
  <title>Nightline — Railway atlas</title>
</svelte:head>
<main class="depot" data-ready={ready}>
  <nav>
    <a href="/prism/">Prism ↗</a><a href="/sections/">Sections ↗</a><a href="/pleat/">Pleat ↗</a><a
      href="/#sites"
    >
      Originals ↗
    </a><a href="/line/lab/">Motion lab ↗</a>
  </nav>
  <div class="introline">
    <h1><i>❯❯</i> Nightline</h1>
    <p>Fictional rail journeys through 240 cities. Build a trip and take home a print.</p>
  </div>
  <div class="filters" inert={!ready}>
    <input
      type="search"
      placeholder="Find a city or station"
      aria-label="Search"
      bind:value={search}
    />
    <select aria-label="Region" bind:value={region}>
      <option value={-1}>All regions</option>
      {#each regions as n, i (n)}<option value={i}>{n}</option>{/each}
    </select>
    <select aria-label="Route" bind:value={line}>
      <option value={-1}>Route</option>
      {#each routes as n, i (n)}<option value={i}>{n}</option>{/each}
    </select>
    <select aria-label="Train" bind:value={train}>
      <option value={-1}>Train</option>
      {#each stock as n, i (n)}<option value={i}>{n}</option>{/each}
    </select>
    <select aria-label="Sky" bind:value={light}>
      <option value={-1}>Sky</option>
      {#each skies as n, i (n.name)}<option value={i}>{n.name}</option>{/each}
    </select>
    <select aria-label="Guide" bind:value={guide}>
      <option value={-1}>Guide</option>
      {#each guides as n, i (n.name)}<option value={i}>{n.name}</option>{/each}
    </select>
    <select aria-label="Open" bind:value={section}>
      <option value={-1}>Full journey</option>
      {#each labels as n, i (n)}<option value={i}>{n} only</option>{/each}
    </select>
    <button
      onclick={() => {
        search = "";
        region = line = train = light = guide = section = -1;
      }}
    >
      Reset
    </button>
  </div>
  <div class="count">{entries.length} cities / Covers show the original journeys</div>
  <div class="grid">
    {#each entries as { city, d, a, id } (d)}
      <a href={link(id, section >= 0 ? section : undefined)} data-sveltekit-reload>
        <figure>
          <img loading="lazy" width="768" height="480" src={"/line/" + d + ".webp"} alt="" /><small>
            NL {two(d + 1)} &nbsp; {city.region}
          </small>
        </figure>
        <strong>{city.name}<span>↗</span></strong>
        <div>{routes[a.line]} / {stock[a.train]}</div>
        <small>{skies[a.light].name} · {guides[a.guide].name} · #{id + 1}</small>
      </a>
    {:else}
      <p>No trains found. Try another city or reset the filters.</p>
    {/each}
  </div>
</main>

<style>
  .depot {
    background: #101529;
    color: #fff1d7;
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
    color: #ffcd72;
  }
  .introline {
    justify-content: space-between;
    padding: 5vh 0;
  }
  h1 {
    font: 700 min(15vw, 196px)/0.95 "Barlow Condensed";
    letter-spacing: -0.03em;
    text-transform: uppercase;
  }
  h1 i {
    font: normal 0.68em Manrope;
    letter-spacing: -0.29em;
    color: #ffbd49;
  }
  p {
    max-width: 31ch;
  }
  .filters {
    display: grid;
    grid-template-columns: 1.4fr repeat(6, 1fr) 0.6fr;
    gap: 5px;
    border-block: 1px solid #fff4;
    padding: 12px 0;
  }
  .filters > * {
    width: 100%;
    color: inherit;
    max-width: none;
    background: #20263b;
    border: 0;
    border-radius: 0;
    font: 14px Manrope;
    padding: 5px;
  }
  .filters button {
    background: #ffbd49;
    color: #101529;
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
    background: #101529;
    color: #ffcf70;
    padding: 4px 10px;
  }
  strong {
    font: 700 44px "Barlow Condensed";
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
    color: #ffdea2;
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
