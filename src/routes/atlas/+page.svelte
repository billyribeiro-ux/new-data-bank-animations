<script lang="ts">
  import "#lib/base.css";
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { catalog, formats, graphic, address } from "#lib/atlas/books";
  import { categories } from "#lib/atlas/subjects";
  import { palettes } from "#lib/atlas/score";
  import Surface from "#lib/atlas/Surface.svelte";
  const all = catalog.map((_, i) => catalog[(i * 221) % catalog.length]);
  let query = $state(""),
    sector = $state(""),
    format = $state(""),
    start = $state(0);
  const results = $derived(
    all.filter(
      ({ title, subject, format: f }) =>
        (!sector || subject.category === sector) &&
        (!format || f.name === format) &&
        [title, subject.category, ...subject.motifs, f.output]
          .join(" ")
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    ),
  );
  const count = 20;
  function update(offset = 0) {
    start = Math.max(0, offset);
    const params = new URLSearchParams({ q: query, sector, format, start: String(start) });
    void goto("?" + params.toString(), { replace: true, shallow: true, state: page.state });
  }
  onMount(() => {
    const p = new URLSearchParams(location.search);
    query = p.get("q") ?? "";
    sector = categories.find((x) => x === p.get("sector")) ?? "";
    format = formats.find((x) => x.name === p.get("format"))?.name ?? "";
    const n = Number(p.get("start"));
    if (n > 0 && Number.isInteger(n) && n < results.length) start = n;
  });
</script>

<svelte:head>
  <title>Atlas — 4,000 interactive editions</title>
</svelte:head>
<main class="directory">
  <nav>
    <a href="/cinema/">Kinoscope ↗</a><a href="/#sites">← Originals</a><a href="/motion/">
      Motion library
    </a><a href="/motion/composer/">Composer ↗</a>
  </nav>
  <div class="banner">
    <h1>Atlas<span>✳</span></h1>
    <p>4,000 interactive editions<br />20 formats × 200 subjects</p>
  </div>
  <div class="controls">
    <input
      aria-label="Search editions"
      type="search"
      placeholder="Find a subject or output"
      value={query}
      oninput={(e) => {
        query = e.currentTarget.value;
        update();
      }}
    />
    <select
      aria-label="Category"
      value={sector}
      onchange={(e) => {
        sector = e.currentTarget.value;
        update();
      }}
    >
      <option value="">All categories</option>
      {#each categories as item (item)}<option>{item}</option>{/each}
    </select>
    <select
      aria-label="Format"
      value={format}
      onchange={(e) => {
        format = e.currentTarget.value;
        update();
      }}
    >
      <option value="">All formats</option>
      {#each formats as f (f.name)}<option>{f.name}</option>{/each}
    </select>
    <button
      onclick={() => {
        query = sector = format = "";
        update();
      }}
    >
      Clear
    </button>
  </div>
  <div class="paging">
    <span>
      {results.length ? start + 1 : 0}–{Math.min(start + count, results.length)} / {results.length}
    </span>
    <button aria-label="Previous page" disabled={!start} onclick={() => update(start - count)}>
      ←
    </button>
    <button
      aria-label="Next page"
      disabled={start + count >= results.length}
      onclick={() => update(start + count)}
    >
      →
    </button>
  </div>
  <div class="covers">
    {#each results.slice(start, start + count) as book (book.id)}
      <a href={address(book)}>
        <div style:background={palettes[book.palette][0]}>
          <Surface
            id={graphic(book.id, 0)}
            word={book.subject.title}
            palette={book.palette}
            quality={1}
          />
        </div>
        <small>{book.subject.category} / {book.format.name}</small>
        <strong>{book.subject.title} ↗</strong>
      </a>
    {:else}
      <p>No editions match these filters.</p>
    {/each}
  </div>
</main>

<style>
  .directory {
    min-height: 100dvh;
    background: #f4f2eb;
    color: #151512;
    padding: 0 var(--g) 10vh;
  }
  nav,
  .banner,
  .controls,
  .paging {
    display: flex;
    align-items: center;
    gap: 10px;
    justify-content: space-between;
    flex-wrap: wrap;
  }
  nav {
    font-size: clamp(12px, 1.2vw, 18px);
    border-bottom: 1px solid;
    padding: 8px 0;
  }
  .banner {
    padding: 5vh 0;
  }
  h1 {
    font: 400 clamp(84px, 15vw, 260px)/0.85 "Instrument Serif";
    letter-spacing: -0.06em;
  }
  h1 span {
    color: #f3431e;
    font: normal 0.7em Arial;
    vertical-align: top;
  }
  .banner p {
    font: clamp(13px, 1.2vw, 18px) var(--mono);
  }
  .controls > * {
    flex: 1;
    border: 1px solid;
    padding: 0 12px;
    background: none;
    border-radius: 0;
    font-size: 14px;
    min-width: 120px;
  }
  .controls input {
    flex: 2 0 70%;
  }
  .controls button {
    min-width: 50px;
    max-width: 80px;
  }
  .paging {
    justify-content: end;
    padding: 14px 0;
    font: 13px var(--mono);
  }
  .paging button {
    border: 1px solid;
    border-radius: 50%;
    font-size: 20px;
  }
  .covers {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr));
    gap: 30px 16px;
  }
  .covers a {
    display: grid;
    align-content: start;
    gap: 5px;
    overflow: hidden;
  }
  .covers a div {
    aspect-ratio: 1.4;
    overflow: hidden;
  }
  small {
    font: 12px var(--mono);
    margin-top: 8px;
  }
  strong {
    font: 600 clamp(22px, 2vw, 36px) "Space Grotesk";
    letter-spacing: -0.04em;
  }
  @media (min-width: 800px) {
    .controls input {
      flex-basis: 25%;
    }
  }
  @media (hover: hover) and (pointer: fine) {
    a:hover,
    button:hover {
      color: #be3511;
    }
    .covers a:hover :global(canvas) {
      transform: scale(1.08);
    }
    .covers :global(canvas) {
      transition: transform 0.55s;
    }
  }
</style>
