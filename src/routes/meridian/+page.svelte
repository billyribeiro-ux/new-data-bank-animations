<script lang="ts">
  import { goto } from "$app/navigation";
  import { onMount } from "svelte";
  import Artwork from "#lib/overture/Artwork.svelte";
  import { sheet } from "#lib/overture/exports";
  import {
    find,
    themes,
    looks,
    programmes,
    total,
    intro,
    edition,
    path,
    roles,
  } from "#lib/meridian/catalog";
  import "#lib/overture/style.css";
  import "#lib/meridian/style.css";
  let query = $state(""),
    theme = $state(-1),
    mode = $state(-1),
    look = $state(-1),
    scene = $state(""),
    saved = $state<number[]>([]),
    stars = $state(false),
    page = $state(1),
    selected = $state(10),
    dialog: HTMLDialogElement;
  const ids = $derived(find(query, theme, mode, look, stars ? saved : null)),
    pages = $derived(Math.max(1, Math.ceil(ids.length / 18)));
  const show = $derived(
      ids.slice((page - 1) * 18, page * 18).map((id) => {
        const s = edition(id);
        return { s, k: s.chapters.findIndex((c) => c.key === scene) };
      }),
    ),
    chosen = $derived(edition(selected));
  function reset() {
    page = 1;
    query = scene = "";
    theme = mode = look = -1;
    stars = false;
  }
  function star(id: number) {
    saved = saved.includes(id) ? saved.filter((x) => x !== id) : [...saved, id];
    if (stars) page = 1;
    try {
      localStorage.setItem("meridian:picks", JSON.stringify(saved));
    } catch {
      /* private storage */
    }
  }
  function go(n: number) {
    page = Math.max(1, Math.min(pages, Math.floor(n) || 1));
    document.getElementById("filter")?.scrollIntoView();
  }
  let ready = $state(false);
  onMount(() => {
    try {
      const r = JSON.parse(localStorage.getItem("meridian:picks") || "[]");
      if (Array.isArray(r)) saved = r.filter((x) => Number.isInteger(x) && x >= 0 && x < total);
    } catch {
      /* invalid storage */
    }
    const url = new URL(location.href);
    const filter = (key: string, count: number) => {
      const value = Number(url.searchParams.get(key));
      return Number.isInteger(value) && value > 0 && value <= count ? value - 1 : -1;
    };
    query = url.searchParams.get("q") ?? "";
    theme = filter("theme", themes.length);
    mode = filter("format", programmes.length);
    look = filter("look", looks.length);
    const part = url.searchParams.get("scene") ?? "";
    if (Object.hasOwn(roles, part)) scene = part;
    page = Math.min(pages, Math.max(1, Math.floor(Number(url.searchParams.get("page"))) || 1));
    ready = true;
  });
  $effect(() => {
    if (!ready) return;
    const url = new URL(location.href);
    url.search = "";
    for (const [k, v] of Object.entries({
      q: query,
      scene,
      theme: theme + 1,
      format: mode + 1,
      look: look + 1,
      page: page === 1 ? 0 : page,
    }))
      if (v) url.searchParams.set(k, String(v));
    if (url.href !== location.href) void goto(url, { shallow: true, replace: true });
  });
</script>

<svelte:head>
  <title>Meridian · Sakae</title>
  <meta
    name="description"
    content="Explore 60 themes and 48 interactive chapter types in the Meridian collection."
  />
