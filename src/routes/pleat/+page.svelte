<script lang="ts">
  import { onMount } from "svelte";
  let ready = $state(false);
  onMount(() => {
    ready = true;
  });
  import "#lib/base.css";
  import {
    designs,
    inks,
    prints,
    pieces,
    link,
    index,
    sample,
    edition,
    chapters,
    families,
    serial,
  } from "#lib/pleat/collection";
  let q = $state(""),
    ink = $state(-1),
    pattern = $state(-1),
    piece = $state(-1),
    s = $state(-1),
    f = $state(-1);
  const list = designs.map((_, i) => (i % 21) * 10 + (((i % 21) + Math.floor(i / 21)) % 10));
  const filtered = $derived(
    list.filter(
      (i) =>
        (f === -1 || designs[i].form === f) &&
        (designs[i].name + " " + designs[i].family).toLowerCase().includes(q.trim().toLowerCase()),
    ),
  );
  function id(d: number) {
    const def = edition(sample(d));
    return index(
      d,
      ink < 0 ? def.ink : ink,
      pattern < 0 ? def.pattern : pattern,
      piece < 0 ? def.piece : piece,
    );
  }
  const results = $derived(filtered.map((i) => edition(id(i))));
</script>

<svelte:head>
  <title>Pleat — Textile studies</title>
</svelte:head>
<main class="gallery" data-ready={ready}>
  <nav>
    <a href="/line/">Nightline ↗</a><a href="/sections/">Section library ↗</a><a href="/relief/">
      Relief ↗
    </a><a href="/#sites">Originals ↗</a><a href="/pleat/lab/">Motion lab ↗</a>
  </nav>
  <div class="title">
    <h1>Pleat<i>✳</i></h1>
    <p>
      210 kinetic textile studies.<br />Choose an ink, print and object to open a custom edition.
    </p>
  </div>
  <div class="filters" inert={!ready}>
    <input type="search" bind:value={q} aria-label="Find design" placeholder="Find a design" />
    <select bind:value={f} aria-label="Form">
      <option value={-1}>All forms</option>
      {#each families as name, i (name)}<option value={i}>{name}</option>{/each}
    </select>
    <select aria-label="Ink" bind:value={ink}>
      <option value={-1}>Artist’s ink</option>
      {#each inks as a, i (a.name)}<option value={i}>{a.name}</option>{/each}
    </select>
    <select aria-label="Print" bind:value={pattern}>
      <option value={-1}>Artist’s print</option>
      {#each prints as name, i (name)}<option value={i}>{name}</option>{/each}
    </select>
    <select aria-label="Piece" bind:value={piece}>
      <option value={-1}>Artist’s object</option>
      {#each pieces as a, i (a.name)}<option value={i}>{a.name}</option>{/each}
    </select>
    <select aria-label="Open" bind:value={s}>
      <option value={-1}>Full edition</option>
      {#each chapters as name, i (name)}<option value={i}>{name} only</option>{/each}
    </select>
    <button
      onclick={() => {
        q = "";
        f = ink = pattern = piece = s = -1;
      }}
    >
      Reset
    </button>
  </div>
  <div class="count">
    {filtered.length} designs &nbsp; / &nbsp; Thumbnails show the original inks
  </div>
  <div class="grid">
    {#each results as e (e.d)}
      <a href={link(e.id, s < 0 ? undefined : s)} data-sveltekit-reload>
        <div>
          <img
            loading="lazy"
            src={"/pleat/" + e.d + ".webp"}
            width="500"
            height="500"
            alt=""
          /><small>{serial(e.id)}</small>
        </div>
        <strong>{e.design.name} <i style:background={e.color.colors[0]}></i></strong><span>
          {e.color.name} / {prints[e.pattern]} / {e.product.name}
        </span>
      </a>
    {:else}
      <p>No designs found. Try another name or reset the filters.</p>
    {/each}
  </div>
</main>

<style>
  select {
    color: inherit;
    max-width: 100%;
  }
  .gallery {
    background: #f5f0e5;
    color: #171714;
    min-height: 100dvh;
    padding: 0 4vw 8vh;
  }
  nav,
  .title,
  .filters,
  strong {
    display: flex;
    align-items: center;
    gap: 2vw;
    flex-wrap: wrap;
  }
  nav {
    border-bottom: 1px solid;
    padding: 1vh 0;
    font-size: 14px;
  }
  nav a:last-child {
    margin-left: auto;
  }
  .title {
    padding: 4vh 0 6vh;
    justify-content: space-between;
    align-items: end;
  }
  h1 {
    font: 400 clamp(105px, 14vw, 240px)/0.9 var(--serif);
    letter-spacing: -0.065em;
  }
  h1 i {
    color: #f04820;
    vertical-align: top;
    font: normal 0.36em Manrope;
  }
  p {
    max-width: 32ch;
  }
  .filters {
    gap: 8px;
    border-block: 1px solid;
    padding: 10px 0;
  }
  .filters > * {
    font-size: 14px;
    border: none;
    background: none;
    flex: 1 1 110px;
    max-width: 100%;
    padding: 0 4px;
  }
  input {
    width: 160px;
  }
  button {
    text-decoration: underline;
  }
  .count {
    font: 12px var(--mono);
    margin: 20px 0;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(255px, 100%), 1fr));
    gap: 38px 1.7vw;
  }
  .grid a {
    display: block;
  }
  .grid a > div {
    position: relative;
    background: #1b1a18;
    overflow: hidden;
  }
  small {
    position: absolute;
    top: 14px;
    left: 14px;
    color: white;
    font: 12px var(--mono);
  }
  img {
    width: 100%;
    height: auto;
    transition: transform 900ms cubic-bezier(0.2, 0.7, 0.1, 1);
  }
  @media (prefers-reduced-motion: no-preference) {
    a:hover img {
      transform: scale(1.13) rotate(7deg);
    }
  }
  strong {
    justify-content: space-between;
    font: 40px var(--serif);
    letter-spacing: -0.04em;
    margin: 5px 0;
  }
  strong i {
    width: 16px;
    height: 16px;
    border-radius: 100%;
  }
  span {
    font: 13px var(--mono);
  }
  @media (max-width: 560px) {
    nav {
      justify-content: space-between;
      font-size: 12px;
    }
    nav a:last-child {
      margin: 0;
    }
    .filters > * {
      flex-basis: 42%;
    }
    .title {
      padding: 22px 0;
    }
  }
</style>
