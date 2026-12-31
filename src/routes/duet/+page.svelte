<script lang="ts">
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import {
    find,
    formats,
    categories,
    studios,
    sites,
    reels,
    link,
    pad,
    decode,
  } from "#lib/duet/catalog";
  import { save } from "#lib/festival/tools";
  import "#lib/duet/style.css";
  import "#lib/duet/index.css";
  let q = $state(""),
    medium = $state(""),
    category = $state(""),
    studio = $state(""),
    format = $state(""),
    saved = $state<number[]>([]),
    fav = $state(false),
    ready = $state(false),
    page = $state(1),
    reel = $state(-1),
    shot = $state(-1);
  const groups = $derived(
    categories.filter((_, i) => !medium || (i < 100 ? "2D" : "3D") === medium).toSorted(),
  );
  function rank(id: number) {
    return (id * 613) % 2000;
  }
  const list = $derived(
    find(q, medium, category, format, studio)
      .filter((s) => !fav || saved.includes(s.id))
      .sort((a, b) => rank(a.id) - rank(b.id)),
  );
  const pages = $derived(Math.max(1, Math.ceil(list.length / 24))),
    visible = $derived(list.slice((page - 1) * 24, page * 24));
  function turn(n: number) {
    page = Math.min(pages, Math.max(1, Math.floor(n) || 1));
    document.querySelector(".du-controls")?.scrollIntoView();
  }
  function toggle(n: number) {
    saved = saved.includes(n) ? saved.filter((i) => i !== n) : [...saved, n];
    if (fav) page = 1;
    try {
      localStorage.setItem("duet-stars", JSON.stringify(saved));
    } catch {
      /* optional */
    }
  }
  function reset() {
    medium = category = studio = format = q = "";
    page = 1;
    fav = false;
    reel = shot = -1;
  }
  function address(s: (typeof sites)[number]) {
    return link(s, reel < 0 ? -1 : reel * 64 + Math.max(0, shot), shot >= 0);
  }
  function exportList() {
    save(
      "duet-sites.csv",
      "Name,Medium,Category,Lead,Partner,Studio,URL\n" +
        list
          .map(
            (s) =>
              [
                s.name,
                s.medium,
                s.category,
                s.lead.theme,
                s.partner.theme,
                studios[s.studio],
                location.origin + address(s),
              ].join(",") + "\n",
          )
          .join(""),
    );
  }
  onMount(() => {
    const params = new URL(location.href).searchParams;
    function read(k: string, values: readonly string[]) {
      const v = params.get(k) || "";
      return values.includes(v) ? v : "";
    }
    medium = read("medium", ["2D", "3D"]);
    q = params.get("q") || "";
    category = read("category", groups);
    studio = read("studio", studios);
    format = read("format", formats);
    const n = decode(params.get("solo")),
      r = Number(params.get("reel"));
    if (n >= 0) {
      reel = Math.floor(n / 64);
      shot = n % 64;
    } else if (r >= 1 && r <= 10 && Number.isInteger(r)) reel = r - 1;
    try {
      const v = JSON.parse(localStorage.getItem("duet-stars") || "[]");
      if (Array.isArray(v)) saved = v.filter((i) => Number.isInteger(i) && i >= 0 && i < 2000);
    } catch {
      /* optional */
    }
    page = Math.max(1, Math.min(pages, Math.floor(Number(params.get("page"))) || 1));
    ready = true;
  });
  $effect(() => {
    if (!ready) return;
    const u = new URL(location.href);
    u.search = "";
    for (const [k, v] of Object.entries({
      medium,
      q,
      category,
      studio,
      format,
      page: page === 1 ? "" : String(page),
      reel: reel < 0 || shot >= 0 ? "" : String(reel + 1),
      solo: reel >= 0 && shot >= 0 ? String(reel * 64 + shot + 1).padStart(3, "0") : "",
    }))
      if (v) u.searchParams.set(k, v);
    if (u.href !== location.href) void goto(u, { replace: true, shallow: true });
  });
</script>

<svelte:head>
  <title>Duet · 2,000 motion projects</title>
  <meta
    name="description"
    content="Explore two thousand moving compositions in 2D and 3D. Choose a reel, adjust the artwork and make a print."
  />