</svelte:head>
<div class="ov ov-home md-gallery" data-ready={ready}>
  <header>
    <a class="ov-brand" href="/meridian/" data-sveltekit-reload><b>✳</b> Sakae</a><small
      class="ov-wide"
    >
      Motion archive　/　Meridian
    </small>
    <button
      aria-pressed={stars}
      onclick={() => {
        stars = !stars;
        page = 1;
      }}
    >
      {stars ? "All sites" : "Saved · " + saved.length}
    </button>
    <button
      class="ov-cta"
      disabled={!ids.length}
      onclick={() => location.assign(path(intro(ids[Math.floor(Math.random() * ids.length)])))}
    >
      Shuffle ↗
    </button>
  </header>
  <div class="ov-lead">
    <h1>Meridian<i>.</i></h1>
    <p>120,000 editions<br />5,760,000 scenes<br /><small>60 themes　/　48 sections each</small></p>
  </div>
  <div class="ov-filters" id="filter">
    <input
      aria-label="Search projects"
      type="search"
      placeholder="Search projects"
      bind:value={query}
      oninput={() => (page = 1)}
    />
    <select aria-label="Theme" bind:value={theme} onchange={() => (page = 1)}>
      <option value={-1}>All themes</option>
      {#each themes as t, i}<option value={i}>{t.name}</option>{/each}
    </select>
    <select aria-label="Programme" bind:value={mode} onchange={() => (page = 1)}>
      <option value={-1}>Programmes</option>
      {#each programmes as t, i}<option value={i}>{t.name}</option>{/each}
    </select>
    <select aria-label="Look" bind:value={look} onchange={() => (page = 1)}>
      <option value={-1}>All motions</option>
      {#each looks as t, i}<option value={i}>{t.motion}</option>{/each}
    </select>
    <select aria-label="Section" bind:value={scene}>
      <option value="">Full sites</option>
      {#each Object.entries(roles) as [key, label]}<option value={key}>{label}</option>{/each}
    </select>
    <button onclick={reset}>Reset ↺</button>
  </div>
  {#snippet pager()}
    <div class="ov-tools">
      <small aria-live="polite">{ids.length.toLocaleString("en-US")} results</small><button
        aria-label="Previous page"
        disabled={page === 1}
        onclick={() => go(page - 1)}
      >
        ←
      </button>
      <input
        aria-label="Page"
        type="number"
        min="1"
        max={pages}
        value={page}
        onchange={(e) => go(+e.currentTarget.value)}
      /><small>/ {pages}</small>
      <button aria-label="Next page" disabled={page >= pages} onclick={() => go(page + 1)}>
        →
      </button>
    </div>
  {/snippet}
  {@render pager()}
  <div class="ov-cards">
    {#each show as { s, k } (s.id)}
      <article>
        <a
          class={"ov-tile ov-style" + s.style}
          style:--bg={s.look.bg}
          style:--ink={s.look.fg}
          style:--size={s.topic.title.length}
          data-sveltekit-reload
          href={path(s, k)}
        >
          <small>{s.topic.field.name}　/　{s.look.name}</small><Artwork
            {s}
            thumbnail
            p={Math.max(0, k)}
          /><strong>{s.topic.title}</strong><small>
            {k < 0 ? s.program.name : s.chapters[k].title} ↗
          </small>
        </a>
        <div class="ov-cardbar">
          <button
            onclick={() => {
              selected = s.id;
              dialog.showModal();
              dialog.scrollTop = 0;
            }}
          >
            48 scenes ＋
          </button><small>{s.look.motion}</small><button
            aria-label={"Save " + s.slug}
            aria-pressed={saved.includes(s.id)}
            onclick={() => star(s.id)}
          >
            {saved.includes(s.id) ? "★" : "☆"}
          </button>
        </div>
      </article>
    {:else}
      <p>No matching sites. Reset to browse all themes.</p>
    {/each}
  </div>
  {@render pager()}
  <dialog aria-label="Section picker" bind:this={dialog}>
    <div class="ov-tools">
      <a href={path(chosen)} data-sveltekit-reload>{chosen.topic.title} ↗</a><button
        onclick={() => sheet(chosen)}
      >
        CSV ↓
      </button><button onclick={() => dialog.close()}>Close ×</button>
    </div>
    {#each chosen.chapters as c}
      <div class="ov-item">
        <a data-sveltekit-reload href={path(chosen) + "?chapter=" + (c.index + 1)}>
          {c.index + 1}　{c.title}
        </a><a data-sveltekit-reload href={path(chosen, c.index)}>Solo ↗</a>
      </div>
    {/each}
  </dialog>
</div>
