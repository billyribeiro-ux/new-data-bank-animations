<script lang="ts">
  import "#lib/base.css";
  import { stories, genres } from "#lib/cinema/stories";
  import { formats, views, link, pages, serial } from "#lib/cinema/catalog";
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  let genre = $state(""),
    query = $state(""),
    format = $state(-1),
    view = $state(-1),
    pageNo = $state(0);
  const films = stories.map((story, i) => ({ ...story, id: i }));
  const mixed = Array.from({ length: films.length }, (_, i) => films[(i * 73) % films.length]);
  const list = $derived(
    mixed.filter(
      (s) =>
        (!genre || genre === s.genre) &&
        [s.title, s.pitch, ...s.images]
          .join(" ")
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    ),
  );
  const id = (i: number) =>
    i * 200 +
    (view < 0 ? Math.floor(i / 2) % 10 : view) * 20 +
    (format < 0 ? (i * 13) % 20 : format);
  function update(n = 0) {
    pageNo = n;
    const params = new URLSearchParams({
      genre,
      query,
      format: String(format),
      view: String(view),
      p: String(n),
    });
    void goto("?" + params.toString(), { shallow: true, replace: true, state: page.state });
  }
  onMount(() => {
    const q = new URLSearchParams(location.search);
    const index = (key: string, max: number) => {
      const val = Number(q.get(key));
      return q.has(key) && Number.isInteger(val) && val >= 0 && val < max ? val : -1;
    };
    query = q.get("query") ?? "";
    genre = genres.find((g) => g === q.get("genre")) ?? "";
    format = index("format", 20);
    view = index("view", 10);
    pageNo = Math.max(0, index("p", Math.ceil(list.length / 20)));
  });
</script>

<svelte:head>
  <title>Kinoscope — 200 stories, 40,000 editions</title>