</svelte:head>
<div class="du du-gallery" id="top" data-ready={ready}>
  <header>
    <a class="du-brand" data-sveltekit-reload href="/duet/"><span class="du-logo"></span>Duet</a>
    <small class="du-wide">Sakae　 /　 Motion collection 07</small>
    <button
      aria-pressed={fav}
      onclick={() => {
        page = 1;
        fav = !fav;
      }}
    >
      {fav ? "Show all" : "★ Saved " + saved.length}
    </button>
    <button
      class="du-action"
      disabled={!list.length}
      onclick={() => location.assign(address(list[Math.floor(Math.random() * list.length)]))}
    >
      Shuffle ↗
    </button>
  </header>
  <div class="du-mast">
    <h1>Double <em>take.</em></h1>
    <div>
      <small>1,000 in 2D　 +　1,000 in 3D</small>
      <p>Two subjects share the frame.<br />Choose a pairing and direct the motion.</p>
    </div>
  </div>
  <main>
    <section class="du-controls">
      <div class="du-tabs">
        {#each ["", "2D", "3D"] as m}
          <button
            aria-pressed={medium === m}
            onclick={() => {
              medium = m;
              page = 1;
              category = "";
            }}
          >
            {m || "All"}
          </button>
        {/each}
      </div>
      <input
        type="search"
        aria-label="Search"
        placeholder="Find a subject"
        bind:value={q}
        oninput={() => (page = 1)}
      />
      <select aria-label="Category" bind:value={category} onchange={() => (page = 1)}>
        <option value="">Categories</option>
        {#each groups as g}<option>{g}</option>{/each}
      </select>
      <select aria-label="Studio" bind:value={studio} onchange={() => (page = 1)}>
        <option value="">Sets</option>
        {#each studios as item}<option>{item}</option>{/each}
      </select>
      <select aria-label="Format" bind:value={format} onchange={() => (page = 1)}>
        <option value="">Styles</option>
        {#each formats as item}<option>{item}</option>{/each}
      </select>
      <button onclick={reset}>Reset ↺</button>
    </section>
    {#snippet controls()}
      <div class="du-bar du-browse">
        <small aria-live="polite">
          {list.length.toLocaleString("en-US")} projects<span class="du-wide">
            　 /　{(list.length * 640).toLocaleString("en-US")} scenes
          </span>
        </small>
        <select aria-label="Reel" bind:value={reel} onchange={() => (shot = -1)}>
          <option value={-1}>Full sites</option>
          {#each reels as item, z}<option value={z}>{pad(z + 1)} · {item[0]}</option>{/each}
        </select>
        {#if reel >= 0}
          <select aria-label="Solo scene" bind:value={shot}>
            <option value={-1}>Full reel</option>
            {#each Array(64) as _, k}<option value={k}>Solo {pad(k + 1)}</option>{/each}
          </select>
        {/if}
        <button disabled={!list.length} onclick={exportList}>CSV ↓</button>
        <div class="du-row">
          <button
            disabled={page <= 1}
            aria-label="Previous page"
            class="du-round"
            onclick={() => turn(page - 1)}
          >
            ←
          </button>
          <input
            aria-label="Page"
            type="number"
            min="1"
            max={pages}
            value={page}
            onchange={(e) => turn(+e.currentTarget.value)}
          /><small>/ {pages}</small>
          <button
            disabled={page === pages}
            class="du-round"
            aria-label="Next page"
            onclick={() => turn(page + 1)}
          >
            →
          </button>
        </div>
      </div>
    {/snippet}
    {@render controls()}
    <section class="du-grid">
      {#each visible as s, z (s.id)}
        <article data-site={s.slug}>
          <a
            class="du-tile"
            style:background={s.colors[0]}
            data-sveltekit-reload
            href={address(s)}
            aria-label={s.name}
          >
            <img
              src={"/duet/" + s.group + "/" + s.slug + ".webp"}
              width="440"
              height="440"
              loading={z < 8 ? "eager" : "lazy"}
              alt={s.lead.name + " and " + s.partner.name}
            />
            <small>{s.medium}　 /　{String(s.id + 1).padStart(4, "0")}</small>
            <span>↗</span>
          </a>
          <div class="du-bar">
            <div>
              <h2>{s.name}</h2>
              <small>{s.lead.name} × {s.partner.name}</small>
            </div>
            <button
              class="du-round"
              aria-pressed={saved.includes(s.id)}
              aria-label={"Save " + s.name}
              onclick={() => toggle(s.id)}
            >
              {saved.includes(s.id) ? "★" : "☆"}
            </button>
          </div>
        </article>
      {:else}
        <p>No matches. <button onclick={reset}>Browse all</button></p>
      {/each}
    </section>
    {@render controls()}
  </main>
  <footer><a href="#top">Back to top ↑</a><small>Duet　/　Sakae</small></footer>
</div>
