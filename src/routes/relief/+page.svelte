<script lang="ts">
  import "#lib/base.css";
  import { places, names } from "#lib/relief/places";
  import { studios, routes, link, pages, serial } from "#lib/relief/catalog";
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  let region = $state(""),
    query = $state(""),
    studio = $state(-1),
    view = $state(-1),
    pageNo = $state(0);
  const destinations = places.map((place, i) => ({ ...place, id: i }));
  const mixed = Array.from(
    { length: destinations.length },
    (_, i) => destinations[(i * 73) % destinations.length],
  );
  const list = $derived(
    mixed.filter(
      (s) =>
        (!region || region === s.region) &&
        [s.name, s.description, ...s.stops]
          .join(" ")
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    ),
  );
  const id = (i: number) =>
    i * 900 + (view < 0 ? (i * 11) % 30 : view) * 30 + (studio < 0 ? (i * 13) % 30 : studio);
  function update(n = 0) {
    pageNo = n;
    const params = new URLSearchParams({
      region,
      query,
      studio: String(studio),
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
    region = names.find((g) => g === q.get("region")) ?? "";
    studio = index("studio", 30);
    view = index("view", 30);
    pageNo = Math.max(0, index("p", Math.ceil(list.length / 20)));
  });
</script>

<svelte:head>
  <title>Relief — 200 landscapes, 180,000 journeys</title>
</svelte:head>
<main class="directory" id="top">
  <nav>
    <a href="/pleat/">Pleat ↗</a><a href="/sections/">Sections ↗</a><a href="/cinema/">
      ← Kinoscope
    </a><a href="/#sites">Originals</a><a href="/relief/lab/">Motion lab ↗</a>
  </nav>
  <div class="mast">
    <h1>Relief<sup>✳</sup></h1>
    <p>200 landscapes · 30 routes<br />30 studios · 180,000 editions</p>
  </div>
  <div class="filter">
    <input
      type="search"
      aria-label="Search places"
      value={query}
      oninput={(e) => {
        query = e.currentTarget.value;
        update();
      }}
      placeholder="Find a landscape"
    />
    <select
      aria-label="Region"
      value={region}
      onchange={(e) => {
        region = e.currentTarget.value;
        update();
      }}
    >
      <option value="">All regions</option>
      {#each names as g (g)}<option>{g}</option>{/each}
    </select>
    <select
      aria-label="Route"
      value={view}
      onchange={(e) => {
        view = Number(e.currentTarget.value);
        update();
      }}
    >
      <option value={-1}>Mixed routes</option>
      {#each routes as v (v.i)}<option value={v.i}>{v.name}</option>{/each}
    </select>
    <select
      aria-label="Studio"
      value={studio}
      onchange={(e) => {
        studio = Number(e.currentTarget.value);
        update();
      }}
    >
      <option value={-1}>Mixed studios</option>
      {#each studios as f (f.i)}<option value={f.i}>{f.name}</option>{/each}
    </select>
  </div>
  <div class="row">
    <button
      onclick={() => {
        query = region = "";
        studio = view = -1;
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
    {#each list.slice(pageNo * 20, pageNo * 20 + 20) as place (place.id)}
      <a href={link(id(place.id))}>
        <div class="art">
          <img width="750" height="500" alt="" src={"/relief/" + place.id + ".webp"} />
          <div>
            <small>№ {serial(id(place.id))} / {place.region}</small>
            <h2>{place.name}</h2>
          </div>
        </div>
        <div class="detail">
          <small>
            {routes[Math.floor(id(place.id) / 30) % 30].name} / {studios[id(place.id) % 30].name}
          </small>
          ↗
        </div>
      </a>
    {:else}
      <p>No matching places.</p>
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
  .directory {
    min-height: 100dvh;
    background: #f5f3e9;
    color: #19221c;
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
    flex-wrap: wrap;
    border-bottom: 1px solid #555;
    min-height: 64px;
    font-size: 14px;
  }
  nav a:last-child,
  .top {
    color: #295640;
  }
  .mast {
    flex-wrap: wrap;
    padding: clamp(26px, 5dvh, 70px) 0;
    align-items: end;
  }
  h1 {
    font: italic 400 clamp(90px, 13vw, 214px)/0.96 "Instrument Serif";
    letter-spacing: -0.06em;
  }
  sup {
    font: normal 0.33em Arial;
    vertical-align: top;
    color: #376843;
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
    border: 1px solid #26332d66;
    border-radius: 0;
    padding: 0 10px;
    background: #fffdf6;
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
    border: 1px solid #26332d66;
    border-radius: 50%;
    font-size: 20px;
  }
  small {
    font: clamp(10px, 0.8vw, 14px) var(--mono);
    text-transform: uppercase;
  }
  .bill {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(335px, 100%), 1fr));
    gap: 24px 16px;
  }
  .bill a {
    display: block;
  }
  .art {
    position: relative;
    overflow: clip;
    aspect-ratio: 3/2;
    color: #fff;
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
    padding: 12% 5% 6%;
    background: linear-gradient(transparent, #080809ef);
  }
  h2 {
    font-size: clamp(32px, 3vw, 62px);
    margin-top: 8px;
    line-height: 0.99;
  }
  .detail {
    padding: 12px 0;
    border-bottom: 1px solid #243c2b77;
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
      color: #345333;
    }
    .bill a:hover img {
      scale: 1.09;
    }
    img {
      transition: scale 0.85s;
    }
  }
</style>