</svelte:head>
<main class="kinoindex" id="top">
  <nav>
    <a href="/atlas/">← Atlas</a><a href="/#sites">Originals</a><a href="/relief/">Relief ↗</a><a
      href="/cinema/lab/"
    >
      Motion lab ↗
    </a>
  </nav>
  <div class="mast">
    <h1>Kinoscope<sup>◐</sup></h1>
    <p>200 stories · 10 points of view<br />20 formats · 40,000 editions</p>
  </div>
  <div class="filter">
    <input
      type="search"
      aria-label="Search stories"
      value={query}
      oninput={(e) => {
        query = e.currentTarget.value;
        update();
      }}
      placeholder="Search the programme"
    />
    <select
      aria-label="Genre"
      value={genre}
      onchange={(e) => {
        genre = e.currentTarget.value;
        update();
      }}
    >
      <option value="">All genres</option>
      {#each genres as g (g)}<option>{g}</option>{/each}
    </select>
    <select
      aria-label="Point of view"
      value={view}
      onchange={(e) => {
        view = Number(e.currentTarget.value);
        update();
      }}
    >
      <option value={-1}>Mixed views</option>
      {#each views as v (v.i)}<option value={v.i}>{v.name}</option>{/each}
    </select>
    <select
      aria-label="Format"
      value={format}
      onchange={(e) => {
        format = Number(e.currentTarget.value);
        update();
      }}
    >
      <option value={-1}>Mixed formats</option>
      {#each formats as f (f.i)}<option value={f.i}>{f.name}</option>{/each}
    </select>
  </div>
  <div class="row">
    <button
      onclick={() => {
        query = genre = "";
        format = view = -1;
        update();
      }}
    >
      Reset
    </button>
    <button
      onclick={() => {
        void goto(link(Math.floor(Math.random() * pages)));
      }}
    >
      Surprise me ↗
    </button>
    <small>
      {list.length ? pageNo * 20 + 1 : 0}–{Math.min(pageNo * 20 + 20, list.length)} / {list.length}
    </small>
    <button aria-label="Previous" disabled={!pageNo} onclick={() => update(pageNo - 1)}>←</button>
    <button
      aria-label="Next"
      disabled={(pageNo + 1) * 20 >= list.length}
      onclick={() => update(pageNo + 1)}
    >
      →
    </button>
  </div>
  <div class="bill">
    {#each list.slice(pageNo * 20, pageNo * 20 + 20) as story (story.id)}
      <a href={link(id(story.id))}>
        <div class="art">
          <img width="600" height="750" alt="" src={"/cinema/" + story.id + ".webp"} />
          <div>
            <small>№ {serial(id(story.id))} / {story.genre}</small>
            <h2>{story.title}</h2>
          </div>
        </div>
        <div class="detail">
          <small>
            {views[Math.floor(id(story.id) / 20) % 10].name} / {formats[id(story.id) % 20].name}
          </small>
          ↗
        </div>
      </a>
    {:else}
      <p>No matching films.</p>
    {/each}
  </div>
  <a
    class="top"
    href="#top"
    id="end"
    onclick={(event) => {
      event.preventDefault();
      scrollTo(0, 0);
    }}
  >
    Back to top ↑
  </a>
</main>

<style>
  .kinoindex {
    min-height: 100dvh;
    background: #101010;
    color: #f8f6f0;
    padding: 0 var(--g) 5vh;
  }
  nav,
  .mast,
  .row,
  .detail {
    display: flex;
    align-items: center;
    gap: 10px;
    justify-content: space-between;
  }
  nav {
    border-bottom: 1px solid #555;
    min-height: 64px;
    flex-wrap: wrap;
    font-size: 14px;
  }
  nav a:last-child,
  .top {
    color: #ff8659;
  }
  .mast {
    flex-wrap: wrap;
    padding: clamp(26px, 5dvh, 70px) 0;
    align-items: end;
  }
  h1 {
    font: 400 clamp(64px, 13vw, 214px)/0.96 "Instrument Serif";
    letter-spacing: -0.06em;
  }
  sup {
    font: normal 0.33em Arial;
    vertical-align: top;
    color: #ff6935;
  }
  .mast p {
    font: clamp(12px, 1.15vw, 18px) var(--mono);
    margin-bottom: 7px;
  }
  .filter {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 7px;
  }
  select,
  input {
    border: 1px solid #ffffff50;
    border-radius: 0;
    padding: 0 10px;
    background: #191919;
    color: inherit;
    font-size: 14px;
    min-width: 44px;
  }
  .row {
    justify-content: end;
    padding: 12px 0 20px;
    font-size: 13px;
    gap: 7px;
  }
  .row button:nth-child(2) {
    margin-right: auto;
  }
  .row button[aria-label] {
    border: 1px solid #ffffff65;
    border-radius: 50%;
    font-size: 20px;
  }
  small {
    font: clamp(10px, 0.8vw, 14px) var(--mono);
    text-transform: uppercase;
  }
  .bill {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(250px, 100%), 1fr));
    gap: 24px 16px;
  }
  .bill a {
    display: block;
  }
  .art {
    position: relative;
    overflow: clip;
    aspect-ratio: 4/5;
    background: #1b1b1b;
  }
  img {
    display: block;
    width: 100%;
    height: 100%;
  }
  .art > div {
    position: absolute;
    inset: auto 0 0;
    padding: 24% 6% 8%;
    background: linear-gradient(transparent, #080809ef);
  }
  h2 {
    font-size: clamp(40px, 4vw, 84px);
    margin-top: 8px;
    line-height: 0.99;
  }
  .detail {
    padding: 12px 0;
    border-bottom: 1px solid #ffffff44;
  }
  .top {
    margin-top: 24px;
  }
  @media (min-width: 850px) {
    .filter {
      grid-template-columns: 2fr 1fr 1fr 1fr;
    }
  }
  @media (hover: hover) and (pointer: fine) {
    a:hover .detail,
    button:hover {
      color: #ff8666;
    }
    .bill a:hover img {
      scale: 1.09;
    }
    img {
      transition: scale 0.85s;
    }
  }
</style>
