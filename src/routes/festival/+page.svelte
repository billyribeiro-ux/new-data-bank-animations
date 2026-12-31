<script lang="ts">
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import {
    subjects,
    locate,
    formats,
    url,
    titles,
    heading,
    sheet,
    pad,
  } from "#lib/festival/catalog";
  import { foreground, save } from "#lib/festival/tools";
  import "#lib/festival/festival.css";
  import "#lib/festival/index.css";
  let q = $state(""),
    medium = $state(""),
    category = $state(""),
    style = $state(""),
    scene = $state(-1),
    fav = $state(false),
    stars = $state<number[]>([]),
    ready = $state(false);
  const categories = $derived([
    ...new Set(subjects.filter((x) => !medium || x.medium === medium).map((x) => x.category)),
  ]);
  const list = $derived(
    locate(q, medium, category, style)
      .filter((s) => !fav || stars.includes(s.id))
      .sort(
        (u, v) =>
          (u.i % 10) * 20 +
          ((Math.floor(u.id / 10) * 7) % 20) -
          ((v.i % 10) * 20 + ((Math.floor(v.id / 10) * 7) % 20)),
      ),
  );
  onMount(() => {
    const params = new URL(location.href).searchParams;
    q = params.get("q") || "";
    const m = params.get("medium") || "";
    medium = ["3D", "2D"].includes(m) ? m : "";
    const f = params.get("style") || "",
      c = params.get("category") || "";
    if (formats.includes(f)) style = f;
    if (categories.includes(c)) category = c;
    const n = Number(params.get("solo"));
    if (Number.isInteger(n) && n > 0 && n <= 64) scene = n - 1;
    try {
      const data = JSON.parse(localStorage.getItem("ft-stars") || "[]");
      if (Array.isArray(data)) stars = data.filter((n) => Number.isInteger(n) && n >= 0 && n < 200);
    } catch {
      /* Local storage is optional. */
    }
    ready = true;
  });
  $effect(() => {
    if (!ready) return;
    const u = new URL(location.href);
    u.search = "";
    for (const [k, v] of Object.entries({
      medium,
      style,
      q,
      category,
      solo: scene >= 0 ? String(scene + 1) : "",
    }))
      if (v) u.searchParams.set(k, v);
    if (u.href !== location.href) void goto(u, { shallow: true, replace: true });
  });
  function toggle(id: number) {
    stars = stars.includes(id) ? stars.filter((i) => i !== id) : [...stars, id];
    try {
      localStorage.setItem("ft-stars", JSON.stringify(stars));
    } catch {
      /* Private mode */
    }
  }
  function reset() {
    q = medium = style = category = "";
    fav = false;
    scene = -1;
  }
</script>

<svelte:head>
  <title>Festival · Sakae motion archive</title>
  <meta
    name="description"
    content="Explore 100 illustrated journeys and 100 three-dimensional exhibits."
  />
</svelte:head>
<div class="ft ft-home" data-ready={ready}>
  <header>
    <a href="/festival/" data-sveltekit-reload class="ft-logo"><span>✳</span> Sakae</a>
    <small class="ft-wide">Motion archive　/　Collection 06</small>
    <button aria-pressed={fav} onclick={() => (fav = !fav)}>
      {fav ? "All sites" : "★ Saved " + stars.length}
    </button>
    <button
      class="ft-fill"
      disabled={!list.length}
      onclick={() => location.assign(url(list[Math.floor(Math.random() * list.length)], scene))}
    >
      Shuffle ↗
    </button>
  </header>
  <section class="ft-head">
    <h1>Festival<span>.</span></h1>
    <div>
      <p>Two hundred worlds in motion.</p>
      <small>100 illustrated　/　100 sculpted</small>
    </div>
  </section>
  <main>
    <div class="ft-bar ft-filter">
      <div class="ft-tab">
        {#each ["", "2D", "3D"] as m}
          <button
            aria-pressed={medium === m}
            onclick={() => {
              medium = m;
              category = "";
            }}
          >
            {m || "All"}
          </button>
        {/each}
      </div>
      <input aria-label="Search" type="search" placeholder="Search themes" bind:value={q} />
      <select aria-label="Category" bind:value={category}>
        <option value="">All categories</option>
        {#each categories as cat}<option>{cat}</option>{/each}
      </select>
      <select aria-label="Style" bind:value={style}>
        <option value="">All styles</option>
        {#each formats as f}<option>{f}</option>{/each}
      </select>
      <select aria-label="Section" bind:value={scene}>
        <option value={-1}>Full sites</option>
        {#each titles as t, i}<option value={i}>{pad(i + 1)} · {t}</option>{/each}
      </select>
      <button onclick={reset}>Reset ↺</button>
    </div>
    <div class="ft-bar ft-results">
      <small aria-live="polite">
        {list.length} sites　/　{(list.length * 64).toLocaleString("en-US")} scenes
      </small>
      <button
        disabled={!list.length}
        onclick={() =>
          save("festival.csv", heading + list.map((s) => sheet(s, location.origin)).join(""))
        }
      >
        Scene links ↓
      </button>
    </div>
    <div class="ft-grid">
      {#each list as s, j (s.id)}
        <article class={"ft-s" + s.skin} data-site={s.slug}>
          <a
            class="ft-tile"
            data-sveltekit-reload
            href={url(s, scene)}
            style:--card={s.colors[0]}
            style:--letter={foreground(s.colors[0])}
          >
            <small>{s.medium}　/　{String(s.id + 1).padStart(3, "0")}</small>
            <img
              src={"/festival/" + s.slug + ".webp"}
              alt=""
              width="640"
              height="640"
              loading={j < 9 ? "eager" : "lazy"}
            />
            <strong style:--len={s.name.length}>{s.name}</strong><span>↗</span>
          </a>
          <div class="ft-bar">
            <div>
              <h2>{s.theme}</h2>
              <small>{scene < 0 ? formats[s.skin] + "　/　64 scenes" : titles[scene]}</small>
            </div>
            <button
              aria-pressed={stars.includes(s.id)}
              class="ft-circle"
              aria-label={"Save " + s.name}
              onclick={() => toggle(s.id)}
            >
              {stars.includes(s.id) ? "★" : "☆"}
            </button>
          </div>
        </article>
      {:else}
        <p>No matching sites. <button onclick={reset}>Show all</button></p>
      {/each}
    </div>
  </main>
  <footer><a class="ft-logo" href="#top">Back to top ↑</a><small>Sakae · Festival</small></footer>
</div>
